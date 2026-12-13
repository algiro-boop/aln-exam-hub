import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import content from '../src/generated/content.json';
import index from '../src/generated/index.json';
import { normalizeForRules, SearchEngine, splitStatement } from '../src/search/engine';
import { editDistance, normalize, stem, tokens } from '../src/search/text';
import type { Content, SearchIndex } from '../src/types';
import { CASES, MULTIPART, MULTIPART_EXPECT } from './cases';
import { HOLDOUT, HOLDOUT2, HOLDOUT3 } from './holdout';

const engine = new SearchEngine(index as unknown as SearchIndex);
const C = content as unknown as Content;

describe('normalización', () => {
  it('quita tildes, pasa a minúsculas y convierte ²', () => {
    expect(normalize('Interpolación ÓPTIMA x²')).toBe('interpolacion optima x2');
  });
  it('las reglas conservan el apóstrofo de las derivadas', () => {
    expect(normalizeForRules("f''(x) = 3 − x")).toContain("f''(x)");
  });
  it('no recorta identificadores de Python', () => {
    expect(tokens('usa np.polyfit')).toContain('np.polyfit');
    expect(tokens('usa np.polyfit')).toContain('polyfit');
    expect(stem('np.trapezoid')).toBe('np.trapezoid');
  });
  it('raíces comunes para singular/plural', () => {
    expect(stem('derivadas')).toBe(stem('derivada'));
    expect(stem('interpolaciones')).toBe(stem('interpolación'.normalize('NFD').replace(/[̀-ͯ]/g, '')));
  });
  it('distancia de edición con transposición', () => {
    expect(editDistance('simspon', 'simpson')).toBe(1);
    expect(editDistance('abc', 'xyz', 1)).toBeGreaterThan(1);
  });
});

describe('búsqueda: asociaciones básicas', () => {
  const top = (q: string, n = 3) => engine.search(q).hits.slice(0, n).map((h) => h.id);
  it('corrige erratas', () => {
    const r = engine.search('simpsn');
    expect(r.corrections.length).toBeGreaterThan(0);
    expect(r.hits[0].id).toBe('simpson');
  });
  it('busca por nombre de función de Python', () => {
    expect(top('np.polyfit')).toContain('ajuste-polinomico');
    expect(top('CubicSpline')).toContain('spline-cubico');
    expect(top('brentq')).toContain('scipy-raices');
  });
  it('velocidad → distancia (integrar) y → aceleración (derivar)', () => {
    expect(top('distancia recorrida a partir de la velocidad', 3)).toContain('trapecio');
    expect(top('aceleración a partir de velocidades medidas', 3)).toContain('derivar-tabla');
  });
  it('datos con ruido → ajuste, no interpolación', () => {
    const ids = top('datos experimentales con mucho ruido', 5);
    expect(ids.some((i) => ['ajuste-polinomico', 'regresion-lineal', 'derivar-datos-ruido', 'integrar-datos-ruido'].includes(i))).toBe(true);
    expect(ids).not.toContain('lagrange');
  });
  it('máximo/mínimo → optimización', () => {
    expect(top('encuentra el máximo de la función')[0]).toBe('newton-optimizacion');
  });
  it('«número máximo de iteraciones» NO dispara optimización', () => {
    const r = engine.search('limita el número máximo de iteraciones del método');
    expect(r.features).not.toContain("máximo/mínimo → f'(x) = 0");
  });
  it('explica con razones los resultados favorecidos por reglas', () => {
    const r = engine.search('¿en qué instante alcanza la temperatura 60 grados?');
    const h = r.hits.find((x) => x.id === 'interpolacion-inversa');
    expect(h?.reasons.length).toBeGreaterThan(0);
  });
  it('consulta vacía o sin términos útiles', () => {
    expect(engine.search('').hits).toHaveLength(0);
    expect(engine.search('de la que el').empty).toBe(true);
  });
  it('búsqueda mientras se escribe (prefijo de la última palabra)', () => {
    const ids = engine.search('interpola', { prefix: true }).hits.slice(0, 5).map((h) => h.id);
    expect(ids.some((i) => ['lagrange', 'spline-cubico', 'interpolacion-lineal', 'newton-diferencias-divididas'].includes(i))).toBe(true);
  });
});

describe('casos de examen (paráfrasis) y de control', () => {
  for (const c of [...CASES, ...HOLDOUT, ...HOLDOUT2, ...HOLDOUT3].filter((x) => !x.known)) {
    it(`${c.id} — ${c.source}`, () => {
      const r = engine.search(c.text);
      const ranking = r.hits.map((h) => h.id);
      for (const e of c.expect) {
        const pos = ranking.indexOf(e.id);
        expect(pos, `${e.id} debería estar en el top ${e.top}; ranking: ${ranking.slice(0, 6).join(', ')}`).toBeGreaterThanOrEqual(0);
        expect(pos, `${e.id} debería estar en el top ${e.top}; ranking: ${ranking.slice(0, 6).join(', ')}`).toBeLessThan(e.top);
      }
      expect(r.outOfScope).toBe(!!c.outOfScope);
    });
  }
});

describe('enunciados con varios apartados', () => {
  it('divide en ejercicios y apartados con contexto', () => {
    const parts = splitStatement(MULTIPART);
    expect(parts.map((p) => p.label)).toEqual(['Ej. 1 · (a)', 'Ej. 1 · (b)', 'Ej. 1 · (c)', 'Ej. 2 · (a)', 'Ej. 2 · (b)']);
    expect(parts[0].context).toMatch(/velocidad de un dron/);
  });
  it('reconoce otros formatos de apartado', () => {
    const t = 'Preámbulo común\n- **(2a) [0.5 puntos]** primero\n- **(2b) [0.8 puntos]** segundo\nApartado c: tercero';
    expect(splitStatement(t).map((p) => p.label)).toEqual(['(2a)', '(2b)', '(c)']);
  });
  it('recomienda por apartado', () => {
    const an = engine.analyze(MULTIPART);
    for (const exp of MULTIPART_EXPECT) {
      const p = an.parts.find((x) => exp.label.test(x.part.label));
      expect(p, String(exp.label)).toBeDefined();
      const ranking = p!.result.hits.map((h) => h.id);
      const pos = ranking.indexOf(exp.id);
      expect(pos, `${p!.part.label}: ${ranking.slice(0, 5).join(', ')}`).toBeGreaterThanOrEqual(0);
      expect(pos).toBeLessThan(exp.top);
    }
  });
  it('un texto sin estructura no se divide', () => {
    expect(engine.analyze('calcula la integral de los datos').parts).toHaveLength(0);
  });
});

describe('integridad del contenido', () => {
  const ids = new Set([...C.methods.map((m) => m.id), ...C.recipes.map((r) => r.id)]);
  it('todas las fichas tienen código mínimo, resumen, fuente y temas válidos (1, 2, 3, 5)', () => {
    for (const m of C.methods) {
      expect(m.minimalCode, m.id).not.toBe('');
      expect(m.summary, m.id).not.toBe('');
      expect(m.source, m.id).not.toBe('');
      expect([1, 2, 3, 5], m.id).toContain(m.tema);
    }
  });
  it('no hay fichas del Tema 4', () => {
    expect(C.methods.some((m) => (m.tema as number) === 4)).toBe(false);
  });
  it('las referencias cruzadas existen', () => {
    for (const m of C.methods) for (const r of [...m.simpler, ...m.alternatives, ...m.related]) expect(ids.has(r), `${m.id} → ${r}`).toBe(true);
    for (const r of C.recipes) for (const s of r.steps) if (s.method) expect(ids.has(s.method), `${r.id} → ${s.method}`).toBe(true);
    for (const f of C.functions) for (const m of f.methods) expect(ids.has(m), `${f.name} → ${m}`).toBe(true);
  });
  it('todas las recetas tienen salida verificada', () => {
    for (const r of C.recipes) expect(r.expected, r.id).toBeTruthy();
  });
  it('todas las fichas y recetas son alcanzables buscando su título', () => {
    for (const d of [...C.methods, ...C.recipes]) {
      const ids5 = engine.search(d.title).hits.slice(0, 5).map((h) => h.id);
      expect(ids5, d.title).toContain(d.id);
    }
  });
});

describe('sin IA ni red en tiempo de ejecución', () => {
  it('el código de la app no llama a servicios externos', () => {
    const src = path.join(import.meta.dirname, '..', 'src');
    const files: string[] = [];
    const walk = (d: string) => {
      for (const f of fs.readdirSync(d)) {
        const p = path.join(d, f);
        if (fs.statSync(p).isDirectory()) {
          if (f !== 'generated') walk(p);
        } else if (/\.(ts|tsx)$/.test(f)) files.push(p);
      }
    };
    walk(src);
    for (const f of files) {
      const code = fs.readFileSync(f, 'utf8');
      expect(code, f).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|WebSocket|openai|anthropic|api\.|https?:\/\/(?!www\.w3\.org)/i);
    }
  });
});
