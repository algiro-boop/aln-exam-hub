// Normalización de texto en español para el buscador.
// Se usa igual al compilar el índice y al buscar, de modo que ambos lados
// producen exactamente las mismas raíces.

const STOPWORDS = new Set(
  `a al algo algun alguna algunas alguno algunos ante antes aqui asi aun cada como con contra cual cuales cuando cuanto de del desde donde dos e el ella ellas ello ellos en entre era eran es esa esas ese eso esos esta estan estas este esto estos fue fueron ha han hasta hay la las le les lo los mas me mi mis mismo mucho muy nada ni no nos o os otra otras otro otros para pero poco por porque que quien se sea segun ser si sido sin sobre solo su sus tal tambien te tiene tienen todo todos tu tus un una unas uno unos usa usar usando utiliza utilizando y ya yo vez veces cual cuyo puede pueden debe deben hace hacer haz siguiente siguientes dado dada dados dadas valor valores calcula calcular obtener obten determina determinar implementa implementar programa programar funcion funciones python codigo puntos punto apartado ejercicio pregunta respuesta comenta comentar justifica justificar explica explicar resultado resultados the of and to in is for on with`.split(
    /\s+/,
  ),
);

// Palabras que NO deben eliminarse aunque parezcan vacías: aquí «punto(s)»
// sí se elimina (aparece en «[0.5 puntos]»), pero «nodos» no.

export function stripAccents(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Minúsculas, sin tildes, conservando «.» y «_» dentro de identificadores. */
export function normalize(s: string): string {
  return stripAccents(s.toLowerCase())
    .replace(/[’'`´]/g, ' ')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/∫/g, ' integral ')
    .replace(/\\int(?![a-z])/g, ' integral ');
}

const SUFFIXES = [
  'amientos', 'imientos', 'aciones', 'iciones', 'amiento', 'imiento', 'adoras', 'adores', 'ancias',
  'idades', 'mente', 'acion', 'icion', 'ancia', 'adora', 'ador', 'idad', 'ible', 'able', 'ivas', 'ivos',
  'ados', 'idas', 'idos', 'adas', 'ando', 'iendo', 'ante', 'ales', 'iva', 'ivo', 'ado', 'ida', 'ido',
  'ada', 'ar', 'er', 'ir', 'al', 'es', 'as', 'os', 'a', 'o', 'e', 's',
];

/** Raíz ligera en español. No toca identificadores (np.polyfit, leggauss…). */
export function stem(w: string): string {
  if (/[._0-9]/.test(w) || w.length <= 4) return w;
  for (const suf of SUFFIXES) {
    if (w.endsWith(suf) && w.length - suf.length >= 4) {
      return w.slice(0, w.length - suf.length);
    }
  }
  return w;
}

/** Tokens normalizados (sin raíz). Mantiene identificadores como np.polyfit. */
export function rawTokens(s: string): string[] {
  const n = normalize(s);
  const out: string[] = [];
  const re = /[a-z0-9_]+(?:\.[a-z_][a-z0-9_]*)*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(n))) {
    let t = m[0];
    // «np.linalg.solve» también aporta «solve» y «linalg» por separado
    if (t.includes('.')) {
      out.push(t);
      for (const part of t.split('.')) if (part.length > 1 && part !== 'np' && part !== 'sp') out.push(part);
      continue;
    }
    if (/^\d+$/.test(t)) continue; // números sueltos no aportan
    if (t.length < 2) continue;
    out.push(t);
  }
  return out;
}

/** Tokens con raíz y sin palabras vacías: los que entran en el índice. */
export function tokens(s: string): string[] {
  return rawTokens(s)
    .filter((t) => !STOPWORDS.has(t))
    .map(stem);
}

/** Distancia de Damerau-Levenshtein (transposiciones adyacentes) acotada. */
export function editDistance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    d[i] = [i];
  }
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, d[i - 2][j - 2] + 1);
      }
      d[i][j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}
