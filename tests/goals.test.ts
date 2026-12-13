// Objetivos matemáticos, recetas alineadas con las fichas, umbrales, parte positiva y
// extremos de un ajuste. Los textos son redacciones propias (ninguna es un enunciado de examen)
// y usan magnitudes distintas a propósito: las reglas no dependen del contexto físico.
import { describe, expect, it } from 'vitest';
import content from '../src/generated/content.json';
import index from '../src/generated/index.json';
import { isMonotone, normalizeForRules, numericLists, SearchEngine } from '../src/search/engine';
import type { Content, SearchIndex } from '../src/types';

const IDX = index as unknown as SearchIndex;
const C = content as unknown as Content;
const engine = new SearchEngine(IDX);
const methods = (q: string) => engine.search(q).hits.filter((h) => h.kind === 'method').map((h) => h.id);
const recipes = (q: string) => engine.search(q).hits.filter((h) => h.kind === 'recipe');
const OPT = ['newton-optimizacion', 'seccion-aurea', 'secante-optimizacion', 'descenso-gradiente', 'optimo-datos-discretos', 'extremo-polinomio-ajustado', 'busqueda-parabolica'];

describe('max(·) como operación frente a «buscar un máximo»', () => {
  it('reescribe max(…, 0), \\max y np.maximum; conserva np.max y max_iter', () => {
    expect(normalizeForRules('E = ∫ max(f(x) - u, 0) dx')).toContain('maxop(');
    expect(normalizeForRules('\\max\\{T-55, 0\\}')).toContain('maxop');
    expect(normalizeForRules('np.maximum(y - u, 0)')).toContain('np.maxop(');
    expect(normalizeForRules('np.max(y)')).toContain('np.max(');
    expect(normalizeForRules('usa max_iter = 50')).toContain('max_iter');
  });

  const PARTE_POSITIVA = [
    'Calcula E = ∫ max(f(x) − u, 0) dx a partir de los datos tabulados.',
    'Integra np.maximum(y - u, 0) sobre los nodos de la tabla.',
    'Obtén la integral de la parte positiva de p(t) − 3 con los datos medidos.',
    'Calcula el exceso acumulado sobre el límite: el área por encima del umbral de la curva medida.',
    'Con los datos, calcula $\\int_0^{10} \\max(c(t)-2,\\,0)\\,dt$.',
  ];
  for (const q of PARTE_POSITIVA) {
    it(`parte positiva, no optimización: ${q}`, () => {
      const r = engine.search(q);
      expect(r.goals).toContain('integral-parte-positiva');
      expect(r.goals).not.toContain('extremo-funcion');
      const ms = methods(q);
      expect(ms[0]).toBe('integral-parte-positiva');
      expect(ms.slice(0, 3).filter((id) => OPT.includes(id))).toEqual([]);
      expect(recipes(q)[0].id).toBe('exceso-sobre-umbral');
    });
  }

  it('maximizar una función sí es optimización', () => {
    const q = 'Maximiza f(x) = x·e^(−x) en [0, 3] con el método de Newton.';
    expect(engine.search(q).goals).toContain('extremo-funcion');
    expect(OPT).toContain(methods(q)[0]);
  });
  it('extremo de un modelo derivable → optimización', () => {
    const q = 'Halla el mínimo de la función f(x) = x^4 − 3x resolviendo f\'(x) = 0 con Newton.';
    expect(engine.search(q).goals).toContain('extremo-funcion');
    expect(methods(q)[0]).toBe('newton-optimizacion');
  });
  it('máximo de unos datos discretos → óptimo de datos', () => {
    const q = '¿Cuándo es máxima la presión medida en la tabla y cuánto vale? Los datos se registran cada minuto.';
    const r = engine.search(q);
    expect(r.goals).toContain('extremo-datos');
    expect(r.goals).not.toContain('integral-parte-positiva');
    expect(r.hits.slice(0, 4).map((h) => h.id)).toContain('optimo-datos-discretos');
  });
  it('np.maximum elemento a elemento sin integral: no es ni optimización ni parte positiva integrada', () => {
    const r = engine.search('Aplica np.maximum(a, b) elemento a elemento a dos vectores.');
    expect(r.goals).not.toContain('extremo-funcion');
    expect(r.goals).not.toContain('integral-parte-positiva');
  });
});

describe('todos los cruces de un umbral', () => {
  const VARIANTES = [
    'Encuentra todos los instantes en los que la presión medida supera 3 bar.',
    '¿Cuántas veces y en qué instantes cruza la señal tabulada el valor 0.5?',
    'Determina todos los valores de x en los que los datos alcanzan y = 2.',
    'Localiza cada vez que el nivel registrado alcanza el umbral de 4 m.',
  ];
  for (const q of VARIANTES) {
    it(q, () => {
      const r = engine.search(q);
      expect(r.goals).toEqual(expect.arrayContaining(['cruce-umbral', 'todas-las-soluciones']));
      const ms = methods(q);
      expect(ms[0]).toBe('cruces-umbral');
      expect(ms.slice(0, 3)).not.toContain('interpolacion-inversa');
      const rec = recipes(q)[0];
      expect(rec.missing, rec.id).toEqual([]); // la primera receta resuelve todo el apartado
    });
  }

  it('datos no monótonos en el enunciado: avisa y aparta la interpolación inversa', () => {
    const q = 'Datos: x = [0, 1, 2, 3, 4, 5] y = [1, 3, 6, 4, 2, 5]. ¿En qué valores de x alcanza y el valor 3.5?';
    const r = engine.search(q);
    expect(r.features.some((f) => f.includes('no monótonos'))).toBe(true);
    const inv = r.hits.find((h) => h.id === 'interpolacion-inversa');
    expect(inv?.warnings.join(' ') ?? 'apartada').toMatch(/no es una función|apartada/);
    expect(methods(q).indexOf('interpolacion-inversa')).not.toBe(0);
  });
  it('datos monótonos: no hay aviso', () => {
    const q = 'Datos: x = [0, 1, 2, 3, 4] y = [1, 2, 4, 7, 11]. ¿En qué instante alcanza y el valor 5?';
    expect(engine.search(q).features.some((f) => f.includes('no monótonos'))).toBe(false);
  });
  it('listas numéricas y monotonía', () => {
    expect(numericLists('T = [30, 38, 49, 60] y h = [1, 2]')).toEqual([[30, 38, 49, 60]]);
    expect(isMonotone([1, 2, 2, 5])).toBe(true);
    expect(isMonotone([1, 3, 2, 5])).toBe(false);
  });
  it('«varía linealmente» fija la interpolación lineal frente al spline', () => {
    const q = 'Entre mediciones la magnitud varía linealmente. Estima su valor a los 2.5 s.';
    const ms = methods(q);
    expect(ms.indexOf('interpolacion-lineal')).toBeLessThan(Math.max(0, ms.indexOf('spline-cubico')) || 99);
    expect(ms[0]).toBe('interpolacion-lineal');
  });
});

describe('ajuste cuadrático en un intervalo + máximo', () => {
  const VARIANTES = [
    'Ajusta por mínimos cuadrados una parábola usando solo los datos con 3 ≤ t ≤ 7 y halla su máximo.',
    'Ajusta un polinomio de grado 2 a los datos del intervalo [2, 6] y calcula dónde alcanza su valor máximo.',
    'Obtén la parábola de mínimos cuadrados con los puntos entre x = 1 y x = 4 y su vértice.',
    'Con np.polyfit de grado 2 sobre los datos medidos, encuentra el mínimo del ajuste.',
  ];
  for (const q of VARIANTES) {
    it(q, () => {
      const r = engine.search(q);
      expect(r.goals).toEqual(expect.arrayContaining(['ajustar', 'extremo-funcion']));
      expect(recipes(q)[0].id).toBe('ajuste-parabola-maximo');
      expect(recipes(q)[0].missing).toEqual([]);
      const ms = methods(q);
      expect(ms.slice(0, 2)).toContain('extremo-polinomio-ajustado');
      expect(ms[0]).not.toBe('newton-optimizacion'); // lo más sencillo que basta: el vértice
      expect(ms.slice(0, 3)).not.toContain('optimo-datos-discretos');
    });
  }
});

describe('comparación de métodos', () => {
  it('cruces insertados frente a trapecio directo', () => {
    const q = 'Compara la integral del exceso max(y − u, 0) calculada insertando los cruces del umbral con el trapecio directo sobre los nodos y explica la diferencia.';
    const r = engine.search(q);
    expect(r.goals).toEqual(expect.arrayContaining(['integral-parte-positiva', 'comparar-metodos']));
    const rec = recipes(q)[0];
    expect(rec.id).toBe('exceso-sobre-umbral');
    expect(rec.missing).toEqual([]);
  });
});

describe('recetas alineadas con las fichas', () => {
  const ENUNCIADO = [
    'Ejercicio 1',
    'Se registra una magnitud q cada segundo:',
    's = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]',
    'q = [30, 38, 49, 60, 67, 70, 65, 57, 46, 38, 33]',
    'Entre registros consecutivos q varía linealmente. El valor límite es 55.',
    '(a) Encuentra todos los instantes en los que q alcanza el valor límite.',
    '(b) Calcula E = ∫ max(q(s) − 55, 0) ds en [0, 10].',
    '(c) Compara el resultado de (b) con el trapecio directo sobre max(q − 55, 0) en los nodos y explica la diferencia.',
    '(d) Ajusta por mínimos cuadrados una parábola usando solo los datos con 3 ≤ s ≤ 7 y halla su máximo.',
  ].join('\n');
  const parts = engine.analyze(ENUNCIADO).parts;
  const first = (i: number, kind: 'method' | 'recipe') => parts[i].result.hits.find((h) => h.kind === kind)!;

  it('cada apartado: ficha y receta del mismo objetivo, y la receta lo resuelve entero', () => {
    const esperado: [string, string][] = [
      ['cruces-umbral', 'raiz-datos-tabulados'],
      ['integral-parte-positiva', 'exceso-sobre-umbral'],
      ['integral-parte-positiva', 'exceso-sobre-umbral'],
      ['extremo-polinomio-ajustado', 'ajuste-parabola-maximo'],
    ];
    esperado.forEach(([m, r], i) => {
      expect(first(i, 'method').id, parts[i].part.label).toBe(m);
      expect(first(i, 'recipe').id, parts[i].part.label).toBe(r);
      expect(first(i, 'recipe').missing, parts[i].part.label).toEqual([]);
      expect(first(i, 'recipe').covers.some((g) => first(i, 'method').covers.includes(g))).toBe(true);
    });
  });

  it('si ninguna receta resuelve el objetivo de la primera ficha, ninguna se marca como alineada', () => {
    const r = engine.search('Calcula el épsilon de máquina de la coma flotante de doble precisión con un bucle.');
    expect(['coma-flotante', 'epsilon-maquina']).toContain(r.hits.find((h) => h.kind === 'method')?.id);
    expect(r.hits.filter((h) => h.kind === 'recipe' && h.aligned)).toEqual([]);
  });

  it('una receta parcial dice qué no resuelve', () => {
    const r = engine.search('Encuentra todos los instantes en los que la señal tabulada alcanza 0.5 y calcula la integral del exceso max(y − 0.5, 0).');
    const partial = r.hits.filter((h) => h.kind === 'recipe' && h.missing.length);
    expect(partial.length).toBeGreaterThan(0);
    for (const h of partial) for (const g of h.missing) expect(r.goals).toContain(g);
  });
});

describe('contenido: objetivos y resultados numéricos verificados', () => {
  it('toda ficha y receta declara objetivos válidos', () => {
    const ids = new Set(IDX.goals.map((g) => g.id));
    for (const d of IDX.docs) {
      expect(d.goals.length, d.id).toBeGreaterThan(0);
      for (const g of d.goals) expect(ids.has(g), `${d.id}: ${g}`).toBe(true);
    }
  });
  it('la receta del exceso reproduce los valores del caso de prueba (verificados al ejecutar Python)', () => {
    const r = C.recipes.find((x) => x.id === 'exceso-sobre-umbral')!;
    expect(r.expected).toContain('cruces: [2.54545455 7.18181818]');
    expect(r.expected).toContain('integral con cruces: 41.81818182');
    expect(r.expected).toContain('trapecio directo: 44.00000000');
    expect(r.expected).toContain('diferencia: 2.18181818');
  });
  it('la receta de la parábola da el vértice y comprueba concavidad e intervalo', () => {
    const r = C.recipes.find((x) => x.id === 'ajuste-parabola-maximo')!;
    expect(r.fullCode).toContain('m = (t >= ta) & (t <= tb)');
    expect(r.fullCode).toContain('np.polyfit(t[m], y[m], 2)');
    expect(r.fullCode).toContain('-b / (2*a)');
    expect(r.fullCode).toContain('np.polyval');
    expect(r.expected).toContain('vértice t* = 4.852632  dentro: True');
  });
});
