// Compila el contenido de /content en JSON precalculado:
//   src/generated/content.json  → fichas, recetas y funciones con HTML ya renderizado
//   src/generated/index.json    → índice BM25, sinónimos y reglas
// Se ejecuta en desarrollo (npm run content). La aplicación publicada solo
// carga estos JSON: no hay IA ni servicios externos en tiempo de ejecución.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { Marked } from 'marked';
import katex from 'katex';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import type {
  Content, Goal, IndexDoc, MethodDoc, PyFunction, RecipeDoc, RecipeStep, Rule, SearchIndex, Section,
  Segment, SynonymEntry,
} from '../src/types';
import { tokens } from '../src/search/text';

hljs.registerLanguage('python', python);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'src', 'generated');
const marked = new Marked({ gfm: true, breaks: false });

const errors: string[] = [];
const fail = (msg: string) => errors.push(msg);
// LOOSE=1 convierte las referencias rotas en avisos (útil mientras se redacta contenido)
const LOOSE = process.env.LOOSE === '1';
const failRef = (msg: string) => (LOOSE ? console.warn('aviso: ' + msg) : fail(msg));

// ---------------------------------------------------------------- utilidades

function readFrontmatter(file: string): { data: Record<string, any>; body: string } {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`Falta frontmatter en ${file}`);
  // Los campos de texto libre se citan automáticamente: así pueden contener «: » sin romper el YAML.
  const yamlSrc = m[1].replace(
    /^(title|summary|chooseIf|source|extra|pipeline): (?!["'])(.*)$/gm,
    (_, k: string, v: string) => `${k}: "${v.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`,
  );
  // Las listas en línea de palabras clave se trocean por «, » y se citan: así admiten [ ] { } : dentro.
  const yamlSrc2 = yamlSrc.replace(
    /^(aliases|tags|keywords|functions|simpler|alternatives|related|temas): \[(.*)\]\s*$/gm,
    (_, k: string, inner: string) =>
      `${k}: [${inner
        .split(/,\s+/)
        .map((v) => v.trim())
        .filter(Boolean)
        .map((v) => JSON.stringify(v))
        .join(', ')}]`,
  );
  return { data: YAML.parse(yamlSrc2) ?? {}, body: m[2] };
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlight(code: string, lang: string): string {
  if (lang === 'python') return hljs.highlight(code, { language: 'python' }).value;
  return escapeHtml(code);
}

/** Renderiza Markdown con fórmulas KaTeX ($…$ y $$…$$). */
function renderMarkdown(md: string, where: string): string {
  const math: string[] = [];
  const protect = (tex: string, display: boolean) => {
    try {
      math.push(katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: 'ignore' }));
    } catch (e) {
      fail(`${where}: fórmula KaTeX inválida «${tex.slice(0, 60)}»: ${(e as Error).message}`);
      math.push(`<code>${escapeHtml(tex)}</code>`);
    }
    return `@@MATH${math.length - 1}@@`;
  };
  // No tocar el contenido de `código en línea`
  const codeSpans: string[] = [];
  let src = md.replace(/`[^`\n]+`/g, (m) => {
    codeSpans.push(m);
    return `@@CODE${codeSpans.length - 1}@@`;
  });
  src = src.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => protect(tex.trim(), true));
  src = src.replace(/(?<![\\\w])\$([^$\n]+?)\$(?!\w)/g, (_, tex) => protect(tex.trim(), false));
  src = src.replace(/@@CODE(\d+)@@/g, (_, i) => codeSpans[Number(i)]);
  let html = marked.parse(src) as string;
  html = html.replace(/@@MATH(\d+)@@/g, (_, i) => math[Number(i)]);
  return html.trim();
}

/** Divide un bloque de Markdown en segmentos de texto y de código. */
function toSegments(md: string, where: string): Segment[] {
  const segs: Segment[] = [];
  const re = /```(\w+)?([^\n]*)\n([\s\S]*?)```/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md))) {
    const before = md.slice(last, m.index);
    if (before.trim()) segs.push({ type: 'html', html: renderMarkdown(before, where) });
    const lang = (m[1] ?? 'text').trim();
    const tag = (m[2] ?? '').trim();
    const code = m[3].replace(/\s+$/, '');
    segs.push({ type: 'code', lang, tag, code, html: highlight(code, lang) });
    last = m.index + m[0].length;
  }
  const rest = md.slice(last);
  if (rest.trim()) segs.push({ type: 'html', html: renderMarkdown(rest, where) });
  return segs;
}

const SECTION_KEYS: Record<string, string> = {
  'cuando utilizarlo': 'cuando',
  'cuando no utilizarlo': 'cuando-no',
  formula: 'formula',
  'codigo minimo': 'minimo',
  'implementacion manual': 'manual',
  'ejemplo ejecutable': 'ejemplo',
  adaptacion: 'adaptacion',
  alternativas: 'alternativas',
  'problemas frecuentes': 'problemas',
  teoria: 'teoria',
};

function sectionKey(title: string): string {
  const n = title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  return SECTION_KEYS[n] ?? n.replace(/[^a-z0-9]+/g, '-');
}

function splitSections(body: string): { title: string; md: string }[] {
  const parts: { title: string; md: string }[] = [];
  const lines = body.split('\n');
  let cur: { title: string; md: string } | null = null;
  let inFence = false;
  for (const line of lines) {
    if (line.startsWith('```')) inFence = !inFence;
    const h = !inFence && line.match(/^## (.+)$/);
    if (h) {
      if (cur) parts.push(cur);
      cur = { title: h[1].trim(), md: '' };
    } else if (cur) {
      cur.md += line + '\n';
    } else if (line.trim()) {
      cur = { title: 'Introducción', md: line + '\n' };
    }
  }
  if (cur) parts.push(cur);
  return parts;
}

function listItems(md: string): string[] {
  return md
    .split('\n')
    .filter((l) => /^\s*[-*] /.test(l))
    .map((l) => l.replace(/^\s*[-*] /, '').replace(/\*\*|`|\$/g, '').trim());
}

const asArr = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : v ? [String(v)] : []);

// ---------------------------------------------------------------- fichas

function loadMethods(): MethodDoc[] {
  const dir = path.join(CONTENT, 'methods');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
  return files.map((f) => {
    const file = path.join(dir, f);
    let fm; try { fm = readFrontmatter(file); } catch (e) { throw new Error(`${f}: ${(e as Error).message}`); }
    const { data, body } = fm;
    const id = String(data.id ?? '');
    if (id + '.md' !== f) fail(`${f}: el id «${id}» no coincide con el nombre del archivo`);
    for (const req of ['title', 'tema', 'bloque', 'summary', 'source']) if (!data[req]) fail(`${f}: falta «${req}»`);
    const sections: Section[] = splitSections(body).map((s) => ({
      key: sectionKey(s.title),
      title: s.title,
      segments: toSegments(s.md, `${f} › ${s.title}`),
    }));
    const codeSegs = sections.flatMap((s) => s.segments).filter((s): s is Extract<Segment, { type: 'code' }> => s.type === 'code');
    const minimal = codeSegs.find((s) => s.tag === 'minimo');
    if (!minimal) fail(`${f}: no tiene bloque \`\`\`python minimo`);
    const placeholders = Array.from(
      new Set(
        codeSegs
          .filter((s) => s.lang === 'python' && ['minimo', 'manual'].includes(s.tag))
          .flatMap((s) => s.code.split('\n'))
          .filter((l) => l.includes('# <-'))
          .map((l) => l.trim()),
      ),
    );
    const problemas = splitSections(body).find((s) => sectionKey(s.title) === 'problemas');
    return {
      kind: 'method',
      id,
      title: String(data.title),
      tema: Number(data.tema),
      bloque: String(data.bloque),
      summary: String(data.summary ?? ''),
      chooseIf: String(data.chooseIf ?? ''),
      aliases: asArr(data.aliases),
      tags: asArr(data.tags),
      keywords: asArr(data.keywords),
      functions: asArr(data.functions),
      needs: asArr(data.needs),
      conditions: asArr(data.conditions),
      solves: asArr(data.solves),
      simpler: asArr(data.simpler),
      alternatives: asArr(data.alternatives),
      related: asArr(data.related),
      exams: asArr(data.exams),
      goals: asArr(data.goals),
      source: String(data.source ?? ''),
      priority: Number(data.priority ?? 2),
      extra: data.extra ? String(data.extra) : undefined,
      sections,
      placeholders,
      minimalCode: minimal?.code ?? '',
      pitfalls: problemas ? listItems(problemas.md) : [],
    } satisfies MethodDoc;
  });
}

// ---------------------------------------------------------------- recetas

function loadRecipes(): RecipeDoc[] {
  const dir = path.join(CONTENT, 'recipes');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
  return files.map((f) => {
    const { data, body } = readFrontmatter(path.join(dir, f));
    const id = String(data.id ?? '');
    if (id + '.md' !== f) fail(`${f}: el id «${id}» no coincide con el nombre del archivo`);
    const [beforeNotes, notesMd = ''] = body.split(/\n## Notas\n/);
    // '\n' delante: un cuerpo que empieza directamente por «### Paso» no pierde ese paso.
    const chunks = ('\n' + beforeNotes).split(/\n### /);
    const intro = chunks.shift() ?? '';
    let expected: string | undefined;
    let expectedApprox = false;
    const steps: RecipeStep[] = chunks.map((chunk, i) => {
      const nl = chunk.indexOf('\n');
      let title = chunk.slice(0, nl).trim();
      let method: string | undefined;
      const fm = title.match(/→\s*ficha:([\w-]+)\s*$/);
      if (fm) {
        method = fm[1];
        title = title.replace(fm[0], '').trim();
      }
      const rest = chunk.slice(nl + 1);
      const codes = [...rest.matchAll(/```python[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1].replace(/\s+$/, ''));
      const out = rest.match(/```text salida( aprox)?\n([\s\S]*?)```/);
      if (out) {
        expected = out[2].replace(/\s+$/, '');
        expectedApprox = !!out[1];
      }
      const text = rest.replace(/```[\s\S]*?```/g, '');
      const code = codes.join('\n\n');
      if (!code) fail(`${f}: el paso ${i + 1} no tiene código`);
      return { title, method, html: renderMarkdown(text, `${f} paso ${i + 1}`), code, codeHtml: highlight(code, 'python') };
    });
    const fullCode = steps
      .map((s, i) => `# ===== Paso ${i + 1}: ${s.title} =====\n${s.code}`)
      .join('\n\n');
    return {
      kind: 'recipe',
      id,
      title: String(data.title),
      temas: (data.temas ?? []).map(Number),
      summary: String(data.summary ?? ''),
      chooseIf: String(data.chooseIf ?? ''),
      aliases: asArr(data.aliases),
      tags: asArr(data.tags),
      keywords: asArr(data.keywords),
      exams: asArr(data.exams),
      goals: asArr(data.goals),
      pipeline: String(data.pipeline ?? ''),
      intro: renderMarkdown(intro, `${f} intro`),
      steps,
      fullCode,
      fullCodeHtml: highlight(fullCode, 'python'),
      notes: notesMd ? renderMarkdown(notesMd.replace(/```text salida( aprox)?\n[\s\S]*?```/g, ''), `${f} notas`) : '',
      expected,
      expectedApprox,
    } satisfies RecipeDoc;
  });
}

// ---------------------------------------------------------------- índice

function plain(html: string): string {
  return html.replace(/<span class="katex">[\s\S]*?<\/annotation>/g, ' ').replace(/<[^>]+>/g, ' ');
}

function addField(tf: Record<string, number>, text: string, w: number): number {
  const toks = tokens(text);
  for (const t of toks) tf[t] = (tf[t] ?? 0) + w;
  return toks.length * w;
}

function buildIndex(methods: MethodDoc[], recipes: RecipeDoc[]): Omit<SearchIndex, 'synonyms' | 'rules' | 'goals'> {
  const docs: IndexDoc[] = [];
  for (const m of methods) {
    const tf: Record<string, number> = {};
    let len = 0;
    len += addField(tf, m.title, 4);
    len += addField(tf, m.aliases.join(' '), 4);
    len += addField(tf, m.keywords.join(' '), 3);
    len += addField(tf, m.functions.join(' '), 3);
    len += addField(tf, m.tags.join(' '), 2.5);
    len += addField(tf, m.summary + ' ' + m.chooseIf, 2);
    len += addField(tf, m.solves.join(' '), 1.5);
    len += addField(tf, m.needs.join(' ') + ' ' + m.conditions.join(' '), 0.7);
    len += addField(tf, m.bloque, 1.5);
    for (const s of m.sections) {
      const w = s.key === 'cuando' ? 1.2 : s.key === 'cuando-no' ? 0.2 : 0.3;
      const text = s.segments.map((g) => (g.type === 'html' ? plain(g.html) : '')).join(' ');
      len += addField(tf, text, w);
    }
    docs.push({ id: m.id, kind: 'method', len, tf, prio: m.priority, goals: m.goals, simpler: m.simpler });
  }
  for (const r of recipes) {
    const tf: Record<string, number> = {};
    let len = 0;
    len += addField(tf, r.title, 4);
    len += addField(tf, r.aliases.join(' '), 4);
    len += addField(tf, r.keywords.join(' '), 3);
    len += addField(tf, r.tags.join(' '), 2.5);
    len += addField(tf, r.summary + ' ' + r.chooseIf + ' ' + r.pipeline, 2);
    len += addField(tf, r.steps.map((s) => s.title).join(' '), 1.5);
    len += addField(tf, plain(r.intro), 0.5);
    docs.push({ id: r.id, kind: 'recipe', len, tf, prio: 2, goals: r.goals, uses: [...new Set(r.steps.map((s) => s.method).filter((x): x is string => !!x))] });
  }
  const df: Record<string, number> = {};
  for (const d of docs) for (const t of Object.keys(d.tf)) df[t] = (df[t] ?? 0) + 1;
  // Redondeo para reducir el tamaño del JSON
  for (const d of docs) {
    for (const t of Object.keys(d.tf)) d.tf[t] = Math.round(d.tf[t] * 10) / 10;
    d.len = Math.round(d.len);
  }
  const avgLen = docs.reduce((a, d) => a + d.len, 0) / docs.length;
  return { docs, df, avgLen, vocab: Object.keys(df).sort() };
}

function loadSynonyms(): SynonymEntry[] {
  const raw = YAML.parse(fs.readFileSync(path.join(CONTENT, 'search', 'synonyms.yaml'), 'utf8')) as {
    groups: { terms: string[]; expand: string[] }[];
  };
  const out: SynonymEntry[] = [];
  for (const g of raw.groups) {
    const expand = Array.from(new Set(g.expand.flatMap((e) => tokens(e))));
    for (const term of g.terms) {
      const phrase = tokens(term);
      if (phrase.length === 0) {
        fail(`sinónimo vacío tras normalizar: «${term}»`);
        continue;
      }
      out.push({ phrase, expand, label: term });
    }
  }
  return out;
}

function loadRules(ids: Set<string>): Rule[] {
  const raw = YAML.parse(fs.readFileSync(path.join(CONTENT, 'search', 'rules.yaml'), 'utf8')) as Rule[];
  for (const r of raw) {
    for (const p of [...(r.all ?? []), ...(r.any ?? []), ...(r.none ?? [])]) {
      try {
        new RegExp(p);
      } catch {
        fail(`regla ${r.id}: regex inválida ${p}`);
      }
    }
    for (const k of [...Object.keys(r.boost ?? {}), ...Object.keys(r.penalize ?? {})]) {
      if (!ids.has(k)) failRef(`regla ${r.id}: id desconocido «${k}»`);
    }
    r.all = r.all ?? [];
  }
  return raw;
}

function loadGoals(): Goal[] {
  const raw = YAML.parse(fs.readFileSync(path.join(CONTENT, 'search', 'goals.yaml'), 'utf8')) as Goal[];
  // un id puede aparecer varias veces: formas alternativas de detectar el mismo objetivo
  for (const g of raw) {
    if (!g.id || !g.label) fail(`objetivo sin id o label: ${JSON.stringify(g).slice(0, 80)}`);
    for (const p of [...(g.all ?? []), ...(g.any ?? []), ...(g.none ?? [])]) {
      try {
        new RegExp(p);
      } catch {
        fail(`objetivo ${g.id}: regex inválida ${p}`);
      }
    }
    g.all = g.all ?? [];
  }
  return raw;
}

// ---------------------------------------------------------------- main

const methods = loadMethods();
const recipes = loadRecipes();
const functions = YAML.parse(fs.readFileSync(path.join(CONTENT, 'functions.yaml'), 'utf8')) as PyFunction[];
const ids = new Set([...methods.map((m) => m.id), ...recipes.map((r) => r.id)]);
const methodIds = new Set(methods.map((m) => m.id));

for (const m of methods) {
  for (const ref of [...m.simpler, ...m.alternatives, ...m.related]) {
    if (!methodIds.has(ref)) failRef(`${m.id}: referencia a ficha inexistente «${ref}»`);
  }
}
for (const r of recipes) for (const s of r.steps) if (s.method && !methodIds.has(s.method)) failRef(`${r.id}: ficha inexistente «${s.method}»`);
for (const fn of functions) for (const id of fn.methods) if (!methodIds.has(id)) failRef(`función ${fn.name}: ficha inexistente «${id}»`);

const goals = loadGoals();
const goalIds = new Set(goals.map((g) => g.id));
// Toda ficha y receta declara qué objetivos resuelve: es lo que alinea el ranking de fichas y recetas.
for (const d of [...methods, ...recipes]) {
  if (!d.goals.length) fail(`${d.id}: falta «goals» (objetivos que resuelve, ver content/search/goals.yaml)`);
  for (const g of d.goals) if (!goalIds.has(g)) fail(`${d.id}: objetivo desconocido «${g}»`);
}

const index: SearchIndex = { ...buildIndex(methods, recipes), synonyms: loadSynonyms(), rules: loadRules(ids), goals };

if (errors.length) {
  console.error('Errores en el contenido:\n - ' + errors.join('\n - '));
  process.exit(1);
}

fs.mkdirSync(OUT, { recursive: true });
const content: Content = { methods, recipes, functions, builtAt: new Date().toISOString().slice(0, 10) };
fs.writeFileSync(path.join(OUT, 'content.json'), JSON.stringify(content));
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index));
console.log(
  `Contenido compilado: ${methods.length} fichas, ${recipes.length} recetas, ${functions.length} funciones, ` +
    `${index.vocab.length} términos, ${index.synonyms.length} sinónimos, ${index.rules.length} reglas.`,
);
