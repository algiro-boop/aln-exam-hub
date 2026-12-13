import { useEffect, useMemo, useState } from 'react';
import { content, docHref, docTitle } from '../data';
import type { Route } from '../router';
import { normalize } from '../search/text';

const MODULOS: Record<string, string> = {
  numpy: 'NumPy',
  scipy: 'SciPy',
  python: 'Biblioteca estándar de Python',
  apuntes: 'Funciones escritas en clase (apuntes)',
};

export function FunctionsPage({ route }: { route: Route }) {
  const [filter, setFilter] = useState(route.query.get('f') ?? '');
  const qf = route.query.get('f');
  useEffect(() => {
    if (qf !== null) setFilter(qf);
  }, [qf]);
  const f = normalize(filter.trim());
  const list = useMemo(
    () => content.functions.filter((x) => !f || normalize([x.name, x.description, x.signature, x.methods.join(' ')].join(' ')).includes(f)),
    [f],
  );
  // funciones citadas en fichas pero sin entrada propia (para que el filtro también las encuentre)
  const mentioned = useMemo(() => {
    const known = new Set(content.functions.map((x) => x.name));
    const out = new Map<string, string[]>();
    for (const m of content.methods) for (const fn of m.functions) if (!known.has(fn)) out.set(fn, [...(out.get(fn) ?? []), m.id]);
    return [...out.entries()].filter(([name]) => !f || normalize(name).includes(f)).sort();
  }, [f]);

  return (
    <div>
      <h1>Funciones de Python</h1>
      <input className="filter" placeholder="Filtrar (polyfit, brentq, spline, raíz…)" value={filter} onChange={(e) => setFilter(e.target.value)} />
      {Object.entries(MODULOS).map(([mod, name]) => {
        const fs = list.filter((x) => x.module === mod);
        if (!fs.length) return null;
        return (
          <section key={mod}>
            <h2>{name}</h2>
            <table className="ftable">
              <thead><tr><th>Función</th><th>Uso</th><th>Fichas</th></tr></thead>
              <tbody>
                {fs.map((x) => (
                  <tr key={x.name}>
                    <td><code>{x.signature}</code></td>
                    <td>{x.description}{x.notes && <div className="small muted">{x.notes}</div>}</td>
                    <td>{x.methods.map((id, i) => <span key={id}>{i > 0 && ', '}<a href={docHref(id)}>{docTitle(id)}</a></span>)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
      {mentioned.length > 0 && (
        <section>
          <h2>Otras funciones citadas en las fichas</h2>
          <ul className="small">
            {mentioned.map(([name, ids]) => (
              <li key={name}><code>{name}</code> — {ids.map((id, i) => <span key={id}>{i > 0 && ', '}<a href={docHref(id)}>{docTitle(id)}</a></span>)}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
