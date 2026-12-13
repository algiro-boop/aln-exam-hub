import { Star } from '../components/Star';
import { content } from '../data';

export function RecipesPage() {
  return (
    <div>
      <h1>Resolver por pasos</h1>
      <p className="lead">
        Recetas que encadenan técnicas (datos → ajustar → derivar → raíz → integrar…). Cada paso enlaza a su ficha y tiene código
        reutilizable; puedes copiar un paso o la plantilla completa. Todas las plantillas se han ejecutado con datos propios.
      </p>
      <ul className="index-list">
        {[...content.recipes].sort((a, b) => a.temas[0] - b.temas[0] || a.title.localeCompare(b.title)).map((r) => (
          <li key={r.id}>
            <Star id={r.id} />
            <a href={`#/receta/${r.id}`}>{r.title}</a> <span className="small muted">· Tema {r.temas.join(', ')}</span>
            <div className="small muted">{r.pipeline}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
