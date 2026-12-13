// Motor de búsqueda y recomendación 100 % local y determinista.
//
//   1. Tokeniza la consulta igual que el índice (minúsculas, sin tildes, raíces).
//   2. Sinónimos: frases del enunciado («distancia recorrida») añaden términos del temario.
//   3. Tolerancia a erratas: términos desconocidos → términos del vocabulario a distancia ≤ 1-2.
//   4. BM25 sobre el índice precompilado (campos ponderados al compilar).
//   5. Reglas (expresiones regulares) que suman/restan puntos y explican por qué.
//   6. Modelos explícitos (src/search/model.ts): «R(x) = a + b·ln x + c·ln² x» se clasifica
//      (polinomio en z = ln x, combinación lineal, linealizable, no lineal) y su ficha tiene prioridad.
//   7. Enunciados largos: se dividen en ejercicios y apartados; cada apartado se puntúa
//      con su texto (peso 1) más el contexto común del ejercicio (peso 0.4).
//
// No hay llamadas de red ni modelos: todo es auditable en content/search/*.yaml.

import type { Goal, Rule, SearchIndex, SynonymEntry } from '../types';
import { type DetectedModel, detectModels } from './model';
import { editDistance, normalize, stripAccents, tokens } from './text';

export interface Hit {
  id: string;
  kind: 'method' | 'recipe';
  score: number; // puntuación final
  lexical: number; // parte léxica (0-10)
  rules: number; // puntos netos de reglas
  reasons: string[]; // explicaciones de reglas que han favorecido este resultado
  warnings: string[]; // reglas que lo han penalizado
  matched: string[]; // palabras de la consulta que coinciden con el documento
  covers: string[]; // objetivos detectados que resuelve (ids)
  missing: string[]; // objetivos detectados que NO resuelve (recetas)
  aligned: boolean; // receta: resuelve el objetivo principal (el de la primera ficha)
}

export interface SearchResult {
  query: string;
  hits: Hit[];
  features: string[]; // «detectado: …»
  synonyms: string[]; // sinónimos aplicados
  corrections: { from: string; to: string }[];
  ambiguous: boolean; // las dos primeras fichas están muy igualadas
  outOfScope: boolean; // el texto parece del Tema 4
  models: DetectedModel[]; // modelos explícitos reconocidos (R(x) = a + b·ln x …)
  goals: string[]; // objetivos matemáticos del apartado (ids de content/search/goals.yaml)
  manual: boolean; // el enunciado exige implementar el método (no vale una función de biblioteca)
  empty: boolean; // no hay términos útiles
}

export interface Part {
  label: string; // «Ej. 1 · (a)»
  text: string;
  context: string; // contexto común del ejercicio
}

export interface StatementAnalysis {
  parts: { part: Part; result: SearchResult }[];
  global: SearchResult;
}

interface QueryTerm {
  stem: string;
  weight: number;
  origin: string; // palabra original o «sinónimo: …»
}

const K1 = 1.2;
const B = 0.75;
const CONTEXT_WEIGHT = 0.4;
const CONTEXT_RULES_DAMPING = 0.4; // 0.5 → 0.2 cuando el apartado ya activa reglas propias
const SYNONYM_WEIGHT = 0.6;
const FUZZY_WEIGHT = 0.7;
const PREFIX_WEIGHT = 0.5;
const AMBIGUITY_RATIO = 0.85;
const CONTEXT_MODEL_WEIGHT = 0.7;
// Objetivos: la misma detección puntúa fichas y recetas.
const GOAL_METHOD = 2.5; // por objetivo cubierto (máx. 2)
const METHOD_OFF_GOAL = 2; // la ficha solo coincide en palabras, no en lo que se pide
const GOAL_RECIPE = 3; // por objetivo cubierto (máx. 3)
const RECIPE_OFF_GOAL = 5; // la receta resuelve otro problema
const RECIPE_EXTRA_GOAL = 1; // la receta incluye pasos que no se piden (máx. 2)
/** El enunciado exige programar el método (no sustituirlo por una función de SciPy). */
const MANUAL = /\bimplement|\bprogram(a|e|ar)\b (el|la|un|una|tu|los|las|metodo|algoritmo|regla)|escrib\w* (una|la|tu propia|un) (funcion|programa)|sin (usar|utilizar) (scipy|numpy|funciones|librerias|bibliotecas)|\ba mano\b|manualmente|codifica|tu propia (funcion|implementacion)|desde cero/;
const RECIPE_OFF_PRIMARY = 6;
const RECIPE_SPECIFIC = 0.85; // receta sin regla propia y con un solo objetivo: debe puntuar casi como la 1.ª ficha // la receta no resuelve el objetivo de la primera ficha
const RECIPE_FULL = 2; // resuelve todo lo que pide el apartado
const RECIPE_MISSING_GOAL = 2; // por cada objetivo pedido que la receta no resuelve
// El modelo solo cuenta si el texto pide un ajuste (no en «f(x) = …, halla la raíz», Richardson o interpolación).
const FIT_CONTEXT =
  /ajust|minimos cuadrados|regresi|error cuadratic|(estim|determin|calcul|obten|hall)\w* (los |las |el )?(valores? (optimos? )?de (los )?)?(parametros?|coeficientes?|constantes?)/;
// Para un apartado que usa el modelo del preámbulo basta con que lo nombre.
const MODEL_PART = /ajust|minimos cuadrados|regresi|modelo|parametro|coeficiente|constante/;

/**
 * Normalización para reglas: como `normalize` pero conservando el apóstrofo (f'(x), y'').
 * max(a, b), min(a, b), \max{…} y np.maximum/np.minimum son OPERACIONES entre valores, no
 * «buscar un máximo»: se reescriben como maxop( / minop( para que las reglas de optimización
 * (que buscan «maxim», «minim») no se activen con ellas. np.max(y) (máximo de unos datos) se conserva.
 */
export function normalizeForRules(s: string): string {
  return stripAccents(s.toLowerCase())
    .replace(/[’`´]/g, "'")
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/\\left|\\right/g, '')
    .replace(/\\([{}])/g, '$1')
    .replace(/\\[,;!]/g, ' ')
    .replace(/\\int(?![a-z])/g, ' integral ')
    .replace(/\\(max|min)\b/g, '$1')
    .replace(/\bnp\.(maximum|fmax)\s*\(/g, 'np.maxop(')
    .replace(/\bnp\.(minimum|fmin)\s*\(/g, 'np.minop(')
    .replace(/(?<!np\.)\bmax\s*[({]/g, 'maxop(')
    .replace(/(?<!np\.)\bmin\s*[({]/g, 'minop(')
    .replace(/\s+/g, ' ');
}

/** Listas de números del enunciado ([30, 38, 49, …]) con al menos 4 valores. */
export function numericLists(s: string): number[][] {
  const out: number[][] = [];
  for (const m of s.matchAll(/\[([^[\]]+)\]/g)) {
    const parts = m[1].split(',').map((x) => x.trim());
    if (parts.length < 4 || !parts.every((x) => /^[-+]?\d+(\.\d+)?(e[-+]?\d+)?$/i.test(x))) continue;
    out.push(parts.map(Number));
  }
  return out;
}

/** ¿Los valores suben y bajan? (entonces x(y) no es una función). */
export function isMonotone(v: number[]): boolean {
  let up = false;
  let down = false;
  for (let i = 1; i < v.length; i++) {
    if (v[i] > v[i - 1]) up = true;
    if (v[i] < v[i - 1]) down = true;
  }
  return !(up && down);
}

export class SearchEngine {
  private idx: SearchIndex;
  private vocab: string[];
  private dfMap: Record<string, number>;
  private n: number;
  private compiledRules: { rule: Rule; all: RegExp[]; any: RegExp[]; none: RegExp[] }[];
  private compiledGoals: { goal: Goal; all: RegExp[]; any: RegExp[]; none: RegExp[] }[];
  private docById: Map<string, SearchIndex['docs'][number]>;
  readonly goalLabel: Map<string, string>;

  constructor(index: SearchIndex) {
    this.idx = index;
    this.vocab = index.vocab;
    this.dfMap = index.df;
    this.n = index.docs.length;
    this.compiledRules = index.rules.map((rule) => ({
      rule,
      all: (rule.all ?? []).map((p) => new RegExp(p)),
      any: (rule.any ?? []).map((p) => new RegExp(p)),
      none: (rule.none ?? []).map((p) => new RegExp(p)),
    }));
    this.compiledGoals = (index.goals ?? []).map((goal) => ({
      goal,
      all: (goal.all ?? []).map((p) => new RegExp(p)),
      any: (goal.any ?? []).map((p) => new RegExp(p)),
      none: (goal.none ?? []).map((p) => new RegExp(p)),
    }));
    this.docById = new Map(index.docs.map((d) => [d.id, d]));
    this.goalLabel = new Map((index.goals ?? []).map((g) => [g.id, g.label]));
  }

  /** Objetivos matemáticos que pide un texto (integrar, todos los cruces, extremo de un modelo…). */
  detectGoals(text: string): string[] {
    const nt = normalizeForRules(text);
    const out: string[] = [];
    for (const { goal, all, any, none } of this.compiledGoals) {
      if (!all.every((r) => r.test(nt))) continue;
      if (any.length && !any.some((r) => r.test(nt))) continue;
      if (none.some((r) => r.test(nt))) continue;
      if (!out.includes(goal.id)) out.push(goal.id);
    }
    return out;
  }

  // ------------------------------------------------------------------ términos de consulta

  private queryTerms(
    segments: { text: string; weight: number }[],
    prefixLast: boolean,
  ): { terms: QueryTerm[]; synonyms: string[]; corrections: { from: string; to: string }[] } {
    const terms: QueryTerm[] = [];
    const synonyms = new Set<string>();
    const corrections: { from: string; to: string }[] = [];
    const seenCorr = new Set<string>();

    for (const seg of segments) {
      const toks = tokens(seg.text);
      // palabras originales (para mostrar qué ha coincidido)
      const originals = new Map<string, string>();
      for (const raw of normalize(seg.text).match(/[a-z0-9_.]+/g) ?? []) {
        const w = raw.replace(/^\.+|\.+$/g, "");
        const st = tokens(w)[0];
        if (st && !originals.has(st)) originals.set(st, w);
      }

      toks.forEach((t, i) => {
        if (this.dfMap[t] !== undefined) {
          terms.push({ stem: t, weight: seg.weight, origin: originals.get(t) ?? t });
          return;
        }
        // término desconocido: ¿errata? ¿prefijo (búsqueda mientras se escribe)?
        const isLast = prefixLast && i === toks.length - 1;
        const fixes = this.fuzzy(t);
        if (fixes.length) {
          for (const f of fixes) {
            terms.push({ stem: f, weight: seg.weight * FUZZY_WEIGHT, origin: originals.get(t) ?? t });
            const key = t + '→' + f;
            if (!seenCorr.has(key)) {
              seenCorr.add(key);
              corrections.push({ from: originals.get(t) ?? t, to: f });
            }
          }
        } else if (isLast && t.length >= 3) {
          for (const v of this.vocab) {
            if (v.startsWith(t)) terms.push({ stem: v, weight: seg.weight * PREFIX_WEIGHT, origin: t + '…' });
          }
        }
      });

      // sinónimos: frase contigua en la secuencia de raíces
      for (const syn of this.idx.synonyms) {
        if (containsSequence(toks, syn)) {
          synonyms.add(syn.label);
          for (const e of syn.expand) terms.push({ stem: e, weight: seg.weight * SYNONYM_WEIGHT, origin: 'sinónimo: ' + syn.label });
        }
      }
    }
    return { terms, synonyms: [...synonyms], corrections };
  }

  private fuzzy(t: string): string[] {
    if (t.length < 5 || /[0-9_.]/.test(t)) return [];
    const max = t.length >= 8 ? 2 : 1;
    let best = max + 1;
    let out: string[] = [];
    for (const v of this.vocab) {
      if (Math.abs(v.length - t.length) > max || v[0] !== t[0]) continue;
      const d = editDistance(t, v, max);
      if (d < best) {
        best = d;
        out = [v];
      } else if (d === best) out.push(v);
    }
    return best <= max ? out.slice(0, 3) : [];
  }

  // ------------------------------------------------------------------ BM25

  private bm25(terms: QueryTerm[]): Map<string, { score: number; matched: Set<string> }> {
    // agrega pesos por raíz (con tope para que un enunciado repetitivo no domine)
    const qw = new Map<string, { w: number; origin: string }>();
    for (const t of terms) {
      const cur = qw.get(t.stem);
      if (cur) cur.w = Math.min(cur.w + t.weight * 0.5, 2.5);
      else qw.set(t.stem, { w: t.weight, origin: t.origin });
    }
    const res = new Map<string, { score: number; matched: Set<string> }>();
    for (const doc of this.idx.docs) {
      let s = 0;
      const matched = new Set<string>();
      for (const [stem, { w, origin }] of qw) {
        const tf = doc.tf[stem];
        if (!tf) continue;
        const df = this.dfMap[stem] ?? 0;
        const idf = Math.log(1 + (this.n - df + 0.5) / (df + 0.5));
        s += w * idf * ((tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * doc.len) / this.idx.avgLen)));
        if (!origin.startsWith('sinónimo')) matched.add(origin);
      }
      if (s > 0) res.set(doc.id, { score: s, matched });
    }
    return res;
  }

  // ------------------------------------------------------------------ reglas

  private applyRules(texts: { text: string; weight: number }[]) {
    const boosts = new Map<string, number>();
    const reasons = new Map<string, string[]>();
    const warnings = new Map<string, string[]>();
    const features: string[] = [];
    let outOfScope = false;
    const fired = new Set<string>();

    // Si el propio apartado (primer texto) ya activa reglas, las que solo aparecen en el
    // contexto común del ejercicio pesan menos: manda lo que pide el apartado.
    let firedByMain = 0;
    for (const [i, { text, weight: w0 }] of texts.entries()) {
      if (i === 1) firedByMain = fired.size;
      const weight = i > 0 && firedByMain > 0 ? w0 * CONTEXT_RULES_DAMPING : w0;
      const nt = normalizeForRules(text);
      for (const { rule, all, any, none } of this.compiledRules) {
        if (fired.has(rule.id)) continue;
        if (!all.every((r) => r.test(nt))) continue;
        if (any.length && !any.some((r) => r.test(nt))) continue;
        if (none.some((r) => r.test(nt))) continue;
        fired.add(rule.id);
        if (rule.feature && !features.includes(rule.feature)) features.push(rule.feature);
        if (rule.id === 'tema-4') outOfScope = true;
        for (const [id, pts] of Object.entries(rule.boost ?? {})) {
          boosts.set(id, (boosts.get(id) ?? 0) + pts * weight);
          push(reasons, id, rule.reason);
        }
        for (const [id, pts] of Object.entries(rule.penalize ?? {})) {
          boosts.set(id, (boosts.get(id) ?? 0) - pts * weight);
          push(warnings, id, rule.reason);
        }
        for (const id of rule.warn ?? []) {
          push(warnings, id, rule.reason);
        }
      }
    }
    return { boosts, reasons, warnings, features, outOfScope };
  }

  // ------------------------------------------------------------------ API

  /** Búsqueda con segmentos ponderados (texto principal + contexto). */
  searchWeighted(segments: { text: string; weight: number }[], opts: { prefix?: boolean } = {}): SearchResult {
    const query = segments.map((s) => s.text).join('\n');
    const { terms, synonyms, corrections } = this.queryTerms(segments, !!opts.prefix);
    // reglas: primero el texto principal (peso 1); el contexto solo con peso reducido
    const ruleTexts = [{ text: segments[0]?.text ?? '', weight: 1 }];
    if (segments.length > 1) ruleTexts.push({ text: query, weight: 0.5 });
    const { boosts, reasons, warnings, features, outOfScope } = this.applyRules(ruleTexts);

    // Modelo explícito: tiene prioridad sobre las recomendaciones genéricas de ajuste.
    const models = this.findModels(segments, query);
    if (models.list.length) {
      const m = models.list[0];
      for (const [id, pts] of Object.entries(m.boosts)) {
        boosts.set(id, (boosts.get(id) ?? 0) + pts * models.weight);
        push(reasons, id, m.reason);
      }
      for (const [id, pts] of Object.entries(m.penalize)) {
        boosts.set(id, (boosts.get(id) ?? 0) - pts * models.weight);
        push(warnings, id, 'El enunciado da un modelo concreto: esta opción es más genérica.');
      }
      features.unshift(`modelo ${m.formula} → ${m.familyLabel}`);
    }

    // Objetivos del apartado (si el apartado no dice nada, los del contexto común).
    let goals = this.detectGoals(segments[0]?.text ?? '');
    if (!goals.length && segments.length > 1) goals = this.detectGoals(segments.slice(1).map((s) => s.text).join('\n'));
    const G = new Set(goals);

    // Datos que suben y bajan + «¿dónde alcanza…?»: la interpolación inversa global no es válida.
    if (G.has('cruce-umbral') && numericLists(query).some((v) => !isMonotone(v))) {
      const why = 'Los datos suben y bajan: x(y) no es una función, así que la interpolación inversa global no sirve. Busca el cruce tramo a tramo.';
      boosts.set('interpolacion-inversa', (boosts.get('interpolacion-inversa') ?? 0) - 6);
      push(warnings, 'interpolacion-inversa', why);
      boosts.set('cruces-umbral', (boosts.get('cruces-umbral') ?? 0) + 3);
      push(reasons, 'cruces-umbral', why);
      features.push('datos no monótonos → cruces tramo a tramo');
    }

    // Extrapolación: «en x = 12» con nodos x = [0, …, 10]. Se compara con la lista de la misma
    // variable (o, si no se nombra, con la primera lista creciente).
    if (G.has('interpolar')) {
      const named = [...query.matchAll(/\b([a-zA-Z]\w{0,3})\s*=\s*(\[[^[\]]+\])/g)]
        .map((m) => ({ name: m[1].toLowerCase(), v: numericLists(m[2])[0] }))
        .filter((l) => l.v && l.v.every((x, i) => i === 0 || x > l.v[i - 1]));
      const asked = [...normalizeForRules(segments[0]?.text ?? '').matchAll(/\b(?:en|para|a) (?:([a-z]\w{0,3}) ?= ?)?(-?\d+(?:\.\d+)?)\b(?! ?[,\]])/g)];
      const outside = asked.some((m) => {
        const l = (m[1] && named.find((n) => n.name === m[1])) || named[0];
        const v = Number(m[2]);
        return !!l && (v < l.v[0] || v > l.v[l.v.length - 1]);
      });
      if (outside) {
        const why = 'El punto pedido está FUERA del rango de los nodos: eso es extrapolar. Interpolantes de grado alto y splines pueden dar valores absurdos; dilo en la respuesta y usa un modelo ajustado o el último tramo lineal.';
        for (const id of ['spline-cubico', 'lagrange', 'newton-diferencias-divididas', 'neville', 'hermite', 'interpolacion-lineal', 'vandermonde']) push(warnings, id, why);
        features.push('punto fuera de los nodos → extrapolación');
      }
    }

    const lex = this.bm25(terms);
    const maxLex = Math.max(0, ...[...lex.values()].map((v) => v.score));
    const ids = new Set([...lex.keys(), ...[...boosts.entries()].filter(([, v]) => v > 0).map(([k]) => k)]);
    const kindOf = new Map(this.idx.docs.map((d) => [d.id, d.kind]));
    const prioOf = new Map(this.idx.docs.map((d) => [d.id, d.prio]));

    const hits: Hit[] = [];
    for (const id of ids) {
      const kind = kindOf.get(id);
      if (!kind) continue;
      const l = maxLex > 0 ? (10 * (lex.get(id)?.score ?? 0)) / maxLex : 0;
      const r = boosts.get(id) ?? 0;
      // pequeño desempate por frecuencia en exámenes (no cambia órdenes claros)
      const p = prioOf.get(id) === 1 ? 0.8 : prioOf.get(id) === 2 ? 0.3 : 0;
      // Objetivos: misma medida para fichas y recetas (solo entre candidatos ya relevantes).
      const dg = this.docById.get(id)?.goals ?? [];
      const covers = dg.filter((g) => G.has(g));
      const missing = kind === 'recipe' ? goals.filter((g) => !dg.includes(g)) : [];
      let gpts = 0;
      if (G.size && l + r > 0) {
        if (kind === 'method') gpts = covers.length ? GOAL_METHOD * Math.min(covers.length, 2) : -METHOD_OFF_GOAL;
        else {
          const extra = dg.filter((g) => !G.has(g)).length;
          gpts = covers.length
            ? GOAL_RECIPE * Math.min(covers.length, 3) - RECIPE_EXTRA_GOAL * Math.min(extra, 2) + (missing.length ? -RECIPE_MISSING_GOAL * missing.length : RECIPE_FULL)
            : -RECIPE_OFF_GOAL;
        }
      }
      const score = l + r + gpts + (l + r > 0 ? p : 0);
      if (score <= 0.5) continue;
      hits.push({
        covers,
        missing,
        aligned: true,
        id,
        kind,
        score,
        lexical: l,
        rules: r,
        reasons: reasons.get(id) ?? [],
        warnings: warnings.get(id) ?? [],
        matched: [...(lex.get(id)?.matched ?? [])].slice(0, 8),
      });
    }
    hits.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

    // Fichas y recetas, un mismo objetivo: el principal es el que resuelve la primera ficha
    // (dentro de lo detectado en el apartado). Una receta que no lo resuelve resuelve otro
    // problema: baja, y la interfaz avisa de que no hay receta específica.
    const top = hits.find((h) => h.kind === 'method');
    if (top) {
      const tg = this.docById.get(top.id)?.goals ?? [];
      const primary = G.size && top.covers.length ? top.covers : tg;
      // fichas recomendadas de verdad: entre las 3 primeras y con al menos la mitad de puntos que la 1.ª
      const top3 = hits.filter((x) => x.kind === 'method').slice(0, 3).filter((x) => x.score >= 0.5 * top.score).map((x) => x.id);
      for (const h of hits) {
        if (h.kind !== 'recipe') continue;
        const rg = this.docById.get(h.id)?.goals ?? [];
        // y además es específica: resuelve varias de las cosas pedidas, o usa una de las fichas
        // recomendadas y una regla la señala o puntúa casi como la primera ficha (si no, es una receta de otro problema que solo
        // comparte el tipo de objetivo: p. ej. una receta de cinemática para «integra 1/√x»).
        const uses = this.docById.get(h.id)?.uses ?? [];
        h.aligned =
          primary.some((g) => rg.includes(g)) &&
          (h.covers.length >= 2
            ? uses.some((u) => top3.includes(u)) || h.rules > 0 // varias cosas pedidas, y con los métodos recomendados o señalada por una regla
            : uses.some((u) => top3.includes(u)) && (h.rules > 0 || (h.score >= RECIPE_SPECIFIC * top.score && rg.every((g) => G.has(g) || !G.size))));
        if (!h.aligned) {
          h.score -= RECIPE_OFF_PRIMARY;
          if (!G.size) h.missing = primary.filter((g) => !rg.includes(g));
        }
      }
      hits.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    }


    const methods = hits.filter((h) => h.kind === 'method');
    const ambiguous = methods.length > 1 && methods[1].score >= AMBIGUITY_RATIO * methods[0].score;
    return {
      query,
      hits,
      features,
      synonyms,
      corrections,
      ambiguous,
      outOfScope,
      models: models.list,
      goals,
      manual: MANUAL.test(normalizeForRules(segments[0]?.text ?? '')),
      empty: terms.length === 0 && boosts.size === 0,
    };
  }

  /** Modelos del texto principal; si no hay, los del contexto cuando el apartado pide ajustar/evaluar. */
  private findModels(segments: { text: string; weight: number }[], query: string): { list: DetectedModel[]; weight: number } {
    const none = { list: [], weight: 0 };
    const mainText = normalizeForRules(segments[0]?.text ?? '');
    const ctxText = normalizeForRules(segments.slice(1).map((s) => s.text).join('\n'));
    // «Se propone el modelo …» + «(b) Evalúa el modelo en …»: el modelo es del enunciado aunque no diga «ajustar»
    const namedModel = /\bmodelo\b/.test(mainText) && /\bmodelo\b/.test(ctxText);
    if (!FIT_CONTEXT.test(normalizeForRules(query)) && !namedModel) return none;
    const main = FIT_CONTEXT.test(normalizeForRules(query)) ? detectModels(segments[0]?.text ?? '') : [];
    if (main.length) return { list: main, weight: 1 };
    if (segments.length < 2 || !MODEL_PART.test(mainText)) return none;
    const ctx = detectModels(segments.slice(1).map((s) => s.text).join('\n'));
    return ctx.length ? { list: ctx, weight: CONTEXT_MODEL_WEIGHT } : none;
  }

  search(query: string, opts: { prefix?: boolean } = {}): SearchResult {
    return this.searchWeighted([{ text: query, weight: 1 }], opts);
  }

  /** Analiza un enunciado completo: resultado global y por apartado. */
  analyze(statement: string): StatementAnalysis {
    const parts = splitStatement(statement);
    const global = this.search(statement);
    if (parts.length <= 1) return { parts: [], global };
    return {
      global,
      parts: parts.map((part) => ({
        part,
        result: this.searchWeighted([
          { text: part.text, weight: 1 },
          ...(part.context ? [{ text: part.context, weight: CONTEXT_WEIGHT }] : []),
        ]),
      })),
    };
  }
}

function push(m: Map<string, string[]>, k: string, v: string) {
  const arr = m.get(k) ?? [];
  if (!arr.includes(v)) arr.push(v);
  m.set(k, arr);
}

function containsSequence(toks: string[], syn: SynonymEntry): boolean {
  const p = syn.phrase;
  outer: for (let i = 0; i + p.length <= toks.length; i++) {
    for (let j = 0; j < p.length; j++) if (toks[i + j] !== p[j]) continue outer;
    return true;
  }
  return false;
}

// ------------------------------------------------------------------ división de enunciados

const EXERCISE_RE = /^\s*(?:#+\s*)?(?:\*\*)?\s*(?:ejercicio|problema)\s*(\d+)/i;
// Marcadores de apartado al inicio de línea: (a)  a)  (1a)  1.a  **(c)**  - **(2b)**  Apartado b
const PART_RE =
  /^\s*(?:[-*•]\s*)?(?:#+\s*)?(?:\*\*)?\s*(?:\(\s*(\d{0,2}\s*[a-h])\s*\)|(\d{0,2}[a-h])\)|(\d+\.[a-h])\b|apartado\s+(\d{0,2}[a-h]|\d+))/i;

/** Divide un enunciado en apartados con su contexto. Devuelve [] o [único] si no hay estructura. */
export function splitStatement(text: string): Part[] {
  const lines = text.replace(/\r/g, '').split('\n');
  type Ex = { num: string; pre: string[]; parts: { label: string; lines: string[] }[] };
  const exercises: Ex[] = [];
  let cur: Ex = { num: '', pre: [], parts: [] };
  const flush = () => {
    if (cur.pre.join('').trim() || cur.parts.length) exercises.push(cur);
  };
  for (const line of lines) {
    const ex = line.match(EXERCISE_RE);
    if (ex) {
      flush();
      cur = { num: ex[1], pre: [line], parts: [] };
      continue;
    }
    const pm = line.match(PART_RE);
    if (pm) {
      const label = (pm[1] ?? pm[2] ?? pm[3] ?? pm[4] ?? '').replace(/\s+/g, '');
      cur.parts.push({ label, lines: [line] });
      continue;
    }
    if (cur.parts.length) cur.parts[cur.parts.length - 1].lines.push(line);
    else cur.pre.push(line);
  }
  flush();

  const out: Part[] = [];
  for (const ex of exercises) {
    const prefix = ex.num ? `Ej. ${ex.num}` : '';
    const context = ex.pre.join('\n').trim();
    if (!ex.parts.length) {
      if (context) out.push({ label: prefix || 'Enunciado', text: context, context: '' });
      continue;
    }
    for (const p of ex.parts) {
      out.push({
        label: [prefix, `(${p.label})`].filter(Boolean).join(' · '),
        text: p.lines.join('\n').trim(),
        context,
      });
    }
  }
  return out;
}
