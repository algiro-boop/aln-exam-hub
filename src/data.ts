// Datos precompilados (contenido e índice) y motor de búsqueda: todo local.
import contentJson from './generated/content.json';
import indexJson from './generated/index.json';
import { SearchEngine } from './search/engine';
import type { Content, MethodDoc, RecipeDoc, SearchIndex } from './types';

export const content = contentJson as unknown as Content;
export const engine = new SearchEngine(indexJson as unknown as SearchIndex);

export const methodById = new Map<string, MethodDoc>(content.methods.map((m) => [m.id, m]));
export const recipeById = new Map<string, RecipeDoc>(content.recipes.map((r) => [r.id, r]));

export const TEMAS: Record<number, { nombre: string; bloques: string[] }> = {
  1: { nombre: 'Pensamiento algorítmico', bloques: ['Algoritmos'] },
  2: { nombre: 'Errores, representación y estabilidad', bloques: ['Errores', 'Representación', 'Estabilidad'] },
  3: { nombre: 'Interpolación, ajuste, derivación e integración', bloques: ['Interpolación', 'Ajuste', 'Derivación', 'Integración'] },
  5: { nombre: 'Raíces y optimización', bloques: ['Raíces', 'Optimización'] },
};

export function docTitle(id: string): string {
  return methodById.get(id)?.title ?? recipeById.get(id)?.title ?? id;
}

export function docHref(id: string): string {
  return recipeById.has(id) ? `#/receta/${id}` : `#/metodo/${id}`;
}
