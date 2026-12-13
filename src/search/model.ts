// Reconocimiento local de modelos explícitos en un enunciado (sin IA, determinista).
//
//   1. Busca fórmulas «R(x) = …», «y = …» o «… de la forma …» y las analiza con un
//      pequeño analizador sintáctico (+ − · / ^, ln, log, exp, sin, cos, √, e^…).
//   2. Decide qué es la variable (la de R(x), o x/t) y qué son parámetros (el resto de letras).
//   3. Clasifica el modelo:
//        · lineal en los parámetros y todas las funciones base son potencias de una misma
//          z = h(x) → polinomio en z: np.polyfit(z, y, grado)   (recta, polinomio, ln x, 1/x…)
//        · lineal en los parámetros con funciones base distintas → np.linalg.lstsq
//        · no lineal pero lineal tras tomar logaritmos (A·e^(kx), α·x^β) → linealización
//        · no lineal → scipy.optimize.curve_fit
//   4. Genera el código mínimo adaptado al modelo y los puntos de las fichas adecuadas.

export type Expr =
  | { k: 'num'; v: number }
  | { k: 'id'; name: string }
  | { k: 'e' }
  | { k: 'neg'; a: Expr }
  | { k: 'add' | 'sub' | 'mul' | 'div' | 'pow'; a: Expr; b: Expr }
  | { k: 'call'; fn: string; a: Expr };

export type ModelFamily = 'recta' | 'polinomio' | 'poly-transformado' | 'combinacion' | 'linealizable' | 'no-lineal';

export interface DetectedModel {
  formula: string; // como se muestra: R(x) = a + b·ln(x) + c·ln(x)²
  variable: string;
  response: string; // nombre de los datos de la variable dependiente
  params: string[];
  family: ModelFamily;
  familyLabel: string; // «polinomio de grado 2 en z = ln(x)»
  transform?: string; // «z = ln(x)»
  steps: string[];
  /** Código completo listo para copiar (con líneas de datos marcadas con # <-). */
  code: string;
  /** Solo el ajuste y la evaluación (sin la carga de datos), para las pruebas. */
  fitCode: string;
  evalName: string;
  methodId: string; // ficha principal
  boosts: Record<string, number>;
  penalize: Record<string, number>;
  reason: string;
}

// ------------------------------------------------------------------ léxico

const FUNCS: Record<string, string> = {
  ln: 'ln', log: 'ln', log10: 'log10', log2: 'log2', exp: 'exp', sqrt: 'sqrt', raiz: 'sqrt',
  sin: 'sin', sen: 'sin', cos: 'cos', tan: 'tan', tg: 'tan', sinh: 'sinh', cosh: 'cosh', tanh: 'tanh',
  arctan: 'arctan', atan: 'arctan', arcsin: 'arcsin', arccos: 'arccos', abs: 'abs',
};
const GREEK: Record<string, string> = {
  α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', λ: 'lambda', μ: 'mu', θ: 'theta', ω: 'omega',
  κ: 'kappa', σ: 'sigma', τ: 'tau', φ: 'phi', ρ: 'rho', ν: 'nu', π: 'pi',
};
const GREEK_NAMES = new Set(Object.values(GREEK));
const GREEK_SYMBOL: Record<string, string> = Object.fromEntries(Object.entries(GREEK).map(([s, n]) => [n, s]));
const CONSTANTS = new Set(['e', 'pi']);
// letras sueltas que en español también son palabras («y», «a los datos», «o»)
const SPANISH_LETTERS = new Set(['a', 'e', 'o', 'u']);

type Tok = { t: 'num' | 'id' | 'fn' | 'op' | 'word'; v: string; sp: boolean };

function preprocess(s: string): string {
  let out = s
    .replace(/\$/g, ' ')
    .replace(/\\left|\\right/g, '')
    .replace(/\\(cdot|times)/g, '*')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
    .replace(/\\([a-zA-Z]+)/g, ' $1')
    .replace(/⁻¹/g, '^(-1)')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/[·×⋅∙]/g, '*')
    .replace(/[−–—]/g, '-')
    .replace(/√/g, ' sqrt ')
    .replace(/\*\*/g, '^')
    .replace(/≈/g, '=')
    .replace(/[{[]/g, '(')
    .replace(/[}\]]/g, ')')
    .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080));
  for (const [g, n] of Object.entries(GREEK)) out = out.split(g).join(` ${n} `);
  return out;
}

function tokenize(src: string): Tok[] {
  const s = preprocess(src);
  const toks: Tok[] = [];
  let i = 0;
  let sp = false;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      sp = true;
      i++;
      continue;
    }
    const rest = s.slice(i);
    const num = rest.match(/^\d+(?:\.\d+)?/);
    if (num) {
      toks.push({ t: 'num', v: num[0], sp });
      i += num[0].length;
    } else {
      const w = rest.match(/^[A-Za-zÀ-ÿñÑ]+(?:_?\d+)?/);
      if (w) {
        i += w[0].length;
        pushWord(toks, w[0], sp);
      } else {
        toks.push({ t: 'op', v: c, sp });
        i++;
      }
    }
    sp = false;
  }
  return toks;
}

function pushWord(toks: Tok[], w: string, sp: boolean) {
  const lw = w.toLowerCase();
  if (FUNCS[lw]) toks.push({ t: 'fn', v: FUNCS[lw], sp });
  else if (GREEK_NAMES.has(lw)) toks.push({ t: 'id', v: lw, sp });
  else if (/^[A-Za-z](?:_?\d+)?$/.test(w)) toks.push({ t: 'id', v: w.replace('_', ''), sp });
  // «bx», «kt»: producto implícito de dos letras
  else if (/^[a-df-z][xt]$/.test(w)) {
    toks.push({ t: 'id', v: w[0], sp });
    toks.push({ t: 'id', v: w[1], sp: false });
  } else toks.push({ t: 'word', v: lw, sp });
}

// ------------------------------------------------------------------ análisis sintáctico

class Parser {
  i: number;
  constructor(private toks: Tok[], start: number) {
    this.i = start;
  }
  private peek(o = 0): Tok | undefined {
    return this.toks[this.i + o];
  }
  private isOp(v: string, o = 0) {
    const t = this.peek(o);
    return !!t && t.t === 'op' && t.v === v;
  }
  /** ¿El identificador en la posición o es en realidad prosa («y», «a los…»)? */
  private isProse(o = 0): boolean {
    const t = this.peek(o);
    if (!t || t.t !== 'id') return false;
    if (t.v === 'y' || t.v === 'Y') return true;
    const next = this.peek(o + 1);
    if (t.v === 'O' && next?.t === 'op' && next.v === '(') return true; // O(h⁴): resto, no es un término
    return SPANISH_LETTERS.has(t.v) && t.sp && !!next && next.t === 'word';
  }

  expr(): Expr | null {
    let a = this.term();
    if (!a) return null;
    while (this.isOp('+') || this.isOp('-')) {
      const op = this.peek()!.v;
      const save = this.i;
      this.i++;
      const b = this.term();
      if (!b) {
        this.i = save;
        break;
      }
      a = { k: op === '+' ? 'add' : 'sub', a, b };
    }
    return a;
  }

  private startsFactor(): boolean {
    const t = this.peek();
    if (!t) return false;
    if (t.t === 'fn') return true;
    if (t.t === 'id') return !this.isProse();
    return t.t === 'op' && t.v === '(';
  }

  private term(): Expr | null {
    let a = this.unary();
    if (!a) return null;
    for (;;) {
      if (this.isOp('*') || this.isOp('/')) {
        const op = this.peek()!.v;
        const save = this.i;
        this.i++;
        const b = this.unary();
        if (!b) {
          this.i = save;
          break;
        }
        a = { k: op === '*' ? 'mul' : 'div', a, b };
      } else if (this.startsFactor()) {
        const save = this.i;
        const b = this.unary();
        if (!b) {
          this.i = save;
          break;
        }
        a = { k: 'mul', a, b };
      } else break;
    }
    return a;
  }

  private unary(): Expr | null {
    if (this.isOp('-')) {
      this.i++;
      const a = this.unary();
      return a && { k: 'neg', a };
    }
    if (this.isOp('+')) this.i++;
    return this.power();
  }

  private power(): Expr | null {
    const base = this.primary();
    if (!base) return null;
    if (this.isOp('^')) {
      this.i++;
      const ex = this.exponent();
      if (!ex) return null;
      return base.k === 'e' ? { k: 'call', fn: 'exp', a: ex } : { k: 'pow', a: base, b: ex };
    }
    return base;
  }

  /** Exponente: (…), o una cadena pegada sin espacios: e^-bx, x^2, x^b. */
  private exponent(): Expr | null {
    let neg = false;
    if (this.isOp('-')) {
      neg = true;
      this.i++;
    }
    let a: Expr | null;
    if (this.isOp('(')) a = this.primary();
    else {
      a = this.atom();
      while (a) {
        const t = this.peek();
        if (!t || t.sp || (t.t !== 'id' && t.t !== 'num')) break;
        const b = this.atom();
        if (!b) break;
        a = { k: 'mul', a, b };
      }
    }
    return a && (neg ? { k: 'neg', a } : a);
  }

  private atom(): Expr | null {
    const t = this.peek();
    if (!t) return null;
    if (t.t === 'num') {
      this.i++;
      return { k: 'num', v: Number(t.v) };
    }
    if (t.t === 'id' && !this.isProse()) {
      // f(x), u(t), f0(x): función del enunciado aplicada a una variable (no un producto)
      const p1 = this.peek(1);
      const p2 = this.peek(2);
      const p3 = this.peek(3);
      if (t.v !== 'e' && p1?.t === 'op' && p1.v === '(' && !p1.sp && p2?.t === 'id' && p3?.t === 'op' && p3.v === ')') {
        this.i += 4;
        return { k: 'call', fn: '@' + t.v, a: { k: 'id', name: p2.v } };
      }
      this.i++;
      if (t.v === 'e' && this.isOp('^')) return { k: 'e' };
      return { k: 'id', name: t.v };
    }
    return null;
  }

  private primary(): Expr | null {
    const t = this.peek();
    if (!t) return null;
    if (t.t === 'op' && t.v === '(') {
      this.i++;
      const a = this.expr();
      if (!a || !this.isOp(')')) return null;
      this.i++;
      return a;
    }
    if (t.t === 'fn') {
      this.i++;
      // ln^2(x), ln²x: potencia del resultado
      let p: Expr | null = null;
      if (this.isOp('^')) {
        this.i++;
        p = this.atom();
        if (!p) return null;
      }
      let arg: Expr | null;
      if (this.isOp('(')) arg = this.primary();
      else {
        // ln x, sin 2x: argumento corto (número opcional + letra)
        arg = this.atom();
        const n = this.peek();
        if (arg && arg.k === 'num' && n && n.t === 'id' && !n.sp) arg = { k: 'mul', a: arg, b: this.atom()! };
      }
      if (!arg) return null;
      const call: Expr = { k: 'call', fn: t.v, a: arg };
      return p ? { k: 'pow', a: call, b: p } : call;
    }
    return this.atom();
  }
}

// ------------------------------------------------------------------ utilidades de expresiones

const ONE: Expr = { k: 'num', v: 1 };
const isNum = (e: Expr): e is { k: 'num'; v: number } => e.k === 'num';
const isValue = (e: Expr, v: number) => e.k === 'num' && e.v === v;

function ids(e: Expr, out = new Set<string>()): Set<string> {
  if (e.k === 'id') out.add(e.name);
  else if (e.k === 'neg' || e.k === 'call') ids(e.a, out);
  else if ('b' in e) {
    ids(e.a, out);
    ids(e.b, out);
  }
  return out;
}

function mul(a: Expr, b: Expr): Expr {
  if (isValue(a, 1)) return b;
  if (isValue(b, 1)) return a;
  if (isNum(a) && isNum(b)) return { k: 'num', v: a.v * b.v };
  return { k: 'mul', a, b };
}
function neg(a: Expr): Expr {
  if (isNum(a)) return { k: 'num', v: -a.v };
  if (a.k === 'neg') return a.a;
  return { k: 'neg', a };
}
function add(a: Expr, b: Expr): Expr {
  return b.k === 'neg' ? { k: 'sub', a, b: b.a } : { k: 'add', a, b };
}

// ------------------------------------------------------------------ linealidad en los parámetros

/** Términos «parámetro → función base»; la clave '' es la parte sin parámetros. null = no lineal. */
type Lin = Map<string, Expr>;

function merge(x: Lin, y: Lin, sign: 1 | -1): Lin {
  const out = new Map(x);
  for (const [k, b] of y) {
    const bb = sign === 1 ? b : neg(b);
    out.set(k, out.has(k) ? add(out.get(k)!, bb) : bb);
  }
  return out;
}

function lin(e: Expr, P: Set<string>): Lin | null {
  const hasP = (x: Expr) => [...ids(x)].some((n) => P.has(n));
  switch (e.k) {
    case 'num':
    case 'e':
      return new Map([['', e]]);
    case 'id':
      return P.has(e.name) ? new Map([[e.name, ONE]]) : new Map([['', e]]);
    case 'neg': {
      const l = lin(e.a, P);
      return l && new Map([...l].map(([k, b]) => [k, neg(b)]));
    }
    case 'add':
    case 'sub': {
      const l1 = lin(e.a, P);
      const l2 = lin(e.b, P);
      return l1 && l2 && merge(l1, l2, e.k === 'add' ? 1 : -1);
    }
    case 'mul': {
      const l1 = lin(e.a, P);
      const l2 = lin(e.b, P);
      if (!l1 || !l2) return null;
      let out: Lin = new Map();
      for (const [k1, b1] of l1)
        for (const [k2, b2] of l2) {
          if (k1 && k2) return null; // producto de dos parámetros
          out = merge(out, new Map([[k1 || k2, mul(b1, b2)]]), 1);
        }
      return out;
    }
    case 'div': {
      if (hasP(e.b)) return null;
      const l = lin(e.a, P);
      return l && new Map([...l].map(([k, b]) => [k, { k: 'div', a: b, b: e.b } as Expr]));
    }
    case 'pow':
      if (hasP(e.b)) return null;
      if (hasP(e.a)) return isValue(e.b, 1) ? lin(e.a, P) : null;
      return new Map([['', e]]);
    case 'call':
      return hasP(e.a) ? null : new Map([['', e]]);
  }
}

/** ln(modelo) como combinación lineal de θ (θ = p o ln p). null si no se linealiza. */
function logLin(e: Expr, P: Set<string>): Lin | null {
  const hasP = (x: Expr) => [...ids(x)].some((n) => P.has(n));
  if (!hasP(e)) {
    if (isNum(e) && e.v <= 0) return null;
    return new Map([['', { k: 'call', fn: 'ln', a: e }]]);
  }
  switch (e.k) {
    case 'id':
      return new Map([['ln ' + e.name, ONE]]);
    case 'mul': {
      const a = logLin(e.a, P);
      const b = logLin(e.b, P);
      return a && b && merge(a, b, 1);
    }
    case 'div': {
      const a = logLin(e.a, P);
      const b = logLin(e.b, P);
      return a && b && merge(a, b, -1);
    }
    case 'call':
      return e.fn === 'exp' ? lin(e.a, P) : null;
    case 'pow': {
      if (!hasP(e.a)) {
        const l = lin(e.b, P);
        const lnBase: Expr = { k: 'call', fn: 'ln', a: e.a };
        return l && new Map([...l].map(([k, b]) => [k, mul(b, lnBase)]));
      }
      if (e.a.k === 'id' && !hasP(e.b)) return new Map([['ln ' + e.a.name, e.b]]);
      return null;
    }
    default:
      return null;
  }
}

// ------------------------------------------------------------------ plan de ajuste lineal

interface Col {
  key: string; // parámetro, o «ln p» si es linealizado
  basis: Expr;
  s: number; // factor numérico de la base
  k: number; // potencia de z (si es polinomio en z)
}
interface LinPlan {
  family: 'recta' | 'polinomio' | 'poly-transformado' | 'combinacion';
  h?: Expr;
  deg: number;
  polyfit: boolean; // potencias 0..deg sin huecos ⇒ np.polyfit
  cols: Col[];
  offset: Expr | null;
}

function splitFactor(e: Expr): { s: number; core: Expr | null } {
  if (isNum(e)) return { s: e.v, core: null };
  if (e.k === 'neg') {
    const r = splitFactor(e.a);
    return { s: -r.s, core: r.core };
  }
  if (e.k === 'mul') {
    const a = splitFactor(e.a);
    const b = splitFactor(e.b);
    const core = a.core && b.core ? { k: 'mul', a: a.core, b: b.core } as Expr : a.core ?? b.core;
    return { s: a.s * b.s, core };
  }
  if (e.k === 'div') {
    const a = splitFactor(e.a);
    const b = splitFactor(e.b);
    if (!b.core) return { s: a.s / b.s, core: a.core };
    const inv: Expr = { k: 'div', a: ONE, b: b.core };
    return { s: a.s / b.s, core: a.core ? { k: 'mul', a: a.core, b: inv } : inv };
  }
  return { s: 1, core: e };
}

/** core = h^k con k entero positivo. 1/x² → (1/x)². */
function asPower(core: Expr): { h: Expr; k: number } {
  if (core.k === 'pow' && isNum(core.b) && Number.isInteger(core.b.v) && core.b.v !== 0) {
    if (core.b.v > 0) return { h: core.a, k: core.b.v };
    return { h: { k: 'div', a: ONE, b: core.a }, k: -core.b.v };
  }
  if (core.k === 'div' && isValue(core.a, 1)) {
    const inner = asPower(core.b);
    if (inner.k > 1 || inner.h !== core.b) return { h: { k: 'div', a: ONE, b: inner.h }, k: inner.k };
  }
  return { h: core, k: 1 };
}

function planLinear(l: Lin, variable: string): LinPlan | null {
  const offset = l.get('') ?? null;
  const entries = [...l].filter(([k]) => k);
  if (!entries.length) return null;
  const cols: Col[] = entries.map(([key, basis]) => {
    const { s, core } = splitFactor(basis);
    if (!core) return { key, basis, s, k: 0 };
    const { k } = asPower(core);
    return { key, basis, s, k };
  });
  // ¿todas las bases no constantes son potencias de la misma z = h(x)?
  let hKey: string | null = null;
  let h: Expr | undefined;
  let poly = true;
  for (const [i, [, basis]] of entries.entries()) {
    const { core } = splitFactor(basis);
    if (!core) continue;
    const p = asPower(core);
    const key = py(p.h, new Map());
    if (!ids(p.h).has(variable)) poly = false;
    if (hKey === null) {
      hKey = key;
      h = p.h;
    } else if (key !== hKey) poly = false;
    void i;
  }
  const ks = cols.map((c) => c.k);
  if (new Set(ks).size !== ks.length || !h) poly = false;
  if (!poly) return { family: 'combinacion', deg: 0, polyfit: false, cols, offset };
  const deg = Math.max(...ks);
  const contiguous = ks.length === deg + 1;
  const isVar = h!.k === 'id' && h!.name === variable;
  const family = isVar ? (deg === 1 && contiguous ? 'recta' : 'polinomio') : 'poly-transformado';
  return { family, h, deg, polyfit: contiguous, cols, offset };
}

// ------------------------------------------------------------------ escritura (Python y texto)

const NP: Record<string, string> = {
  ln: 'np.log', log10: 'np.log10', log2: 'np.log2', exp: 'np.exp', sqrt: 'np.sqrt', sin: 'np.sin', cos: 'np.cos',
  tan: 'np.tan', sinh: 'np.sinh', cosh: 'np.cosh', tanh: 'np.tanh', arctan: 'np.arctan', arcsin: 'np.arcsin',
  arccos: 'np.arccos', abs: 'np.abs',
};
const PREC: Record<Expr['k'], number> = { add: 1, sub: 1, mul: 2, div: 2, neg: 3, pow: 4, num: 5, id: 5, e: 5, call: 5 };

function fmtNum(v: number): string {
  return Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(12)));
}

/** Expresión NumPy. names: renombrado de identificadores (lambda → lam). */
export function py(e: Expr, names: Map<string, string>): string {
  const wrap = (x: Expr, min: number, strict = false) => {
    const s = py(x, names);
    return PREC[x.k] < min || (strict && PREC[x.k] === min) ? `(${s})` : s;
  };
  switch (e.k) {
    case 'num':
      return fmtNum(e.v);
    case 'id':
      return e.name === 'pi' ? 'np.pi' : e.name === 'e' ? 'np.e' : (names.get(e.name) ?? e.name);
    case 'e':
      return 'np.e';
    case 'neg':
      return '-' + wrap(e.a, 3);
    case 'add':
      return `${wrap(e.a, 1)} + ${wrap(e.b, 1)}`;
    case 'sub':
      return `${wrap(e.a, 1)} - ${wrap(e.b, 1, true)}`;
    case 'mul':
      return `${wrap(e.a, 2)}*${wrap(e.b, 2, true)}`;
    case 'div':
      return `${wrap(e.a, 2)}/${wrap(e.b, 2, true)}`;
    case 'pow':
      return `${wrap(e.a, 5)}**${wrap(e.b, 5)}`;
    case 'call':
      if (e.fn.startsWith('@')) return `${e.fn.slice(1)}(${py(e.a, names)})`;
      return `${NP[e.fn] ?? 'np.' + e.fn}(${py(e.a, names)})`;
  }
}

const SUPS: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Texto legible: a + b·ln(x) + c·ln(x)². */
export function pretty(e: Expr): string {
  const wrap = (x: Expr, min: number, strict = false) => {
    const s = pretty(x);
    return PREC[x.k] < min || (strict && PREC[x.k] === min) ? `(${s})` : s;
  };
  switch (e.k) {
    case 'num':
      return fmtNum(e.v);
    case 'id':
      return GREEK_SYMBOL[e.name] ?? e.name;
    case 'e':
      return 'e';
    case 'neg':
      return '−' + wrap(e.a, 3);
    case 'add':
      return `${wrap(e.a, 1)} + ${wrap(e.b, 1)}`;
    case 'sub':
      return `${wrap(e.a, 1)} − ${wrap(e.b, 1, true)}`;
    case 'mul':
      return `${wrap(e.a, 2)}·${wrap(e.b, 2, true)}`;
    case 'div':
      return `${wrap(e.a, 2)}/${wrap(e.b, 2, true)}`;
    case 'pow':
      if (isNum(e.b) && Number.isInteger(e.b.v)) return wrap(e.a, 5) + String(e.b.v).replace(/./g, (c) => SUPS[c]);
      return `${wrap(e.a, 5)}^${wrap(e.b, 5)}`;
    case 'call':
      if (e.fn === 'exp') return `e^${wrap(e.a, 5)}`;
      if (e.fn === 'sqrt') return `√${wrap(e.a, 5)}`;
      return `${e.fn.replace('@', '')}(${pretty(e.a)})`;
  }
}

// ------------------------------------------------------------------ detección

const PY_KEYWORDS = new Set(['lambda', 'def', 'class', 'in', 'is', 'if', 'or', 'and', 'not', 'for', 'as']);
const pyName = (n: string) => (n === 'lambda' ? 'lam' : PY_KEYWORDS.has(n) ? n + '_' : n);
const TRIGGERS = /^(forma|tipo|modelo|ajusta|ajustar|ajuste|ley|funcion|función|curva)$/;

interface Candidate {
  rhs: Expr;
  lhsName?: string;
  lhsVar?: string;
}

function candidates(text: string): Candidate[] {
  const toks = tokenize(text);
  const out: Candidate[] = [];
  for (let j = 0; j < toks.length; j++) {
    const t = toks[j];
    let start = -1;
    let lhsName: string | undefined;
    let lhsVar: string | undefined;
    if (t.t === 'op' && t.v === '=') {
      // R(x) =   ó   y =
      const a = toks[j - 1];
      if (a?.t === 'op' && a.v === ')' && toks[j - 2]?.t === 'id' && toks[j - 3]?.t === 'op' && toks[j - 3].v === '(' && toks[j - 4]?.t === 'id') {
        lhsName = toks[j - 4].v;
        lhsVar = toks[j - 2].v;
      } else if (a?.t === 'id') lhsName = a.v;
      else continue;
      start = j + 1;
    } else if (t.t === 'word' && TRIGGERS.test(t.v)) {
      start = j + 1;
      if (toks[start]?.t === 'op' && toks[start].v === ':') start++;
    } else continue;
    const p = new Parser(toks, start);
    const rhs = p.expr();
    // «modelo R(x) = …»: lo que sigue a la palabra clave es el lado izquierdo, no el modelo
    const after = toks[p.i];
    if (after?.t === 'op' && after.v === '=') continue;
    if (rhs && p.i - start >= 3) out.push({ rhs, lhsName, lhsVar });
  }
  return out;
}

/** Busca modelos con parámetros en el texto. Devuelve [] si no hay ninguno claro. */
export function detectModels(text: string): DetectedModel[] {
  const out: DetectedModel[] = [];
  const seen = new Set<string>();
  for (const c of candidates(text)) {
    const names = ids(c.rhs);
    const variable = c.lhsVar && names.has(c.lhsVar) ? c.lhsVar : ['x', 't'].find((v) => names.has(v));
    if (!variable) continue;
    // x0, x2, t1…: nodos o valores dados en el enunciado, no parámetros
    const given = [...names].filter((n) => n !== variable && new RegExp(`^${variable}\\d+$`).test(n));
    const params = [...names].filter((n) => n !== variable && !CONSTANTS.has(n) && !given.includes(n));
    if (!params.length || params.length > 8 || (c.lhsName && params.includes(c.lhsName))) continue;
    const key = py(c.rhs, new Map());
    if (seen.has(key)) continue;
    seen.add(key);
    const m = buildModel(c, variable, params, given, [...calls(c.rhs)]);
    if (m) out.push(m);
  }
  return out.slice(0, 2);
}

// ------------------------------------------------------------------ generación de código

function calls(e: Expr, out = new Set<string>()): Set<string> {
  if (e.k === 'call' && e.fn.startsWith('@')) out.add(e.fn.slice(1));
  if (e.k === 'neg' || e.k === 'call') calls(e.a, out);
  else if ('b' in e) {
    calls(e.a, out);
    calls(e.b, out);
  }
  return out;
}

function buildModel(c: Candidate, variable: string, params: string[], given: string[], funcs: string[]): DetectedModel | null {
  const P = new Set(params);
  const response = c.lhsName && !/^[fgFG]$/.test(c.lhsName) ? c.lhsName : 'y';
  const lhs = c.lhsName ? (c.lhsVar ? `${c.lhsName}(${c.lhsVar})` : c.lhsName) : response;
  const formula = `${lhs} = ${pretty(c.rhs)}`;
  const names = new Map(params.map((p) => [p, pyName(p)]));
  const X = variable;
  const used = new Set([X, response, ...params]);
  const T = ['t', 't_eval', 'x_eval'].find((n) => !used.has(n))!;
  const model = py(c.rhs, names);
  const pnames = params.map((p) => names.get(p)!);
  const printParams = `print(${pnames.map((p, i) => `"${i ? ' ' : ''}${p} =", ${p}`).join(', ')})`;
  const setup = [
    'import numpy as np',
    '',
    `${X} = np.array([...], dtype=float)   # <- tus datos de ${X}`,
    `${response} = np.array([...], dtype=float)   # <- tus datos de ${response}`,
    ...given.map((g) => `${g} = ...   # <- valor de ${g} del enunciado`),
    ...funcs.map((f) => `${f} = lambda ${variable}: ...   # <- función ${f}(${variable}) del enunciado`),
  ];
  const evalLine = `${T} = np.array([...], dtype=float)   # <- puntos donde evaluar el modelo`;

  const l = lin(c.rhs, P);
  if (l) {
    const plan = planLinear(l, X);
    if (!plan) return null;
    return linearModel({ formula, variable: X, response, params, names, plan, setup, evalLine, T, model, printParams, logs: false });
  }
  const ll = logLin(c.rhs, P);
  if (ll && validLog(ll, params)) {
    const plan = planLinear(ll, X);
    if (plan) return linearModel({ formula, variable: X, response, params, names, plan, setup, evalLine, T, model, printParams, logs: true });
  }
  // no lineal
  const fit = [
    'from scipy.optimize import curve_fit',
    '',
    `def modelo(${X}, ${pnames.join(', ')}):`,
    `    return ${model}`,
    '',
    `p, _ = curve_fit(modelo, ${X}, ${response}, p0=[${pnames.map(() => '1.0').join(', ')}])   # <- p0: valores iniciales razonables`,
    `${pnames.join(', ')}${pnames.length === 1 ? ',' : ''} = p`,
    printParams,
  ];
  return finish({
    formula, variable: X, response, params, family: 'no-lineal', T, setup, evalLine, fit,
    evalCode: `print(modelo(${T}, *p))`,
    familyLabel: 'no lineal en los parámetros',
    steps: [
      `Hay parámetros dentro de funciones no lineales: no hay ecuaciones normales lineales.`,
      `Escribe el modelo como función de Python def modelo(${X}, ${pnames.join(', ')}).`,
      `Ajusta con curve_fit(modelo, ${X}, ${response}, p0=…); elige p0 mirando una gráfica de los datos.`,
      `Evalúa con modelo(${T}, *p).`,
    ],
    methodId: 'ajuste-no-lineal',
    boosts: { 'ajuste-no-lineal': 12, 'descenso-gradiente': 2 },
    penalize: { 'regresion-lineal': 3, 'ajuste-polinomico': 3, 'ajuste-combinacion-lineal': 3 },
    reason: `El modelo ${formula} no es lineal en los parámetros: ajuste no lineal (curve_fit o minimizar la pérdida).`,
  });
}

function validLog(l: Lin, params: string[]): boolean {
  const keys = [...l.keys()].filter(Boolean);
  return params.every((p) => keys.filter((k) => k === p || k === 'ln ' + p).length === 1);
}

interface LinArgs {
  formula: string;
  variable: string;
  response: string;
  params: string[];
  names: Map<string, string>;
  plan: LinPlan;
  setup: string[];
  evalLine: string;
  T: string;
  model: string;
  printParams: string;
  logs: boolean;
}

function linearModel(a: LinArgs): DetectedModel {
  const { plan, variable: X, response, names, T, logs } = a;
  const colName = (key: string) => (key.startsWith('ln ') ? 'ln_' + names.get(key.slice(3))! : names.get(key)!);
  const fit: string[] = [];
  let Y = response;
  if (logs) {
    fit.push(`Y = np.log(${response})   # linealizar: ln ${response} es lineal en los parámetros (requiere ${response} > 0)`);
    Y = 'Y';
  }
  if (plan.offset) {
    const off = py(plan.offset, names);
    fit.push(`${logs ? 'Y' : 'Yc'} = ${Y} - (${off})   # parte sin parámetros, al otro lado`);
    Y = logs ? 'Y' : 'Yc';
  }
  const back = plan.cols.filter((c) => c.key.startsWith('ln ')).map((c) => `${names.get(c.key.slice(3))} = np.exp(${colName(c.key)})`);
  const thetaLabel = (c: Col) => (c.key.startsWith('ln ') ? `ln ${c.key.slice(3)}` : c.key);
  let familyLabel: string;
  let transform: string | undefined;
  const steps: string[] = [];
  let methodId: string;
  let evalCode: string;
  const sorted = [...plan.cols].sort((p, q) => q.k - p.k);

  if (plan.family !== 'combinacion') {
    const hPy = py(plan.h!, names);
    const isVar = plan.family !== 'poly-transformado';
    const z = isVar ? X : 'z';
    if (!isVar) {
      transform = `z = ${pretty(plan.h!)}`;
      fit.unshift(`z = ${hPy}   # cambio de variable: ${transform}`);
    }
    const polyTxt = [...sorted].reverse().map((c) => `${thetaLabel(c)}${c.k ? '·' + z + (c.k > 1 ? String(c.k).replace(/./g, (d) => SUPS[d]) : '') : ''}`).join(' + ');
    familyLabel =
      plan.family === 'recta' ? (logs ? `recta en ${X}` : 'recta (lineal en los parámetros)')
      : plan.family === 'polinomio' ? `polinomio de grado ${plan.deg}`
      : plan.deg === 1 && plan.cols.length === 1 ? `proporcional a ${transform} (recta por el origen)`
      : plan.deg === 1 ? `recta en ${transform}`
      : `polinomio de grado ${plan.deg} en ${transform}`;
    if (logs) familyLabel = `linealizable: ln ${response} es ${familyLabel}`;
    if (!isVar) steps.push(`Cambio de variable ${transform}: el modelo queda ${logs ? 'ln ' + response : response} = ${polyTxt}, ${plan.deg === 1 ? 'una recta' : 'un polinomio de grado ' + plan.deg} en z.`);
    else if (logs) steps.push(`Toma logaritmos: ln ${response} = ${polyTxt}, ${plan.deg === 1 ? 'una recta' : 'un polinomio'} en ${X}.`);
    if (plan.polyfit) {
      fit.push(`coef = np.polyfit(${z}, ${Y}, ${plan.deg})   # mínimos cuadrados; coeficientes de mayor a menor grado`);
      steps.push(`Ajuste por mínimos cuadrados: coef = np.polyfit(${z}, ${Y}, ${plan.deg}).`);
      const simple = sorted.every((c) => c.s === 1);
      if (simple) {
        const tuple = sorted.map((c) => colName(c.key)).join(', ');
        fit.push(`${tuple} = coef`);
        steps.push(`Extrae los coeficientes (de mayor a menor grado): ${tuple} = coef.`);
      } else {
        for (const c of sorted) fit.push(`${colName(c.key)} = ${c.s === -1 ? '-' : ''}coef[${plan.deg - c.k}]${Math.abs(c.s) !== 1 ? ` / ${fmtNum(c.s)}` : ''}`);
        steps.push('Extrae cada parámetro de su coeficiente (polyfit los da de mayor a menor grado).');
      }
    } else {
      const cols = plan.cols.map((c) => (c.k === 0 ? `np.ones_like(${z})` : c.k === 1 ? z : `${z}**${c.k}`));
      fit.push(`M = np.column_stack([${cols.join(', ')}])   # una columna por parámetro`);
      fit.push(`${plan.cols.map((c) => colName(c.key)).join(', ')}${plan.cols.length === 1 ? ',' : ''} = np.linalg.lstsq(M, ${Y}, rcond=None)[0]`);
      for (const c of plan.cols) if (Math.abs(c.s) !== 1 || c.s === -1) fit.push(`${colName(c.key)} = ${colName(c.key)} / ${fmtNum(c.s)}`);
      steps.push(`Faltan potencias intermedias: monta una columna por potencia de ${z} y usa np.linalg.lstsq (polyfit añadiría coeficientes que el modelo no tiene).`);
    }
    fit.push(...back);
    fit.push(a.printParams);
    if (back.length) steps.push(`Deshaz el logaritmo: ${back.join(', ')}.`);
    if (plan.polyfit && !logs && !plan.offset && sorted.every((c) => c.s === 1)) {
      const zEval = isVar ? T : py(plan.h!, new Map([...names, [X, T]]));
      evalCode = `print(np.polyval(coef, ${zEval}))`;
      steps.push(`Evalúa el modelo en nuevos puntos: np.polyval(coef, ${zEval}).`);
    } else {
      evalCode = `modelo = lambda ${X}: ${a.model}\nprint(modelo(${T}))`;
      steps.push(`Evalúa el modelo con los parámetros obtenidos: modelo(${T}).`);
    }
    methodId = logs ? 'linealizacion' : plan.family === 'recta' ? 'regresion-lineal' : plan.family === 'polinomio' ? (plan.polyfit ? 'ajuste-polinomico' : 'ajuste-combinacion-lineal') : 'ajuste-cambio-variable';
  } else {
    const cols = plan.cols.map((c) => {
      const s = py(c.basis, names);
      return ids(c.basis).size === 0 ? (isValue(c.basis, 1) ? `np.ones_like(${X})` : `${s}*np.ones_like(${X})`) : s;
    });
    familyLabel = logs ? `linealizable: ln ${response} es combinación lineal de funciones` : 'combinación lineal de funciones (lineal en los parámetros)';
    if (logs) steps.push(`Toma logaritmos: ln ${response} es lineal en ${plan.cols.map(thetaLabel).join(', ')}.`);
    steps.push(`Una columna por parámetro con su función base: ${plan.cols.map((c, i) => `${thetaLabel(c)} → ${cols[i]}`).join(', ')}.`);
    fit.push(`M = np.column_stack([${cols.join(', ')}])   # una columna por parámetro: ${plan.cols.map((c) => colName(c.key)).join(', ')}`);
    fit.push(`${plan.cols.map((c) => colName(c.key)).join(', ')}${plan.cols.length === 1 ? ',' : ''} = np.linalg.lstsq(M, ${Y}, rcond=None)[0]   # mínimos cuadrados`);
    steps.push(`Mínimos cuadrados: np.linalg.lstsq(M, ${Y}, rcond=None)[0] (equivale a las ecuaciones normales MᵀM·p = Mᵀ${Y}).`);
    fit.push(...back);
    fit.push(a.printParams);
    if (back.length) steps.push(`Deshaz el logaritmo: ${back.join(', ')}.`);
    evalCode = `modelo = lambda ${X}: ${a.model}\nprint(modelo(${T}))`;
    steps.push(`Evalúa el modelo con los parámetros obtenidos: modelo(${T}).`);
    methodId = logs ? 'linealizacion' : 'ajuste-combinacion-lineal';
  }
  if (logs) steps.push('Esto minimiza el error en ln ' + response + '. Si piden el mínimo error en ' + response + ', usa estos valores como p0 de curve_fit.');

  const boosts: Record<string, number> = { [methodId]: 12 };
  const penalize: Record<string, number> = {};
  if (methodId === 'ajuste-cambio-variable') Object.assign(boosts, { 'ajuste-cambio-variable': 14 }), Object.assign(penalize, { 'regresion-lineal': 2 });
  if (methodId === 'ajuste-combinacion-lineal') Object.assign(penalize, { 'regresion-lineal': 2, 'ajuste-polinomico': 2 });
  if (methodId === 'linealizacion') Object.assign(boosts, { 'ajuste-no-lineal': 4 }), Object.assign(penalize, { 'regresion-lineal': 2, 'ajuste-polinomico': 2 });
  if (methodId === 'ajuste-polinomico') Object.assign(penalize, { 'regresion-lineal': 2 });
  if (methodId === 'regresion-lineal') Object.assign(boosts, { 'ajuste-polinomico': 2 });

  return finish({
    formula: a.formula, variable: X, response, params: a.params, family: logs ? 'linealizable' : plan.family,
    familyLabel, transform, T, setup: a.setup, evalLine: a.evalLine, fit, evalCode, steps, methodId, boosts, penalize,
    reason: `El enunciado da el modelo ${a.formula}: ${familyLabel}.`,
  });
}

function finish(m: {
  formula: string; variable: string; response: string; params: string[]; family: ModelFamily; familyLabel: string;
  transform?: string; T: string; setup: string[]; evalLine: string; fit: string[]; evalCode: string; steps: string[];
  methodId: string; boosts: Record<string, number>; penalize: Record<string, number>; reason: string;
}): DetectedModel {
  const fitCode = m.fit.join('\n') + '\n' + m.evalCode;
  const code = [...m.setup, '', ...m.fit, '', m.evalLine, m.evalCode].join('\n');
  return {
    formula: m.formula, variable: m.variable, response: m.response, params: m.params, family: m.family,
    familyLabel: m.familyLabel, transform: m.transform, steps: m.steps, code, fitCode, evalName: m.T,
    methodId: m.methodId, boosts: m.boosts, penalize: m.penalize, reason: m.reason,
  };
}
