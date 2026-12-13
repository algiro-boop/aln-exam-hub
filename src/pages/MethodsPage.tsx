import { useMemo, useState } from 'react';
import { Star } from '../components/Star';
import { content, TEMAS } from '../data';
import { normalize } from '../search/text';

export function MethodsPage() {
  const [filter, setFilter] = useState('');
  const f = normalize(filter.trim());
  const list = useMemo(
    () =>
      content.methods.filter(
        (m) => !f || normalize([m.title, m.summary, m.aliases.join(' '), m.functions.join(' '), m.bloque].join(' ')).includes(f),
      ),
    [f],
  );
  return (
    <div>
      <h1>Métodos por tema</h1>
      <input className="filter" placeholder="Filtrar por nombre, alias o función…" value={filter} onChange={(e) => setFilter(e.target.value)} />
      {Object.entries(TEMAS).map(([t, info]) => {
        const ms = list.filter((m) => m.tema === Number(t));
        if (!ms.length) return null;
        return (
          <section key={t} id={'tema-' + t}>
            <h2>Tema {t} · {info.nombre}</h2>
            {info.bloques.map((b) => {
              const mb = ms.filter((m) => m.bloque === b).sort((a, c) => a.priority - c.priority || a.title.localeCompare(c.title));
              if (!mb.length) return null;
              return (
                <div key={b} className="bloque">
                  <h3>{b}</h3>
                  <ul className="index-list">
                    {mb.map((m) => (
                      <li key={m.id}>
                        <Star id={m.id} />
                        <a href={`#/metodo/${m.id}`}>{m.title}</a>
                        {m.priority === 1 && <span className="dot" title="frecuente en examen">●</span>}
                        {m.extra && <span className="pill warn">extra</span>}
                        <div className="small muted">{m.summary}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
