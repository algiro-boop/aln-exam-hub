import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import index from '../src/generated/index.json';
import { SearchEngine } from '../src/search/engine';
import { detectModels } from '../src/search/model';
import type { SearchIndex } from '../src/types';

const engine = new SearchEngine(index as unknown as SearchIndex);
const ids = new Set((index as unknown as SearchIndex).docs.map((d) => d.id));
const methods = (q: string) => engine.search(q).hits.filter((h) => h.kind === 'method').map((h) => h.id);

// Modelos escritos de formas distintas (Unicode, LaTeX, ln², sin paréntesis…). Ninguno es un enunciado de examen.
const MODELS: {
  text: string;
  family: string;
  methodId: string;
  transform?: string;
  code?: string[]; // fragmentos que debe contener el código generado
  // prueba numérica: datos sin ruido generados con valores reales; el ajuste debe recuperarlos
  data?: { x: string; y: string; truth: Record<string, number>; pre?: string };
}[] = [
  {
    text: 'Se propone el modelo R(x) = a + b·ln(x) + c·(ln(x))² y se pide estimar los parámetros mediante mínimos cuadrados.',
    family: 'poly-transformado',
    methodId: 'ajuste-cambio-variable',
    transform: 'z = ln(x)',
    code: ['z = np.log(x)', 'coef = np.polyfit(z, R, 2)', 'c, b, a = coef', 'np.polyval(coef, np.log(t))'],
    data: { x: 'np.linspace(1, 20, 30)', y: '1.5 + 0.8*np.log(x) + 0.3*np.log(x)**2', truth: { a: 1.5, b: 0.8, c: 0.3 } },
  },
  {
    text: 'Ajusta por mínimos cuadrados el modelo $y = a + b\\ln x + c\\ln^2 x$.',
    family: 'poly-transformado',
    methodId: 'ajuste-cambio-variable',
    transform: 'z = ln(x)',
  },
  {
    text: 'Ajusta y = a + b/x + c/x^2 a los datos.',
    family: 'poly-transformado',
    methodId: 'ajuste-cambio-variable',
    transform: 'z = 1/x',
    code: ['z = 1/x', 'np.polyfit(z, y, 2)'],
    data: { x: 'np.linspace(1, 5, 20)', y: '2 - 3/x + 0.5/x**2', truth: { a: 2, b: -3, c: 0.5 } },
  },
  {
    text: 'Con los datos de temperatura, ajusta T(t) = a + b e^{-t} por mínimos cuadrados.',
    family: 'poly-transformado',
    methodId: 'ajuste-cambio-variable',
    transform: 'z = e^(−t)',
    data: { x: 'np.linspace(0, 4, 15)', y: '20 + 60*np.exp(-t)', truth: { a: 20, b: 60 } },
  },
  {
    text: 'Ajusta el modelo f(x) = a0 + a1 log x + a2 log^2 x + a3 log^3 x.',
    family: 'poly-transformado',
    methodId: 'ajuste-cambio-variable',
    code: ['np.polyfit(z, y, 3)', 'a3, a2, a1, a0 = coef'],
  },
  {
    text: 'Estima los coeficientes del modelo R = a + b ln³x por mínimos cuadrados.',
    family: 'poly-transformado',
    methodId: 'ajuste-cambio-variable',
    code: ['np.linalg.lstsq'], // faltan potencias intermedias: no vale polyfit
    data: { x: 'np.linspace(1, 9, 12)', y: '4 - 0.5*np.log(x)**3', truth: { a: 4, b: -0.5 } },
  },
  {
    text: 'Ajusta y = a sin(x) + b cos(x) por mínimos cuadrados.',
    family: 'combinacion',
    methodId: 'ajuste-combinacion-lineal',
    code: ['np.column_stack([np.sin(x), np.cos(x)])', 'np.linalg.lstsq'],
    data: { x: 'np.linspace(0, 6, 25)', y: '1.2*np.sin(x) - 0.7*np.cos(x)', truth: { a: 1.2, b: -0.7 } },
  },
  {
    text: 'Ajusta y = a + b√x + c·x a los datos.',
    family: 'combinacion',
    methodId: 'ajuste-combinacion-lineal',
    data: { x: 'np.linspace(1, 16, 20)', y: '1 + 2*np.sqrt(x) - 0.1*x', truth: { a: 1, b: 2, c: -0.1 } },
  },
  {
    text: 'Datos con ruido: ajusta la recta y = m x + n.',
    family: 'recta',
    methodId: 'regresion-lineal',
    code: ['np.polyfit(x, y, 1)', 'm, n = coef'],
  },
  {
    text: 'Ajusta un modelo de la forma y = a + b x + c x²',
    family: 'polinomio',
    methodId: 'ajuste-polinomico',
    code: ['np.polyfit(x, y, 2)', 'c, b, a = coef'],
  },
  {
    text: 'Ajusta a los datos el modelo y = a e^(b x).',
    family: 'linealizable',
    methodId: 'linealizacion',
    code: ['np.log(y)', 'np.polyfit(x, Y, 1)', 'a = np.exp(ln_a)'],
    data: { x: 'np.linspace(0, 2, 10)', y: '3*np.exp(-1.5*x)', truth: { a: 3, b: -1.5 } },
  },
  {
    text: 'Ajusta C(t) = A·e^(−λt) a las concentraciones medidas.',
    family: 'linealizable',
    methodId: 'linealizacion',
    data: { x: 'np.linspace(0, 3, 12)', y: '5*np.exp(-0.7*t)', truth: { A: 5, lam: 0.7 } },
  },
  {
    text: 'Ley de potencia: ajusta y = α x^β.',
    family: 'linealizable',
    methodId: 'linealizacion',
    transform: 'z = ln(x)',
    data: { x: 'np.linspace(1, 10, 10)', y: '2.5*x**0.6', truth: { alpha: 2.5, beta: 0.6 } },
  },
  {
    text: 'Ajustar a·cos(b·x + 1) minimizando el error cuadrático.',
    family: 'no-lineal',
    methodId: 'ajuste-no-lineal',
    code: ['curve_fit(modelo, x, y'],
    data: { x: 'np.linspace(0, 5, 40)', y: '1.2*np.cos(0.9*x + 1)', truth: { a: 1.2, b: 0.9 } },
  },
  {
    text: 'Ajusta por mínimos cuadrados P(x) = a(x − x0)² + b(x − x0) + c, con x0 = 2 dado.',
    family: 'poly-transformado',
    methodId: 'ajuste-cambio-variable',
    transform: 'z = x − x0',
    code: ['x0 = ...   # <- valor de x0 del enunciado'],
    data: { pre: 'x0 = 2.0', x: 'np.linspace(0, 4, 9)', y: '3*(x - 2)**2 - (x - 2) + 0.5', truth: { a: 3, b: -1, c: 0.5 } },
  },
  {
    text: 'Ajusta f(x) = a0·f0(x) + a1·f1(x) con las funciones base dadas.',
    family: 'combinacion',
    methodId: 'ajuste-combinacion-lineal',
    code: ['f0 = lambda x: ...', 'np.column_stack([f0(x), f1(x)])'],
    data: { pre: 'f0 = lambda x: np.ones_like(x)\nf1 = np.log', x: 'np.linspace(1, 5, 9)', y: '2 + 0.5*np.log(x)', truth: { a0: 2, a1: 0.5 } },
  },
  {
    text: 'Ajusta el modelo logístico P(t) = K/(1 + c e^{-r t}).',
    family: 'no-lineal',
    methodId: 'ajuste-no-lineal',
  },
];

describe('modelos explícitos: reconocimiento', () => {
  for (const m of MODELS) {
    it(m.text, () => {
      const found = detectModels(m.text);
      expect(found.length, 'no se detecta el modelo').toBeGreaterThan(0);
      const d = found[0];
      expect(d.family).toBe(m.family);
      expect(d.methodId).toBe(m.methodId);
      if (m.transform) expect(d.transform).toBe(m.transform);
      for (const frag of m.code ?? []) expect(d.code).toContain(frag);
      // las fichas que recomienda existen
      for (const id of [...Object.keys(d.boosts), ...Object.keys(d.penalize)]) expect(ids.has(id), id).toBe(true);
    });
  }

  it('el ejemplo R(x) sigue los 4 pasos en orden', () => {
    const d = detectModels('Modelo R(x) = a + b·ln(x) + c·(ln(x))²; estima los parámetros por mínimos cuadrados.')[0];
    const pos = ['z = np.log(x)', 'coef = np.polyfit(z, R, 2)', 'c, b, a = coef', 'np.polyval(coef, np.log(t))'].map((f) => d.code.indexOf(f));
    expect(pos.every((p) => p >= 0)).toBe(true);
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
  });

  it('no confunde con modelos: funciones sin parámetros, asignaciones y prosa', () => {
    for (const t of [
      'Sea f(x) = cos(x) - x. Encuentra la raíz con bisección en [0, 1].',
      'Sea f(x) = x^3 - 2x - 5; aplica Newton desde x0 = 2.',
      'Usa h = 0.1 y n = 8 subintervalos.',
      'Calcula la integral de sin(x) entre 0 y pi.',
      'Estima la velocidad en t = 2.5 a partir de la tabla.',
      'La pendiente es m = (y2 - y1)/(x2 - x1).',
      'Ajusta los datos y = f(x) con un spline.',
      'Calcula u(x) = f(x)/g(x) y su derivada.',
    ])
      expect(detectModels(t), t).toEqual([]);
  });
});

describe('modelos explícitos: prioridad en las recomendaciones', () => {
  it('el ejemplo del logaritmo ya no recomienda primero lo genérico', () => {
    const q = 'Se han medido datos con ruido. Se propone el modelo R(x) = a + b·ln(x) + c·(ln(x))². Estima los parámetros mediante mínimos cuadrados.';
    const r = engine.search(q);
    const ms = r.hits.filter((h) => h.kind === 'method').map((h) => h.id);
    expect(ms[0]).toBe('ajuste-cambio-variable');
    expect(ms.indexOf('regresion-lineal')).not.toBe(0);
    expect(r.models[0].transform).toBe('z = ln(x)');
    expect(r.features[0]).toContain('ln(x)');
  });

  for (const m of MODELS) {
    it(`ficha del modelo en 1.ª posición: ${m.text}`, () => {
      expect(methods(m.text)[0]).toBe(m.methodId);
    });
  }

  it('enunciado por apartados: el modelo del preámbulo vale para ajustar y evaluar, no para integrar', () => {
    const st = [
      'Ejercicio 2',
      'Se han medido valores (x_i, R_i) con ruido. Se propone el modelo R(x) = a + b·ln(x) + c·(ln(x))².',
      '(a) Estima los parámetros por mínimos cuadrados.',
      '(b) Evalúa el modelo en x = 2.5 y x = 7.',
      '(c) Calcula la integral de los datos con la regla del trapecio.',
    ].join('\n');
    const [a, b, c] = engine.analyze(st).parts;
    const first = (p: typeof a) => p.result.hits.filter((h) => h.kind === 'method')[0].id;
    expect(first(a)).toBe('ajuste-cambio-variable');
    expect(first(b)).toBe('ajuste-cambio-variable');
    expect(b.result.models[0]?.code).toContain('np.polyval(coef, np.log(t))');
    expect(c.result.models).toEqual([]);
    expect(first(c)).toBe('trapecio');
  });

  it('sin palabras de ajuste no se usa el modelo (problemas de raíces con parámetros)', () => {
    expect(engine.search('Para f(x) = x^2 - a con a = 2, aplica Newton y la secante.').models).toEqual([]);
    const rich = engine.search('Richardson: T(h) = I + c h² + O(h⁴); estima I combinando T(h) y T(h/2).');
    expect(rich.models).toEqual([]);
    expect(rich.hits[0].id).toBe('richardson');
  });
});

// ------------------------------------------------------------------ el código generado funciona
const python = spawnSync('python3', ['-c', 'import numpy, scipy'], { encoding: 'utf8' });

describe.skipIf(python.status !== 0)('modelos explícitos: el código generado recupera los parámetros', () => {
  for (const m of MODELS.filter((x) => x.data)) {
    it(m.text, () => {
      const d = detectModels(m.text)[0];
      const { x, y, truth } = m.data!;
      const prog = [
        'import numpy as np',
        m.data!.pre ?? '',
        `${d.variable} = ${x}`,
        `${d.response} = ${y.replaceAll(/\b(x|t)\b/g, d.variable)}`,
        `${d.evalName} = np.array([1.5, 2.5])`,
        d.fitCode,
      ].join('\n');
      const r = spawnSync('python3', ['-c', prog], { encoding: 'utf8' });
      expect(r.stderr, prog).toBe('');
      const got = Object.fromEntries([...r.stdout.matchAll(/(\w+) = (-?[\d.]+(?:e[-+]?\d+)?)/g)].map((g) => [g[1], Number(g[2])]));
      for (const [k, v] of Object.entries(truth)) expect(got[k], `${k}\n${prog}\n${r.stdout}`).toBeCloseTo(v, 5);
    });
  }
});
