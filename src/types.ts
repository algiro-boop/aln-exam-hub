// Tipos compartidos entre el script de compilación (scripts/build-content.ts)
// y la aplicación. Todo el contenido se precompila: en tiempo de ejecución
// no se analiza Markdown ni se llama a ningún servicio externo.

export type Segment =
  | { type: 'html'; html: string }
  | { type: 'code'; lang: string; tag: string; code: string; html: string };

export interface Section {
  key: string; // clave normalizada (p. ej. "cuando-utilizarlo")
  title: string; // título visible
  segments: Segment[];
}

export type DocKind = 'method' | 'recipe';

export interface MethodDoc {
  kind: 'method';
  id: string;
  title: string;
  tema: number; // 1, 2, 3 o 5
  bloque: string; // Interpolación, Ajuste, Raíces...
  summary: string; // una frase
  chooseIf: string; // «elige este si…» (para desambiguar)
  aliases: string[];
  tags: string[];
  keywords: string[];
  functions: string[]; // funciones Python relacionadas
  needs: string[]; // datos que necesita
  conditions: string[]; // condiciones que deben cumplirse
  solves: string[]; // qué apartados típicos resuelve
  simpler: string[]; // ids de alternativas más sencillas
  alternatives: string[]; // ids de alternativas
  related: string[]; // ids relacionados
  exams: string[]; // apariciones en exámenes (referencia, sin enunciado)
  goals: string[]; // objetivos que resuelve (content/search/goals.yaml)
  source: string; // referencia a los apuntes
  priority: number; // 1 = aparece mucho en examen, 3 = poco
  extra?: string; // nota si es técnica adicional fuera del temario
  sections: Section[];
  placeholders: string[]; // líneas marcadas con «# <-» en el código mínimo/manual
  minimalCode: string; // código mínimo (para copiar desde recomendaciones)
  pitfalls: string[]; // problemas frecuentes (texto plano) para resúmenes
}

export interface RecipeStep {
  title: string;
  method?: string; // id de ficha
  html: string; // explicación renderizada
  code: string; // código del paso
  codeHtml: string;
}

export interface RecipeDoc {
  kind: 'recipe';
  id: string;
  title: string;
  temas: number[];
  summary: string;
  chooseIf: string;
  aliases: string[];
  tags: string[];
  keywords: string[];
  exams: string[];
  goals: string[]; // objetivos que resuelve
  pipeline: string; // «Datos → ajustar → derivar → …»
  intro: string; // HTML
  steps: RecipeStep[];
  fullCode: string;
  fullCodeHtml: string;
  notes: string; // HTML (errores, variantes)
  expected?: string; // salida esperada de la plantilla completa (verificada en tests)
  expectedApprox?: boolean; // depende de la plataforma: se compara por orden de magnitud
}

export interface PyFunction {
  name: string;
  module: string;
  signature: string;
  description: string;
  methods: string[];
  notes?: string;
  tema: number;
}

export interface Content {
  methods: MethodDoc[];
  recipes: RecipeDoc[];
  functions: PyFunction[];
  builtAt: string;
}

// ---------- Índice de búsqueda precalculado ----------

export interface IndexDoc {
  id: string;
  kind: DocKind;
  len: number; // longitud ponderada del documento
  tf: Record<string, number>; // frecuencias ponderadas por campo
  prio: number; // 1 = muy frecuente en examen … 3 = poco (desempata)
  goals: string[]; // objetivos matemáticos que resuelve (content/search/goals.yaml)
  simpler?: string[]; // fichas más sencillas (solo métodos)
  uses?: string[]; // fichas que usa (solo recetas)
}

export interface SynonymEntry {
  phrase: string[]; // secuencia de raíces normalizadas
  expand: string[]; // raíces añadidas a la consulta
  label: string; // frase original (para explicar)
}

export interface Rule {
  id: string;
  all: string[]; // expresiones regulares (texto normalizado) que deben aparecer todas
  any?: string[]; // al menos una
  none?: string[]; // ninguna
  boost?: Record<string, number>; // id → puntos
  penalize?: Record<string, number>; // id → puntos a restar
  reason: string; // explicación visible
  feature?: string; // etiqueta «detectado: …»
  warn?: string[]; // fichas a las que se añade el motivo como aviso, sin cambiar la puntuación
}

export interface SearchIndex {
  docs: IndexDoc[];
  df: Record<string, number>;
  avgLen: number;
  vocab: string[];
  synonyms: SynonymEntry[];
  rules: Rule[];
  goals: Goal[];
}

/** Objetivo matemático de un apartado (integrar, todos los cruces, extremo de un modelo…). */
export interface Goal {
  id: string;
  label: string;
  all: string[];
  any?: string[];
  none?: string[];
}
