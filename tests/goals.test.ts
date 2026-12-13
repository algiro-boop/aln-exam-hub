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

describe('apartados encadenados, lo más sencillo y errores peligrosos', () => {
  const top = (q: string, n = 1) => methods(q).slice(0, n);
  it('ajuste + derivada → derivar el modelo (np.polyder), no los datos', () => {
    for (const q of ['Ajusta un polinomio de grado 3 a los datos y estima la derivada en x = 2.', 'Con el ajuste por mínimos cuadrados, calcula la velocidad de cambio en t = 4.']) {
      const r = engine.search(q);
      expect(['derivar-datos-ruido', 'ajuste-polinomico']).toContain(top(q)[0]);
      expect(r.features.join(' ')).toContain('np.polyder');
      expect(top(q, 2)).not.toContain('derivar-tabla');
    }
  });
  it('ajuste + área → integrar el modelo (np.polyint)', () => {
    const q = 'Ajusta un polinomio de grado 2 a las medidas y calcula el área bajo el ajuste entre 0 y 5.';
    expect(top(q)[0]).toBe('integrar-datos-ruido');
  });
  it('ruido o x repetidas antes de interpolar: aviso', () => {
    const r = engine.search('Las medidas tienen ruido y hay valores repetidos de x. Interpola con un spline para estimar y en x = 3.');
    expect(r.hits.find((h) => h.id === 'spline-cubico')?.warnings.join(' ')).toMatch(/ruido/);
  });
  it('extrapolación detectada con los nodos del enunciado', () => {
    const fuera = engine.search('x = [0, 2, 4, 6, 8, 10]\ny = [1, 3, 2, 5, 4, 6]\nEstima con un spline cúbico el valor en x = 12.');
    expect(fuera.features.join(' ')).toContain('extrapol');
    const dentro = engine.search('x = [0, 2, 4, 6, 8, 10]\ny = [1, 3, 2, 5, 4, 6]\nEstima con un spline cúbico el valor en x = 5.');
    expect(dentro.features.join(' ')).not.toContain('extrapol');
  });
  it('raíz de una función lineal → despeje directo, no optimización', () => {
    const r = engine.search('Encuentra la raíz de f(x) = 3x − 6.');
    expect(r.features.join(' ')).toContain('despeje');
    expect(top('Encuentra la raíz de f(x) = 3x − 6.', 3)).not.toContain('newton-optimizacion');
    expect(engine.search('Encuentra la raíz de f(x) = 3x^2 − 6.').features.join(' ')).not.toContain('despeje');
  });
  it('implementación exigida frente a función de biblioteca', () => {
    expect(engine.search('Implementa el método de bisección sin usar scipy con tolerancia 1e-6.').manual).toBe(true);
    expect(engine.search('Programa la regla de Simpson compuesta.').manual).toBe(true);
    expect(engine.search('Usa brentq para hallar la raíz de cos x − x.').manual).toBe(false);
  });
  it('solo se propone una receta si es específica del apartado', () => {
    const aligned = (q: string) => engine.search(q).hits.filter((h) => h.kind === 'recipe' && h.aligned).map((h) => h.id);
    expect(aligned('Calcula la integral de 1/sqrt(x) entre 0 y 1.')).toEqual([]);
    expect(aligned('Ajusta una recta por mínimos cuadrados a los datos.')).toEqual([]);
    expect(aligned('Halla el máximo de la parábola ajustada.')[0]).toBe('ajuste-parabola-maximo');
    expect(aligned('Integra f con el trapecio para varios h, compara con el valor exacto y estudia cómo disminuye el error.')[0]).toBe('trapecio-richardson-romberg');
  });
  it('operaciones encadenadas sin receta completa: se detectan todos los pasos', () => {
    expect(engine.search('Interpola los datos con un spline cúbico y encuentra dónde la curva vale 0.').goals).toEqual(expect.arrayContaining(['interpolar', 'raiz']));
    expect(engine.search('Calcula la derivada de los datos y después encuentra dónde se anula.').goals).toEqual(expect.arrayContaining(['derivar', 'raiz']));
  });
  it('«dónde alcanza su máximo» no es un cruce de umbral', () => {
    expect(engine.search('Calcula dónde alcanza su valor máximo la parábola ajustada.').goals).not.toContain('cruce-umbral');
  });
});

describe('extrapolación con varias listas', () => {
  it('compara con la lista de la variable pedida, no con la de valores', () => {
    const q = 't = [0, 1, 2, 3, 4, 5]  v = [0.2, 1.9, 4.1, 6.2, 7.8, 10.1]\nEstima v en t = 7 con un spline cúbico.';
    expect(engine.search(q).features.join(' ')).toContain('extrapol');
    expect(engine.search(q.replace('t = 7', 't = 2.5')).features.join(' ')).not.toContain('extrapol');
  });
});

describe('niveles de ayuda: sin recetas por coincidencia superficial', () => {
  const aligned = (q: string) => engine.search(q).hits.filter((h) => h.kind === 'recipe' && h.aligned).map((h) => h.id);
  it('spline + derivada + integral no usa la receta de Hermite con velocidades', () => {
    expect(aligned('Interpola los datos con un spline cúbico y calcula la derivada en x = 2.5 y la integral entre 0 y 6.')).not.toContain('posicion-velocidad-hermite');
  });
  it('mínimo de datos tabulados con Newton → receta que deriva y aplica Newton', () => {
    const r = engine.search('Encuentra el mínimo de una función dada por datos tabulados aplicando Newton (aproxima las derivadas con los datos).');
    const rec = r.hits.find((h) => h.kind === 'recipe' && h.aligned)!;
    expect(rec.id).toBe('optimo-datos-discretos');
    expect(rec.missing).toEqual([]);
  });
  it('spline + dónde vale un valor → receta completa de raíz con datos (usa spline + brentq)', () => {
    const rec = engine.search('Interpola los datos con un spline cúbico y encuentra dónde la curva vale 0.').hits.find((h) => h.kind === 'recipe' && h.aligned)!;
    expect(rec.id).toBe('raiz-datos-tabulados');
    expect(rec.missing).toEqual([]);
  });
  it('método nombrado con tolerancia: primero el método, no los criterios de parada', () => {
    expect(methods('Implementa el método de Newton para hallar la raíz de cos(x) − x con tolerancia 1e-8.')[0]).toBe('newton-raphson');
  });
});

describe('receta solo con fichas realmente recomendadas', () => {
  it('spline + derivada + integral (con datos en el preámbulo) no usa Hermite con velocidades', () => {
    const a = engine.analyze('Ejercicio 2\nt = [0, 1, 2, 3, 4, 5, 6]\ny = [5.0, 3.2, 2.1, 1.8, 2.3, 3.5, 5.4]\n(a) Encuentra el mínimo.\n(b) Interpola con un spline cúbico y calcula la derivada en t = 2.5 y la integral entre 0 y 6.');
    expect(a.parts[1].result.hits.filter((h) => h.kind === 'recipe' && h.aligned).map((h) => h.id)).not.toContain('posicion-velocidad-hermite');
  });
});
