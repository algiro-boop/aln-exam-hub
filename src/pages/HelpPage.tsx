import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { CodeBlock, escapeHtml } from '../components/CodeBlock';
import { ResultCard } from '../components/ResultCard';
import { engine, methodById, recipeById } from '../data';
import type { Route } from '../router';
import type { Hit, SearchResult } from '../search/engine';
import type { DetectedModel } from '../search/model';
import { recordHistory } from '../storage';

const EJEMPLOS = [
  'Tengo la velocidad medida cada 2 s y necesito la distancia recorrida y la aceleración en t = 5 s',
  'Datos experimentales con mucho ruido: necesito su derivada',
  '¿En qué instante alcanza la temperatura los 60 °C? (datos en tabla)',
  'Encuentra todas las raíces de sin(3x) − x/2 en [−3, 3]',
  'Newton se dispara porque la derivada es casi cero',
  'Ajustar a·cos(b·x + 1) minimizando el error cuadrático con descenso de gradiente',
  'Contar los periodos de días consecutivos cuya suma es K en una lista de un millón de valores',
];

function Notices({ r }: { r: SearchResult }) {
  return (
    <>
      {r.outOfScope && (
        <div className="notice warn">
          <strong>Parece del Tema 4 (sistemas lineales: LU, Jacobi, gradiente conjugado…).</strong> La app no cubre ese tema: usa tus apuntes del Tema 4. Si el ejercicio tiene apartados de errores o condicionamiento, los resultados de abajo sí sirven.
        </div>
      )}
      {r.corrections.length > 0 && (
        <div className="notice">
          Interpretado: {r.corrections.map((c) => `«${c.from}» → «${c.to}»`).join(', ')}
        </div>
      )}
      {r.goals.length > 0 && (
        <div className="chips">
          <span className="muted">Qué pide:</span>
          {r.goals.map((g) => <span key={g} className="chip goal">{engine.goalLabel.get(g) ?? g}</span>)}
        </div>
      )}
      {r.features.length > 0 && (
        <div className="chips">
          <span className="muted">Detectado:</span>
          {r.features.map((f) => <span key={f} className="chip">{f}</span>)}
        </div>
      )}
      {r.synonyms.length > 0 && <div className="small muted">Sinónimos aplicados: {r.synonyms.join(' · ')}</div>}
    </>
  );
}

/** Resaltado mínimo del código generado: comentarios, y «# <-» como dato a sustituir. */
function commentsHtml(code: string): string {
  return code
    .split('\n')
    .map((line) => {
      const i = line.indexOf('#');
      if (i < 0) return escapeHtml(line);
      const cls = line.slice(i).startsWith('# <-') ? 'hljs-comment ph' : 'hljs-comment';
      return escapeHtml(line.slice(0, i)) + `<span class="${cls}">${escapeHtml(line.slice(i))}</span>`;
    })
    .join('\n');
}

function ModelPanel({ models }: { models: DetectedModel[] }) {
  if (!models.length) return null;
  return (
    <>
      {models.map((m) => {
        const card = methodById.get(m.methodId);
        return (
          <section key={m.formula} className="notice model">
            <div>
              <strong>Modelo del enunciado:</strong> <code>{m.formula}</code>
            </div>
            <div className="small">
              Tipo: <strong>{m.familyLabel}</strong>
              {card && (
                <>
                  {' '}· Ficha: <a href={`#/metodo/${card.id}`}>{card.title}</a>
                </>
              )}
            </div>
            <ol className="steps">
              {m.steps.map((st) => <li key={st}>{st}</li>)}
            </ol>
            <CodeBlock code={m.code} html={commentsHtml(m.code)} title="Código adaptado a este modelo (sustituye las líneas # <-)" />
          </section>
        );
      })}
    </>
  );
}

function Ambiguity({ r }: { r: SearchResult }) {
  const ms = r.hits.filter((h) => h.kind === 'method').slice(0, 2);
  if (!r.ambiguous || ms.length < 2) return null;
  return (
    <div className="notice">
      <strong>Hay más de una opción razonable.</strong> Decide según tus datos:
      <ul>
        {ms.map((h) => {
          const m = methodById.get(h.id)!;
          return (
            <li key={h.id}>
              <a href={`#/metodo/${m.id}`}>{m.title}</a>: {m.chooseIf}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Para cada objetivo pedido, la primera ficha recomendada que lo resuelve (para completar recetas parciales). */
function complementsOf(r: SearchResult): Map<string, string> {
  const out = new Map<string, string>();
  for (const g of r.goals) {
    const h = r.hits.find((x: Hit) => x.kind === 'method' && x.covers.includes(g));
    if (h) out.set(g, h.id);
  }
  return out;
}

// Orden natural de los pasos de un apartado encadenado (primero el modelo, luego lo que se hace con él).
const STEP_ORDER = ['interpolar', 'ajustar', 'cruce-umbral', 'todas-las-soluciones', 'raiz', 'derivar', 'integrar', 'integral-parte-positiva', 'extremo-funcion', 'extremo-datos', 'edo', 'incertidumbre', 'error', 'convergencia', 'condicionamiento', 'comparar-metodos'];

/** Apartado con varias operaciones y sin receta que las haga todas: qué ficha usar en cada paso. */
function StepPlan({ r }: { r: SearchResult }) {
  if (r.goals.length < 2) return null;
  const full = r.hits.find((h) => h.kind === 'recipe' && h.aligned && !h.missing.length);
  if (full) return null;
  const comp = complementsOf(r);
  const goals = [...r.goals].sort((a, b) => (STEP_ORDER.indexOf(a) + 99) % 99 - (STEP_ORDER.indexOf(b) + 99) % 99);
  const seen = new Set<string>();
  const steps = goals.map((g) => ({ g, id: comp.get(g) })).filter((s) => {
    if (!s.id) return true;
    if (seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });
  return (
    <div className="notice plan">
      <strong>Este apartado encadena {goals.length} operaciones y ninguna receta las hace todas.</strong> Resuélvelo por pasos, encadenando el código mínimo de cada ficha (la salida de un paso es la entrada del siguiente):
      <ol>
        {steps.map(({ g, id }) => (
          <li key={g}>
            {engine.goalLabel.get(g) ?? g}: {id ? <a href={`#/metodo/${id}`}>{methodById.get(id)?.title ?? id}</a> : <span className="muted">sin ficha clara entre las recomendadas; busca este paso por separado</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Results({ r, nMethods = 5, nRecipes = 2, compact = false }: { r: SearchResult; nMethods?: number; nRecipes?: number; compact?: boolean }) {
  const methods = r.hits.filter((h) => h.kind === 'method').slice(0, nMethods);
  // solo recetas del mismo objetivo que la primera ficha; si no hay, se dice
  const recipes = r.hits.filter((h) => h.kind === 'recipe' && h.aligned).slice(0, nRecipes);
  const noRecipe = !recipes.length && r.hits.some((h) => h.kind === 'method');
  const top = Math.max(...r.hits.slice(0, 1).map((h) => h.score), 1);
  const weak = methods.length > 0 && methods[0].score < 7 && r.features.length === 0;
  if (!methods.length && !recipes.length) {
    return (
      <div className="notice">
        No encuentro nada relacionado. Prueba con palabras del temario (integral, derivada, interpolar, ajustar, raíz, máximo…),
        el nombre de un método o de una función de Python, o mira el <a href="#/metodos">índice de métodos</a>.
      </div>
    );
  }
  return (
    <>
      <ModelPanel models={r.models} />
      {r.manual && (
        <div className="notice warn">
          <strong>El enunciado pide implementar el método.</strong> Usa la «Implementación manual» de la ficha (bucle con su criterio de parada); una función de SciPy solo sirve para comprobar.
        </div>
      )}
      <StepPlan r={r} />
      {weak && <div className="notice">Coincidencia débil: los resultados son orientativos. Añade qué datos tienes y qué te piden.</div>}
      <Ambiguity r={r} />
      {noRecipe && !compact && (
        <p className="small muted">Ninguna receta paso a paso resuelve este apartado: usa directamente la ficha recomendada.</p>
      )}
      {recipes.length > 0 && !compact && (
        <section>
          <h3 className="sub">{!recipes[0].missing.length ? 'Plantilla completa para este apartado' : 'Recetas paso a paso sugeridas'}</h3>
          <div className="cards">{recipes.map((h, i) => <ResultCard key={h.id} hit={h} top={top} rank={i + 1} complements={complementsOf(r)} open={i === 0 && !h.missing.length && h.covers.length >= 2} />)}</div>
        </section>
      )}
      <section>
        {!compact && <h3 className="sub">Métodos recomendados</h3>}
        <div className="cards">{methods.map((h, i) => <ResultCard key={h.id} hit={h} top={top} rank={i + 1} manual={r.manual} />)}</div>
      </section>
      {compact && recipes.length > 0 && (
        <p className="small">
          Receta relacionada: <a href={`#/receta/${recipes[0].id}`}>{recipeById.get(recipes[0].id)?.title ?? recipes[0].id}</a>
          {recipes[0].missing.length > 0 && <> (no resuelve: {recipes[0].missing.map((g) => engine.goalLabel.get(g) ?? g).join(', ')})</>}
        </p>
      )}
    </>
  );
}

export function HelpPage({ route }: { route: Route }) {
  const [text, setText] = useState(() => route.query.get('q') ?? sessionStorage.getItem('aln.draft') ?? '');
  const [tab, setTab] = useState(-1);
  const q = route.query.get('q');
  useEffect(() => {
    if (q !== null) setText(q);
  }, [q]);
  useEffect(() => {
    sessionStorage.setItem('aln.draft', text);
  }, [text]);
  const deferred = useDeferredValue(text);
  const analysis = useMemo(() => (deferred.trim() ? engine.analyze(deferred) : null), [deferred]);
  useEffect(() => setTab(-1), [analysis?.parts.length]);

  return (
    <div className="help">
      <h1>Ayúdame con este ejercicio</h1>
      <p className="lead">
        Pega el enunciado completo (con sus apartados), descríbelo con tus palabras o escribe un método, fórmula o función. Las
        recomendaciones se calculan en tu navegador con reglas y un índice de búsqueda: sin IA y sin conexión.
      </p>
      <textarea
        className="statement"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) recordHistory(text);
        }}
        onBlur={() => recordHistory(text)}
        placeholder={'Ejemplo:\nEjercicio 1. Se mide la velocidad de un dron cada 0.5 s…\n(a) Calcula la distancia recorrida.\n(b) Estima la aceleración.\n(c) ¿Cuándo alcanza 8 m/s?'}
        rows={9}
        spellCheck={false}
        autoFocus
      />
      <div className="row">
        <button className="btn" onClick={() => setText('')} disabled={!text}>Limpiar</button>
        <span className="small muted">Se analiza mientras escribes · Ctrl+Enter guarda en el historial</span>
      </div>

      {!analysis && (
        <div className="examples">
          <span className="muted">Prueba con:</span>
          {EJEMPLOS.map((e) => (
            <button key={e} className="chip link" onClick={() => setText(e)}>{e}</button>
          ))}
        </div>
      )}

      {analysis && (
        <div className="analysis">
          {analysis.parts.length > 0 ? (
            <>
              <div className="tabs" role="tablist">
                <button className={tab === -1 ? 'on' : ''} onClick={() => setTab(-1)}>Resumen por apartado</button>
                {analysis.parts.map((p, i) => (
                  <button key={i} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>{p.part.label}</button>
                ))}
                <button className={tab === -2 ? 'on' : ''} onClick={() => setTab(-2)}>Enunciado completo</button>
              </div>
              {tab === -1 && (
                <div className="parts">
                  <Notices r={analysis.global} />
                  {analysis.parts.map((p, i) => (
                    <section key={i} className="part">
                      <h3>
                        <button className="linklike" onClick={() => setTab(i)}>{p.part.label}</button>
                      </h3>
                      <blockquote>{p.part.text.slice(0, 260)}{p.part.text.length > 260 ? '…' : ''}</blockquote>
                      {p.result.models.length > 0 && (
                        <p className="small">
                          Modelo: <code>{p.result.models[0].formula}</code> → {p.result.models[0].familyLabel}.{' '}
                          <button className="linklike" onClick={() => setTab(i)}>Ver código adaptado</button>
                        </p>
                      )}
                      {p.result.goals.length > 0 && (
                        <div className="chips">
                          <span className="muted">Pide:</span>
                          {p.result.goals.map((g) => <span key={g} className="chip goal">{engine.goalLabel.get(g) ?? g}</span>)}
                        </div>
                      )}
                      {p.result.features.length > 0 && (
                        <div className="chips">{p.result.features.map((f) => <span key={f} className="chip">{f}</span>)}</div>
                      )}
                      <ol className="mini">
                        {p.result.hits.filter((h) => h.kind === 'method').slice(0, 3).map((h) => (
                          <li key={h.id}><a href={`#/metodo/${h.id}`}>{methodById.get(h.id)!.title}</a><span className="muted"> — {methodById.get(h.id)!.summary.slice(0, 110)}…</span></li>
                        ))}
                      </ol>
                      {(() => {
                        const rec = p.result.hits.find((h) => h.kind === 'recipe' && h.aligned);
                        if (!rec || rec.missing.length) {
                          const comp = complementsOf(p.result);
                          const ids = [...new Set(p.result.goals.map((g) => comp.get(g)).filter((x): x is string => !!x))];
                          if (p.result.goals.length >= 2 && ids.length >= 2)
                            return <p className="small">Por pasos (ninguna receta lo hace todo): {ids.map((id, i) => <span key={id}>{i > 0 && ' → '}<a href={`#/metodo/${id}`}>{methodById.get(id)?.title ?? id}</a></span>)}</p>;
                        }
                        if (!rec) return <p className="small muted">Receta: ninguna específica para este apartado (usa la ficha).</p>;
                        return (
                          <p className="small">
                            Receta: <a href={`#/receta/${rec.id}`}>{recipeById.get(rec.id)?.title ?? rec.id}</a>
                            {rec.missing.length ? (
                              <span className="warn-text"> — no resuelve: {rec.missing.map((g) => engine.goalLabel.get(g) ?? g).join(', ')}</span>
                            ) : (
                              <span className="muted"> — cubre todo el apartado</span>
                            )}
                          </p>
                        );
                      })()}
                    </section>
                  ))}
                </div>
              )}
              {tab >= 0 && analysis.parts[tab] && (
                <>
                  <blockquote>{analysis.parts[tab].part.text}</blockquote>
                  <Notices r={analysis.parts[tab].result} />
                  <Results r={analysis.parts[tab].result} nMethods={4} nRecipes={1} />
                </>
              )}
              {tab === -2 && (
                <>
                  <Notices r={analysis.global} />
                  <Results r={analysis.global} />
                </>
              )}
            </>
          ) : (
            <>
              <Notices r={analysis.global} />
              <Results r={analysis.global} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
