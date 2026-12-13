// Tres niveles de ayuda para un apartado:
//  1. una receta lo resuelve entero → su código completo, visible;
//  2. la receta más próxima lo resuelve en parte → su código + qué falta y con qué ficha;
//  3. varias operaciones sin receta conjunta → pasos, con el código mínimo de cada ficha y cómo conectarlos.
// Solo se usa una receta si el motor la marca como específica del apartado (`aligned`).
import { engine, methodById, recipeById } from '../data';
import type { Hit, SearchResult } from '../search/engine';
import type { MethodDoc, RecipeDoc } from '../types';
import { CodeBlock } from './CodeBlock';

const label = (g: string) => engine.goalLabel.get(g) ?? g;

/** Para cada objetivo pedido, la primera ficha recomendada que lo resuelve. */
export function complementsOf(r: SearchResult): Map<string, string> {
  const out = new Map<string, string>();
  for (const g of r.goals) {
    const h = r.hits.find((x: Hit) => x.kind === 'method' && x.covers.includes(g));
    if (h) out.set(g, h.id);
  }
  return out;
}

/** Código mínimo de una ficha (o la implementación manual si el enunciado la exige) y su salida. */
export function MethodCode({ m, manual = false }: { m: MethodDoc; manual?: boolean }) {
  const segs = m.sections.flatMap((s) => s.segments);
  const pick = (t: string) => segs.find((s) => s.type === 'code' && s.tag.startsWith(t));
  const seg = (manual && pick('manual')) || pick('minimo');
  if (!seg || seg.type !== 'code') return null;
  const out = segs[segs.indexOf(seg) + 1];
  return (
    <>
      <CodeBlock code={seg.code} html={seg.html} tag={seg.tag.split(/\s+/)[0]} />
      {out && out.type === 'code' && out.lang === 'text' && <CodeBlock code={out.code} html={out.html} lang="text" tag={out.tag} title="Comprobación: salida con los datos de ejemplo" />}
    </>
  );
}

/** Líneas de la plantilla marcadas «# <-»: lo que hay que cambiar. */
function Substitute({ r }: { r: RecipeDoc }) {
  const lines = r.fullCode.split('\n').filter((l) => l.includes('# <-')).map((l) => l.trim());
  if (!lines.length) return null;
  return (
    <div className="small">
      <strong>Sustituye</strong> (líneas marcadas <code># &lt;-</code>):
      <ul className="ph-list">{lines.slice(0, 8).map((l) => <li key={l}><code>{l}</code></li>)}</ul>
    </div>
  );
}

function RecipeCode({ r }: { r: RecipeDoc }) {
  return (
    <>
      <CodeBlock code={r.fullCode} html={r.fullCodeHtml} title="Plantilla completa (todos los pasos)" />
      {r.expected && <CodeBlock code={r.expected} html="" lang="text" title="Salida con los datos de ejemplo (compruébala antes de poner tus datos)" />}
    </>
  );
}

function ManualNote({ r }: { r: RecipeDoc }) {
  const withManual = [...new Set(r.steps.map((s) => s.method).filter((id): id is string => !!id))].filter((id) =>
    methodById.get(id)?.sections.some((s) => s.key === 'manual'),
  );
  return (
    <p className="small warn-text">
      El enunciado exige implementar el método: la plantilla usa funciones de biblioteca. Sustituye ese paso por la implementación manual
      {withManual.length > 0 && <> de {withManual.map((id, i) => <span key={id}>{i > 0 && ', '}<a href={`#/metodo/${id}`}>{methodById.get(id)!.title}</a></span>)}</>}.
    </p>
  );
}

// Orden natural de los pasos (primero el modelo, después lo que se hace con él).
const STEP_ORDER = ['interpolar', 'ajustar', 'derivar', 'cruce-umbral', 'todas-las-soluciones', 'raiz', 'integrar', 'integral-parte-positiva', 'extremo-funcion', 'extremo-datos', 'edo', 'incertidumbre', 'error', 'convergencia', 'condicionamiento', 'comparar-metodos'];
const rank = (g: string) => (STEP_ORDER.includes(g) ? STEP_ORDER.indexOf(g) : 99);

// Cómo pasar el resultado de un paso al siguiente.
const MODEL = ['interpolar', 'ajustar'];
function connect(a: string, b: string): string {
  const root = ['raiz', 'cruce-umbral', 'todas-las-soluciones'];
  if (a === 'interpolar') {
    if (root.includes(b)) return 'Usa el interpolante como función: s = CubicSpline(x, y); raíz con brentq(lambda t: s(t) - u, a, b) en cada tramo con cambio de signo (con variación lineal: corte lineal entre nodos).';
    if (b === 'derivar') return 'Deriva el interpolante: s(t0, 1) (primera derivada; s(t0, 2) la segunda). Si es un polinomio: np.polyval(np.polyder(coef), t0).';
    if (b === 'integrar') return 'Integra el interpolante: s.integrate(a, b).';
    if (b.startsWith('extremo')) return 'Extremo del interpolante: s.derivative().roots() dentro del intervalo; compara con los extremos.';
  }
  if (a === 'ajustar') {
    if (b === 'derivar') return 'Deriva el modelo ajustado: np.polyval(np.polyder(coef), x0). No derives los datos.';
    if (b === 'integrar') return 'Integra el modelo: P = np.polyint(coef); np.polyval(P, b) - np.polyval(P, a).';
    if (root.includes(b)) return 'Raíz del modelo: brentq(lambda x: np.polyval(coef, x) - u, a, b) (o np.roots si es un polinomio).';
    if (b.startsWith('extremo')) return 'Extremo del modelo: raíces de np.polyder(coef) dentro del intervalo; compara con los extremos.';
  }
  if (a === 'derivar') {
    if (root.includes(b)) return 'Busca el cambio de signo en el array de derivadas y corta linealmente entre esos dos nodos.';
    if (b.startsWith('extremo')) return 'El extremo está donde f\' = 0: Newton sobre f\' con f\'\' por diferencias finitas.';
  }
  if (['error', 'comparar-metodos', 'convergencia'].includes(b)) return 'Guarda cada resultado y calcula |aprox − exacto| (o la diferencia entre métodos) en una tabla.';
  return 'La salida del paso anterior es la entrada de este.';
}

function Steps({ r, goals, intro }: { r: SearchResult; goals: string[]; intro: React.ReactNode }) {
  const comp = complementsOf(r);
  const seen = new Set<string>();
  const sorted = [...goals].sort((a, b) => rank(a) - rank(b));
  // si el primer paso construye un modelo (interpolante o ajuste), derivar, integrar o buscar el
  // extremo se hace con ese modelo: no hace falta otra ficha (que trabajaría sobre los datos).
  const model = MODEL.find((g) => r.goals.includes(g));
  const onModel = (g: string) => !!model && g !== model && ['derivar', 'integrar', 'extremo-funcion'].includes(g);
  const steps = sorted
    .map((g) => ({ g, id: onModel(g) ? undefined : comp.get(g) }))
    .filter((s) => (s.id ? !seen.has(s.id) && !!seen.add(s.id) : true));
  if (!steps.length) return null;
  return (
    <>
      <p className="small">{intro}</p>
      <ol className="steps">
        {steps.map(({ g, id }, i) => (
          <li key={g}>
            {i > 0 && <div className="small muted">↳ {connect(onModel(g) ? model! : steps[i - 1].g, g)}</div>}
            <strong>{label(g)}</strong>:{' '}
            {id ? (
              <>
                <a href={`#/metodo/${id}`}>{methodById.get(id)!.title}</a>
                <details>
                  <summary className="small">Código {r.manual ? 'manual' : 'mínimo'} de esta ficha</summary>
                  <MethodCode m={methodById.get(id)!} manual={r.manual} />
                </details>
              </>
            ) : onModel(g) ? (
              <span>con el modelo anterior (no hace falta otra ficha; código en la línea de arriba).</span>
            ) : (
              <span className="muted">ninguna ficha recomendada lo cubre; búscalo por separado.</span>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

/** Nivel 1, 2 o 3 según lo que haya. `compact`: versión para el resumen por apartados. */
export function Solution({ r, compact = false }: { r: SearchResult; compact?: boolean }) {
  const rec = r.hits.find((h) => h.kind === 'recipe' && h.aligned);
  const doc = rec ? recipeById.get(rec.id) : undefined;

  if (rec && doc && !rec.missing.length) {
    return (
      <section className="level l1">
        <h3 className="sub">✓ Solución completa: <a href={`#/receta/${doc.id}`}>{doc.title}</a></h3>
        <p className="small muted">{doc.pipeline}</p>
        {r.manual && <ManualNote r={doc} />}
        <Substitute r={doc} />
        {compact ? (
          <details open>
            <summary className="small">Código completo</summary>
            <RecipeCode r={doc} />
          </details>
        ) : (
          <RecipeCode r={doc} />
        )}
      </section>
    );
  }

  if (rec && doc && rec.covers.length) {
    return (
      <section className="level l2">
        <h3 className="sub">◐ Plantilla parcial: <a href={`#/receta/${doc.id}`}>{doc.title}</a></h3>
        <p className="small">
          <strong>Resuelve:</strong> {rec.covers.map(label).join(' · ')}. <strong className="warn-text">No resuelve:</strong> {rec.missing.map(label).join(' · ')}.
        </p>
        {r.manual && <ManualNote r={doc} />}
        <Substitute r={doc} />
        <details open={!compact}>
          <summary className="small">Código de la plantilla (parcial)</summary>
          <RecipeCode r={doc} />
        </details>
        <Steps r={r} goals={rec.missing} intro={<>Después, completa lo que falta:</>} />
      </section>
    );
  }

  if (r.goals.length >= 2 && complementsOf(r).size >= 2) {
    const models = r.goals.filter((g) => MODEL.includes(g));
    return (
      <section className="level l3">
        <h3 className="sub">→ Por pasos (ninguna receta hace todo el apartado)</h3>
        <Steps
          r={r}
          goals={r.goals}
          intro={<>Encadena el código de cada ficha{models.length ? ' (el modelo del primer paso es la función de los siguientes)' : ''}:</>}
        />
      </section>
    );
  }

  return compact ? <p className="small muted">Sin receta específica: usa la primera ficha.</p> : null;
}
