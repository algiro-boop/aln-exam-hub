import { useEffect } from 'react';
import { CodeBlock, CopyButton } from '../components/CodeBlock';
import { Star } from '../components/Star';
import { content, docHref, docTitle, methodById } from '../data';
import { recordVisit } from '../storage';
import type { Segment } from '../types';

function Segments({ segs }: { segs: Segment[] }) {
  return (
    <>
      {segs.map((s, i) =>
        s.type === 'html' ? (
          <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: s.html }} />
        ) : (
          <CodeBlock key={i} code={s.code} html={s.html} tag={s.tag} lang={s.lang} />
        ),
      )}
    </>
  );
}

function LinkList({ title, ids }: { title: string; ids: string[] }) {
  if (!ids.length) return null;
  return (
    <div>
      <h4>{title}</h4>
      <ul>{ids.map((id) => <li key={id}><a href={docHref(id)}>{docTitle(id)}</a></li>)}</ul>
    </div>
  );
}

export function MethodPage({ id }: { id: string }) {
  const m = methodById.get(id);
  useEffect(() => {
    if (m) recordVisit(m.id);
  }, [m]);
  if (!m) return <div className="notice">No existe la ficha «{id}». <a href="#/metodos">Ver índice</a></div>;

  const recipes = content.recipes.filter((r) => r.steps.some((s) => s.method === m.id));
  const codeAll = m.sections
    .filter((s) => s.key === 'minimo' || s.key === 'manual')
    .flatMap((s) => s.segments)
    .filter((s) => s.type === 'code')
    .map((s) => (s.type === 'code' ? s.code : ''))
    .join('\n\n');

  return (
    <article className="method">
      <div className="crumbs">
        <a href="#/metodos">Métodos</a> › Tema {m.tema} › {m.bloque}
      </div>
      <header className="method-head">
        <h1>{m.title}</h1>
        <Star id={m.id} />
      </header>
      <div className="meta">
        Tema {m.tema} · {m.bloque}
        {m.priority === 1 && <span className="pill">frecuente en examen</span>}
        {m.extra && <span className="pill warn">extra: {m.extra}</span>}
      </div>
      <p className="lead">{m.summary}</p>
      <div className="notice">
        <strong>Elige esta ficha si:</strong> {m.chooseIf}
      </div>
      {recipes.length > 0 && (
        <div className="notice recipes-here">
          <strong>Si el apartado pide más de un paso</strong>, estas recetas usan esta ficha y traen la plantilla completa:
          <ul>
            {recipes.map((r) => (
              <li key={r.id}>
                <a href={`#/receta/${r.id}`}>{r.title}</a> <span className="muted small">— {r.pipeline}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid3">
        {m.needs.length > 0 && <div><h4>Datos que necesita</h4><ul>{m.needs.map((x) => <li key={x}>{x}</li>)}</ul></div>}
        {m.conditions.length > 0 && <div><h4>Condiciones</h4><ul>{m.conditions.map((x) => <li key={x}>{x}</li>)}</ul></div>}
        {m.solves.length > 0 && <div><h4>Qué resuelve</h4><ul>{m.solves.map((x) => <li key={x}>{x}</li>)}</ul></div>}
      </div>

      <nav className="toc">
        {m.sections.map((s) => (
          <a key={s.key} href={`#/metodo/${m.id}#sec-${s.key}`} onClick={(e) => { e.preventDefault(); document.getElementById('sec-' + s.key)?.scrollIntoView({ behavior: 'auto', block: 'start' }); }}>
            {s.title}
          </a>
        ))}
        <CopyButton text={codeAll} label="Copiar código mínimo + manual" />
      </nav>

      {m.placeholders.length > 0 && (
        <div className="notice small">
          <strong>Variables a sustituir</strong> (líneas marcadas con <code># &lt;-</code>):
          <ul className="ph-list">{m.placeholders.map((p) => <li key={p}><code>{p.trim()}</code></li>)}</ul>
        </div>
      )}

      {m.sections.map((s) => (
        <section key={s.key} id={'sec-' + s.key} className={'sec sec-' + s.key}>
          <h2>{s.title}</h2>
          <Segments segs={s.segments} />
        </section>
      ))}

      <section className="sec">
        <h2>Relacionado</h2>
        <div className="grid3">
          <LinkList title="Más sencillo" ids={m.simpler} />
          <LinkList title="Alternativas" ids={m.alternatives} />
          <LinkList title="Relacionado" ids={[...m.related, ...recipes.map((r) => r.id)]} />
        </div>
        {m.functions.length > 0 && (
          <p className="small">
            Funciones de Python: {m.functions.map((f, i) => <span key={f}>{i > 0 && ', '}<a href={`#/funciones?f=${encodeURIComponent(f)}`}><code>{f}</code></a></span>)}
          </p>
        )}
      </section>

      <section className="sec">
        <h2>En exámenes y apuntes</h2>
        {m.exams.length > 0 && <ul>{m.exams.map((e) => <li key={e}>{e}</li>)}</ul>}
        <p className="small muted">Fuente en los apuntes: {m.source}. Las referencias a exámenes indican dónde aparece el patrón; no se reproduce ningún enunciado.</p>
      </section>
    </article>
  );
}
