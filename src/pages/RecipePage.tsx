import { useEffect } from 'react';
import { CodeBlock, CopyButton } from '../components/CodeBlock';
import { Star } from '../components/Star';
import { docTitle, recipeById } from '../data';
import { recordVisit } from '../storage';

export function RecipePage({ id }: { id: string }) {
  const r = recipeById.get(id);
  useEffect(() => {
    if (r) recordVisit(r.id);
  }, [r]);
  if (!r) return <div className="notice">No existe la receta «{id}». <a href="#/recetas">Ver recetas</a></div>;
  return (
    <article className="method recipe-page">
      <div className="crumbs"><a href="#/recetas">Resolver por pasos</a> › Tema {r.temas.join(', ')}</div>
      <header className="method-head">
        <h1>{r.title}</h1>
        <Star id={r.id} />
      </header>
      <p className="lead">{r.summary}</p>
      <div className="notice"><strong>Úsala si:</strong> {r.chooseIf}</div>
      <p className="pipeline">{r.pipeline}</p>
      {r.intro && <div className="prose" dangerouslySetInnerHTML={{ __html: r.intro }} />}
      <div className="row">
        <CopyButton text={r.fullCode} label="Copiar plantilla completa" />
        <span className="small muted">La plantilla completa se ha ejecutado y su salida coincide con la mostrada al final.</span>
      </div>
      {r.steps.map((s, i) => (
        <section key={i} className="sec step">
          <h2>
            <span className="rank">{i + 1}</span> {s.title}
            {s.method && <a className="step-link" href={`#/metodo/${s.method}`}>ficha: {docTitle(s.method)} →</a>}
          </h2>
          {s.html && <div className="prose" dangerouslySetInnerHTML={{ __html: s.html }} />}
          <CodeBlock code={s.code} html={s.codeHtml} title={`Paso ${i + 1}`} />
        </section>
      ))}
      <section className="sec">
        <h2>Plantilla completa</h2>
        <CodeBlock code={r.fullCode} html={r.fullCodeHtml} title="Todos los pasos" />
        {r.expected && <CodeBlock code={r.expected} html="" lang="text" title={r.expectedApprox ? 'Salida de referencia (las últimas cifras cambian según el ordenador)' : 'Salida verificada'} />}
      </section>
      {r.notes && (
        <section className="sec">
          <h2>Notas</h2>
          <div className="prose" dangerouslySetInnerHTML={{ __html: r.notes }} />
        </section>
      )}
      {r.exams.length > 0 && (
        <section className="sec">
          <h2>En exámenes</h2>
          <ul>{r.exams.map((e) => <li key={e}>{e}</li>)}</ul>
        </section>
      )}
    </article>
  );
}
