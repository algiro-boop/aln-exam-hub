import { content } from '../data';

export function AboutPage() {
  const n = content.methods.length;
  return (
    <div className="prose about">
      <h1>Cómo funciona y limitaciones</h1>
      <h2>Sin IA en tiempo de ejecución</h2>
      <p>
        La aplicación es estática: no llama a modelos de lenguaje, APIs de IA, servicios de <em>embeddings</em> ni chatbots, y no envía
        lo que escribes a ningún servidor. Tras la primera carga funciona sin conexión.
      </p>
      <p>Las recomendaciones salen de cinco piezas deterministas y auditables (en <code>content/search/</code> y <code>src/search/</code>):</p>
      <ol>
        <li><strong>Índice BM25 precompilado</strong> sobre {n} fichas y {content.recipes.length} recetas; título, alias y palabras clave pesan más que el texto.</li>
        <li><strong>Normalización</strong>: minúsculas, sin tildes, palabras vacías y raíces en español; los identificadores (<code>np.polyfit</code>) se conservan.</li>
        <li><strong>Sinónimos</strong> del lenguaje de los enunciados («distancia recorrida» → integral) y <strong>tolerancia a erratas</strong> (distancia de edición ≤ 2).</li>
        <li><strong>Reglas</strong> (expresiones regulares) que detectan patrones típicos (velocidad → distancia, datos con ruido, «¿cuándo alcanza…?», derivada ≈ 0 con Newton…), suman o restan puntos y explican el motivo.</li>
        <li><strong>Modelos explícitos</strong>: si el enunciado da una fórmula con parámetros (<code>R(x) = a + b·ln(x) + c·(ln x)²</code>), un analizador de expresiones decide si es lineal en los parámetros y en qué variable (<code>z = ln x</code>, <code>1/x</code>, <code>e^(−t)</code>…), si se linealiza con logaritmos o si es no lineal, y genera el código <code>polyfit</code> / <code>lstsq</code> / <code>curve_fit</code> adaptado. Ese modelo tiene prioridad sobre las recomendaciones genéricas, pero solo cuando el texto pide un ajuste.</li>
        <li><strong>Objetivo matemático</strong> de cada apartado (integrar, integrar solo lo que supera un umbral, todos los cruces de un valor, extremo de un modelo o de unos datos, ajustar, comparar…). Fichas y recetas declaran qué objetivos resuelven y se ordenan con la misma medida; cada receta dice qué parte del apartado <strong>no</strong> resuelve. <code>max(f − u, 0)</code> y <code>np.maximum</code> se leen como una operación (parte positiva), no como «optimizar». Si un apartado encadena operaciones, se muestra la plantilla completa de la receta que lo resuelve o, si no hay, un plan por pasos con una ficha para cada uno.</li>
      </ol>
      <p>Los enunciados largos se dividen en ejercicios y apartados; cada apartado se puntúa con su texto más el contexto común (con menos peso).</p>
      <h2>Verificación</h2>
      <ul>
        <li>Todo el código de las fichas (mínimo, manual y ejemplo) y las plantillas de las recetas se ejecuta automáticamente con Python, y la salida mostrada es la salida real.</li>
        <li>El buscador se prueba con paráfrasis de apartados de exámenes de cursos anteriores (Partes 2), comprobando que los métodos esperados salen entre los primeros resultados.</li>
      </ul>
      <h2>Limitaciones (léelas)</h2>
      <ul>
        <li>El buscador <strong>no entiende</strong> el enunciado: reconoce palabras y patrones. Si un apartado usa un vocabulario muy distinto, la recomendación puede fallar; por eso se muestran varias opciones con su justificación y las condiciones para elegir.</li>
        <li>Los objetivos se detectan con patrones de texto: si la redacción no los nombra, la receta puede no aparecer o aparecer sin indicar qué falta. La comprobación de datos que suben y bajan solo lee listas entre corchetes.</li>
        <li>Las referencias a apartados («(a)», «2b)»…) se detectan al inicio de línea. Si pegas el texto sin saltos de línea, se analiza como un único bloque.</li>
        <li>No cubre el <strong>Tema 4</strong> (sistemas lineales: LU, Cholesky, Jacobi, Gauss-Seidel, gradiente conjugado…): se avisa cuando se detecta.</li>
        <li>Las referencias a exámenes indican dónde aparece un patrón; no se reproducen enunciados ni material docente.</li>
        <li>Técnicas marcadas como <em>extra</em> no se vieron en clase (aparecen descritas en algún enunciado).</li>
        <li>Los datos de los ejemplos son inventados; adapta siempre las variables marcadas con <code># &lt;-</code>.</li>
        <li>Favoritos, visitas e historial se guardan solo en este navegador.</li>
      </ul>
      <p className="small muted">Contenido compilado el {content.builtAt}.</p>
    </div>
  );
}
