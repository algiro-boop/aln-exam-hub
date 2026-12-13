import { useEffect, useState } from 'react';

export interface Route {
  page: string; // '' | 'metodos' | 'metodo' | 'recetas' | 'receta' | 'funciones' | 'favoritos' | 'acerca'
  param: string;
  query: URLSearchParams;
}

function parse(): Route {
  const h = decodeURI(location.hash.replace(/^#\/?/, ''));
  const [pathPart, qs = ''] = h.split('?');
  const [page = '', param = ''] = pathPart.split('/');
  return { page, param, query: new URLSearchParams(qs) };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => {
      setRoute(parse());
      if (!location.hash.includes('#sec-')) window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export function go(to: string) {
  location.hash = to.startsWith('#') ? to : '#' + to;
}
