import { useEffect, useMemo, useRef, useState } from 'react';
import { docHref, engine, methodById, recipeById } from './data';
import { AboutPage } from './pages/AboutPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { FunctionsPage } from './pages/FunctionsPage';
import { HelpPage } from './pages/HelpPage';
import { MethodPage } from './pages/MethodPage';
import { MethodsPage } from './pages/MethodsPage';
import { RecipePage } from './pages/RecipePage';
import { RecipesPage } from './pages/RecipesPage';
import { go, useRoute } from './router';
import { K, useFavorites, useStored } from './storage';

const NAV = [
  ['', 'Ayúdame'],
  ['metodos', 'Métodos'],
  ['recetas', 'Resolver por pasos'],
  ['funciones', 'Funciones Python'],
  ['favoritos', 'Favoritos'],
  ['acerca', 'Cómo funciona'],
] as const;

/** Barra de búsqueda global con resultados instantáneos (fichas, recetas y funciones). */
function GlobalSearch() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => (q.trim() ? engine.search(q, { prefix: true }).hits.slice(0, 8) : []), [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        ref.current?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => setSel(0), [q]);

  const choose = (id: string) => {
    go(docHref(id));
    setOpen(false);
    setQ('');
    ref.current?.blur();
  };

  return (
    <div className="gsearch">
      <input
        ref={ref}
        value={q}
        placeholder="Buscar método, función o concepto…  ( / )"
        onChange={(e) => (setQ(e.target.value), setOpen(true))}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') (e.preventDefault(), setSel((s) => Math.min(s + 1, hits.length)));
          if (e.key === 'ArrowUp') (e.preventDefault(), setSel((s) => Math.max(s - 1, 0)));
          if (e.key === 'Escape') (setOpen(false), ref.current?.blur());
          if (e.key === 'Enter') {
            if (sel < hits.length && hits[sel]) choose(hits[sel].id);
            else (go('/?q=' + encodeURIComponent(q)), setOpen(false));
          }
        }}
        aria-label="Buscar"
      />
      {open && q.trim() && (
        <ul className="gsearch-list">
          {hits.map((h, i) => {
            const d = methodById.get(h.id) ?? recipeById.get(h.id)!;
            return (
              <li key={h.id} className={i === sel ? 'sel' : ''} onMouseDown={() => choose(h.id)} onMouseEnter={() => setSel(i)}>
                <span className="kind">{h.kind === 'recipe' ? 'Receta' : 'Tema ' + (d as { tema: number }).tema}</span>
                <span className="t">{d.title}</span>
                <span className="s">{d.summary}</span>
              </li>
            );
          })}
          <li className={sel === hits.length ? 'sel more' : 'more'} onMouseDown={() => (go('/?q=' + encodeURIComponent(q)), setOpen(false))}>
            Analizar «{q.slice(0, 40)}» con recomendaciones →
          </li>
        </ul>
      )}
    </div>
  );
}

function ThemeToggle() {
  const sys = typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const [theme, setTheme] = useStored<string>(K.theme, sys);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <button className="btn icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Cambiar tema claro/oscuro">
      {theme === 'dark' ? '☀' : '☾'}
    </button>
  );
}

export function App() {
  const route = useRoute();
  const { favs } = useFavorites();
  let page;
  switch (route.page) {
    case 'metodos':
      page = <MethodsPage />;
      break;
    case 'metodo':
      page = <MethodPage id={route.param} />;
      break;
    case 'recetas':
      page = <RecipesPage />;
      break;
    case 'receta':
      page = <RecipePage id={route.param} />;
      break;
    case 'funciones':
      page = <FunctionsPage route={route} />;
      break;
    case 'favoritos':
      page = <FavoritesPage />;
      break;
    case 'acerca':
      page = <AboutPage />;
      break;
    default:
      page = <HelpPage route={route} />;
  }
  const active = route.page === 'metodo' ? 'metodos' : route.page === 'receta' ? 'recetas' : route.page;
  return (
    <>
      <header className="top">
        <a className="brand" href="#/">ALN <span>Exam Hub</span></a>
        <GlobalSearch />
        <ThemeToggle />
      </header>
      <div className="layout">
        <nav className="side">
          {NAV.map(([p, label]) => (
            <a key={p} href={'#/' + p} className={active === p ? 'on' : ''}>
              {label}
              {p === 'favoritos' && favs.length > 0 && <span className="count">{favs.length}</span>}
            </a>
          ))}
          <div className="side-sec">Temas</div>
          <a href="#/metodos" onClick={(e) => (e.preventDefault(), go('/metodos'), setTimeout(() => document.getElementById('tema-1')?.scrollIntoView(), 30))}>T1 · Algoritmos</a>
          <a href="#/metodos" onClick={(e) => (e.preventDefault(), go('/metodos'), setTimeout(() => document.getElementById('tema-2')?.scrollIntoView(), 30))}>T2 · Errores</a>
          <a href="#/metodos" onClick={(e) => (e.preventDefault(), go('/metodos'), setTimeout(() => document.getElementById('tema-3')?.scrollIntoView(), 30))}>T3 · Interp., ajuste, der., int.</a>
          <a href="#/metodos" onClick={(e) => (e.preventDefault(), go('/metodos'), setTimeout(() => document.getElementById('tema-5')?.scrollIntoView(), 30))}>T5 · Raíces y optim.</a>
          {favs.length > 0 && (
            <>
              <div className="side-sec">Favoritos</div>
              {favs.slice(0, 8).map((id) => (
                <a key={id} href={docHref(id)} className="fav">{methodById.get(id)?.title ?? recipeById.get(id)?.title ?? id}</a>
              ))}
            </>
          )}
          <div className="side-foot">Sin IA · funciona sin conexión</div>
        </nav>
        <main>{page}</main>
      </div>
    </>
  );
}
