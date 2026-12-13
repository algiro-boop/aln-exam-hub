// Informe de cobertura del buscador sobre los casos de tests/cases.ts.
// Uso: npm run validate   (escribe docs/VALIDACION.md y termina con código 1 si hay fallos no documentados)
import fs from 'node:fs';
import path from 'node:path';
import index from '../src/generated/index.json' with { type: 'json' };
import { SearchEngine } from '../src/search/engine';
import type { SearchIndex } from '../src/types';
import { CASES, MULTIPART, MULTIPART_EXPECT, type Case } from '../tests/cases';
import { HOLDOUT, HOLDOUT2, HOLDOUT3 } from '../tests/holdout';

const engine = new SearchEngine(index as unknown as SearchIndex);
const lines: string[] = [];
let ok = 0;
let fails = 0;
let known = 0;

lines.push('# Validación del buscador', '');
lines.push(`Generado automáticamente por \`npm run validate\` (${new Date().toISOString().slice(0, 10)}).`, '');
lines.push(
  'Cada caso es una **paráfrasis propia** de un apartado de examen (no el enunciado original). ',
  'Se comprueba que las fichas esperadas aparezcan entre los primeros resultados.',
  '',
  '| Caso | Origen del patrón | Esperado | Obtenido (top 5) | Estado |',
  '|---|---|---|---|---|',
);

function runSet(set: Case[]) {
  for (const c of set) {
    const r = engine.search(c.text);
    const ranking = r.hits.map((h) => h.id);
    const misses = c.expect.filter((e) => {
      const pos = ranking.indexOf(e.id);
      return pos < 0 || pos >= e.top;
    });
    const scopeOk = c.outOfScope ? r.outOfScope : !r.outOfScope;
    const pass = misses.length === 0 && scopeOk;
    const estado = pass ? '✅' : c.known ? '⚠️ conocido' : '❌';
    if (pass) ok++;
    else if (c.known) known++;
    else fails++;
    const exp = c.outOfScope ? 'aviso «Tema 4»' : c.expect.map((e) => `${e.id} (≤${e.top})`).join(', ');
    const got = (c.outOfScope ? (r.outOfScope ? 'aviso Tema 4 · ' : 'SIN aviso · ') : '') + ranking.slice(0, 5).join(', ');
    lines.push(`| ${c.id} | ${c.source} | ${exp} | ${got} | ${estado}${c.known ? ' ' + c.known : ''} |`);
  }
}
runSet(CASES);

const HEADER = ['| Caso | Origen | Esperado | Obtenido (top 5) | Estado |', '|---|---|---|---|---|'];
lines.push('', '## Casos de control (1.ª tanda)', '', 'Redactados después del primer ajuste. **Antes de retocar reglas: 15/20.** Después se ampliaron las reglas genéricas (ritmo → total, «más alta» → máximo, «resuelve g(x) = h(x)» → raíz, «no es uno de los puntos», orden de la suma).', '', ...HEADER);
runSet(HOLDOUT);
lines.push('', '## Casos de control (2.ª tanda)', '', 'Redactados tras ajustar con la 1.ª tanda. **Antes de retocar reglas: 6/12** (medida honesta de generalización a redacciones nuevas). Después: ritmo → volumen, posición → velocidad/aceleración, «desborda», «reutilizar ya calculados», «compara iteraciones», «equilibrio» → mínimo.', '', ...HEADER);
runSet(HOLDOUT2);
lines.push('', '## Prueba ciega (3.ª tanda)', '', 'Enunciado nuevo probado en la URL pública. **Sin retocar: 3 de 5 apartados con la ficha adecuada en 1.ª posición, 1 en 2.ª y 1 sin ella.** Se añadieron las reglas «valor en un punto» → interpolar y «ritmo de cambio» → derivar.', '', ...HEADER);
runSet(HOLDOUT3);

lines.push('', '## Enunciado con varios apartados', '');
const an = engine.analyze(MULTIPART);
lines.push('| Apartado detectado | Top 3 | Esperado | Estado |', '|---|---|---|---|');
for (const exp of MULTIPART_EXPECT) {
  const p = an.parts.find((x) => exp.label.test(x.part.label));
  const ranking = p ? p.result.hits.map((h) => h.id) : [];
  const pos = ranking.indexOf(exp.id);
  const pass = !!p && pos >= 0 && pos < exp.top;
  if (pass) ok++;
  else fails++;
  lines.push(`| ${p?.part.label ?? '(no detectado)'} | ${ranking.slice(0, 3).join(', ')} | ${exp.id} (≤${exp.top}) | ${pass ? '✅' : '❌'} |`);
}

const total = ok + fails + known;
lines.push('', `**Resultado: ${ok}/${total} correctos** (${known} fallos conocidos documentados, ${fails} fallos sin documentar).`, '');
fs.mkdirSync(path.join(import.meta.dirname, '..', 'docs'), { recursive: true });
const extra = path.join(import.meta.dirname, '..', 'docs', 'VALIDACION_notas.md');
if (fs.existsSync(extra)) lines.push(fs.readFileSync(extra, 'utf8'));
fs.writeFileSync(path.join(import.meta.dirname, '..', 'docs', 'VALIDACION.md'), lines.join('\n') + '\n');
console.log(lines.filter((l) => l.includes('❌') || l.includes('⚠️') || l.startsWith('**Resultado')).join('\n'));
process.exit(fails ? 1 : 0);
