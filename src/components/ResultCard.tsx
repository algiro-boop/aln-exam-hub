import { useState } from 'react';
import { docHref, docTitle, engine, methodById, recipeById } from '../data';
import type { Hit } from '../search/engine';
import { CodeBlock } from './CodeBlock';
import { Star } from './Star';

function Links({ ids }: { ids: string[] }) {
  return (
    <>
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && ', '}
          <a href={docHref(id)}>{docTitle(id)}</a>
        </span>
      ))}
    </>
  );
}

/** Tarjeta de recomendación: por qué, qué necesita, código mínimo y alternativas. */
const goalText = (g: string) => engine.goalLabel.get(g) ?? g;

/** Qué parte del apartado resuelve una receta y con qué ficha completar el resto. */
function Coverage({ hit, complements }: { hit: Hit; complements: Map<string, string> }) {
  if (!hit.covers.length && !hit.missing.length) return null;
  return (
    <div className={'coverage' + (hit.missing.length ? ' partial' : ' full')}>
      {hit.missing.length === 0 ? (
        <span>✓ Resuelve todo lo que pide el apartado: {hit.covers.map(goalText).join(' · ')}</span>
      ) : (
        <>
          <span>
            Resuelve: {hit.covers.length ? hit.covers.map(goalText).join(' · ') : '—'}
          </span>
          <br />
          <strong>No resuelve: </strong>
          {hit.missing.map((g, i) => {
            const c = complements.get(g);
            return (
              <span key={g}>
                {i > 0 && ' · '}
                {goalText(g)}
                {c && (
                  <>
                    {' '}(complétala con <a href={docHref(c)}>{docTitle(c)}</a>)
                  </>
                )}
              </span>
            );
          })}
        </>
      )}
    </div>
  );
}

export function ResultCard({ hit, top, rank, open = false, complements = new Map(), manual = false }: { hit: Hit; top: number; rank: number; open?: boolean; complements?: Map<string, string>; manual?: boolean }) {
  const [showCode, setShowCode] = useState(open);
  const pct = Math.max(6, Math.round((100 * hit.score) / (top || 1)));

  if (hit.kind === 'recipe') {
    const r = recipeById.get(hit.id)!;
    return (
      <article className="card result recipe">
        <header>
          <span className="rank">{rank}</span>
          <div className="grow">
            <a className="title" href={docHref(r.id)}>
              {r.title}
            </a>
            <div className="meta">
              Receta paso a paso · Tema {r.temas.join(', ')}
            </div>
          </div>
          <Star id={r.id} />
        </header>
        <div className="bar"><span style={{ width: pct + '%' }} /></div>
        <p>{r.summary}</p>
        <p className="pipeline">{r.pipeline}</p>
        <Coverage hit={hit} complements={complements} />
        {hit.reasons.length > 0 && (
          <ul className="why">{hit.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
        )}
        <div className="actions">
          <button className="btn" onClick={() => setShowCode((s) => !s)}>{showCode ? 'Ocultar plantilla' : 'Ver plantilla completa'}</button>
          <a className="btn" href={docHref(r.id)}>Abrir receta (pasos y notas) →</a>
        </div>
        {showCode && (
          <>
            <CodeBlock code={r.fullCode} html={r.fullCodeHtml} title="Plantilla completa (todos los pasos) · cambia las líneas marcadas # <-" />
            {r.expected && <CodeBlock code={r.expected} html="" lang="text" title="Salida con los datos de ejemplo (compruébala antes de cambiar los datos)" />}
          </>
        )}
      </article>
    );
  }

  const m = methodById.get(hit.id)!;
  return (
    <article className="card result">
      <header>
        <span className="rank">{rank}</span>
        <div className="grow">
          <a className="title" href={docHref(m.id)}>
            {m.title}
          </a>
          <div className="meta">
            Tema {m.tema} · {m.bloque}
            {m.priority === 1 && <span className="pill">frecuente en examen</span>}
            {m.extra && <span className="pill warn">extra</span>}
          </div>
        </div>
        <Star id={m.id} />
      </header>
      <div className="bar" title={`léxico ${hit.lexical.toFixed(1)} · reglas ${hit.rules >= 0 ? '+' : ''}${hit.rules.toFixed(1)}`}>
        <span style={{ width: pct + '%' }} />
      </div>
      <p>{m.summary}</p>

      <div className="why-box">
        <strong>Por qué puede encajar</strong>
        <ul className="why">
          {hit.reasons.map((x) => <li key={x}>{x}</li>)}
          <li className="muted">Elige esta ficha si: {m.chooseIf}</li>
          {hit.matched.length > 0 && <li className="muted">Coincide con: {hit.matched.join(', ')}</li>}
        </ul>
        {hit.warnings.length > 0 && (
          <ul className="why warn">{hit.warnings.map((x) => <li key={x}>Ojo: {x}</li>)}</ul>
        )}
      </div>

      <div className="grid3">
        {m.needs.length > 0 && (
          <div><h4>Necesita</h4><ul>{m.needs.map((x) => <li key={x}>{x}</li>)}</ul></div>
        )}
        {m.conditions.length > 0 && (
          <div><h4>Condiciones</h4><ul>{m.conditions.map((x) => <li key={x}>{x}</li>)}</ul></div>
        )}
        {m.solves.length > 0 && (
          <div><h4>Resuelve</h4><ul>{m.solves.map((x) => <li key={x}>{x}</li>)}</ul></div>
        )}
      </div>

      {(m.simpler.length > 0 || m.alternatives.length > 0) && (
        <p className="small">
          {m.simpler.length > 0 && <>Más sencillo: <Links ids={m.simpler} />. </>}
          {m.alternatives.length > 0 && <>Alternativas: <Links ids={m.alternatives} />.</>}
        </p>
      )}
      {m.pitfalls.length > 0 && <p className="small warn-text">Error frecuente: {m.pitfalls[0]}</p>}

      <div className="actions">
        <button className="btn" onClick={() => setShowCode((s) => !s)}>{showCode ? 'Ocultar código' : manual ? 'Ver implementación manual' : 'Ver código mínimo'}</button>
        <a className="btn" href={docHref(m.id)}>Abrir ficha completa →</a>
      </div>
      {showCode && (
        <>
          {(() => {
            // si el enunciado exige implementar el método, primero la implementación manual
            const segs = m.sections.flatMap((s) => s.segments);
            const pick = (t: string) => segs.find((s) => s.type === 'code' && s.tag.startsWith(t));
            const seg = (manual && pick('manual')) || pick('minimo');
            const out = seg ? segs[segs.indexOf(seg) + 1] : undefined;
            return seg && seg.type === 'code' ? (
              <>
                <CodeBlock code={seg.code} html={seg.html} tag={seg.tag.split(/\s+/)[0]} />
                {out && out.type === 'code' && out.lang === 'text' && <CodeBlock code={out.code} html={out.html} lang="text" tag={out.tag} title="Comprobación: salida con los datos de ejemplo" />}
              </>
            ) : null;
          })()}
          {m.placeholders.length > 0 && (
            <div className="small">
              <strong>Variables a sustituir</strong>
              <ul className="ph-list">{m.placeholders.map((p) => <li key={p}><code>{p.trim()}</code></li>)}</ul>
            </div>
          )}
        </>
      )}
    </article>
  );
}
