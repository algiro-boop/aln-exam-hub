import { docHref, docTitle, methodById, recipeById } from '../data';
import { go } from '../router';
import { K, useFavorites, useStored } from '../storage';

export function FavoritesPage() {
  const { favs, toggle } = useFavorites();
  const [visits, setVisits] = useStored<Record<string, number>>(K.visits, {});
  const [hist, setHist] = useStored<{ text: string; at: string }[]>(K.hist, []);
  const [histOn, setHistOn] = useStored<boolean>(K.histOn, true);
  const frequent = Object.entries(visits)
    .filter(([id]) => methodById.has(id) || recipeById.has(id))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  return (
    <div>
      <h1>Favoritos y frecuentes</h1>
      <p className="small muted">Todo se guarda solo en este navegador (localStorage). Nada sale de tu equipo.</p>
      <section>
        <h2>Favoritos</h2>
        {favs.length === 0 ? (
          <p className="muted">Marca fichas o recetas con ☆ para tenerlas aquí.</p>
        ) : (
          <ul className="index-list">
            {favs.map((id) => (
              <li key={id}>
                <button className="star on" onClick={() => toggle(id)} title="Quitar">★</button>
                <a href={docHref(id)}>{docTitle(id)}</a>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>Más consultados</h2>
        {frequent.length === 0 ? <p className="muted">Aún no hay visitas registradas.</p> : (
          <ol>{frequent.map(([id, n]) => <li key={id}><a href={docHref(id)}>{docTitle(id)}</a> <span className="small muted">({n})</span></li>)}</ol>
        )}
        {frequent.length > 0 && <button className="btn" onClick={() => setVisits({})}>Borrar contador</button>}
      </section>
      <section>
        <h2>Historial de enunciados</h2>
        <label className="row small">
          <input type="checkbox" checked={histOn} onChange={(e) => setHistOn(e.target.checked)} /> Guardar historial (al salir del cuadro de texto o con Ctrl+Enter)
        </label>
        {hist.length === 0 ? <p className="muted">Vacío.</p> : (
          <>
            <ul className="hist">
              {hist.map((h) => (
                <li key={h.at}>
                  <button className="linklike" onClick={() => { sessionStorage.setItem('aln.draft', h.text); go('/'); }}>
                    {h.text.slice(0, 160)}{h.text.length > 160 ? '…' : ''}
                  </button>
                  <span className="small muted"> · {new Date(h.at).toLocaleString('es-ES')}</span>
                </li>
              ))}
            </ul>
            <button className="btn" onClick={() => setHist([])}>Borrar historial</button>
          </>
        )}
      </section>
    </div>
  );
}
