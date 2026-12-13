// Persistencia local (solo en este navegador): favoritos, visitas, historial opcional y tema.
import { useCallback, useEffect, useState } from 'react';

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}

const listeners = new Map<string, Set<() => void>>();

export function useStored<T>(key: string, fallback: T): [T, (v: T | ((p: T) => T)) => void] {
  const [val, setVal] = useState<T>(() => read(key, fallback));
  useEffect(() => {
    const set = listeners.get(key) ?? new Set();
    const fn = () => setVal(read(key, fallback));
    set.add(fn);
    listeners.set(key, set);
    return () => void set.delete(fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const update = useCallback(
    (v: T | ((p: T) => T)) => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(read(key, fallback)) : v;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* almacenamiento lleno o bloqueado: se ignora */
      }
      listeners.get(key)?.forEach((f) => f());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [val, update];
}

export const K = {
  favs: 'aln.favs',
  visits: 'aln.visits',
  hist: 'aln.hist',
  histOn: 'aln.histOn',
  theme: 'aln.theme',
};

export function useFavorites() {
  const [favs, setFavs] = useStored<string[]>(K.favs, []);
  const toggle = (id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [id, ...f]));
  return { favs, toggle, isFav: (id: string) => favs.includes(id) };
}

export function recordVisit(id: string) {
  const v = read<Record<string, number>>(K.visits, {});
  v[id] = (v[id] ?? 0) + 1;
  try {
    localStorage.setItem(K.visits, JSON.stringify(v));
  } catch {
    /* ignorar */
  }
  listeners.get(K.visits)?.forEach((f) => f());
}

export function recordHistory(text: string) {
  if (!read(K.histOn, true)) return;
  const t = text.trim();
  if (!t) return;
  const h = read<{ text: string; at: string }[]>(K.hist, []).filter((x) => x.text !== t);
  h.unshift({ text: t.slice(0, 4000), at: new Date().toISOString() });
  try {
    localStorage.setItem(K.hist, JSON.stringify(h.slice(0, 30)));
  } catch {
    /* ignorar */
  }
  listeners.get(K.hist)?.forEach((f) => f());
}
