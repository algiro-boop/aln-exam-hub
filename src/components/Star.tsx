import { useFavorites } from '../storage';

export function Star({ id }: { id: string }) {
  const { isFav, toggle } = useFavorites();
  const on = isFav(id);
  return (
    <button className={'star' + (on ? ' on' : '')} onClick={(e) => (e.preventDefault(), toggle(id))} title={on ? 'Quitar de favoritos' : 'Añadir a favoritos'} aria-pressed={on}>
      {on ? '★' : '☆'}
    </button>
  );
}
