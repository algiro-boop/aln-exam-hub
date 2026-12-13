// Casos de validación del buscador.
// Cada texto es una PARÁFRASIS propia de un apartado de examen (no reproduce el enunciado original):
// describe la tarea con otras palabras y otros datos. «expect» lista fichas/recetas que deben
// aparecer entre los «top» primeros resultados (de cualquier tipo, salvo kind indicado).
// known: fallo conocido y documentado (no rompe los tests; aparece en el informe).

export interface Case {
  id: string;
  source: string; // de qué examen procede el patrón (referencia)
  text: string;
  expect: { id: string; top: number }[];
  outOfScope?: boolean;
  known?: string;
}

export const CASES: Case[] = [
  // ------------------------------------------------------------------ T1
  {
    id: 't1-primos-consecutivos',
    source: 'Primer parcial 22-23 · Ej.1',
    text: 'Dado un entero n hay que hallar el mayor producto de dos primos consecutivos que no supere n. Debe responder en tiempo razonable incluso para n del orden de 10^16. Explica las decisiones de diseño.',
    expect: [{ id: 'primos-criba', top: 1 }, { id: 'reducir-espacio-busqueda', top: 5 }],
  },
  {
    id: 't1-digitos-pares',
    source: 'Primer parcial 23-24 · Ej.1',
    text: 'Un entero es «todo par» si cada uno de sus dígitos es par. Una calculadora solo tiene botones +1 y -1. Calcula el mínimo número de pulsaciones para convertir N en un número todo par, con N hasta 1e16.',
    expect: [{ id: 'digitos-y-particiones', top: 1 }],
  },
  {
    id: 't1-cuadratica-primos',
    source: 'Primer parcial 24-25 · Prob.1',
    text: 'Considera polinomios n^2 + a n + b con coeficientes acotados por m. Busca los coeficientes que producen la racha más larga de valores primos para n = 0, 1, 2... con m = 5000 en menos de 25 segundos.',
    expect: [{ id: 'primos-criba', top: 1 }, { id: 'reducir-espacio-busqueda', top: 4 }],
  },
  {
    id: 't1-numeros-z',
    source: 'Primer parcial 25-26 · Ej.1',
    text: 'Queremos sumar todos los cuadrados perfectos menores que N cuya raíz cuadrada se obtiene cortando su representación decimal en varias partes y sumando los trozos. ¿Por qué no conviene comprobar todos los números? Usa que la suma de dígitos conserva el resto módulo 9.',
    expect: [{ id: 'reducir-espacio-busqueda', top: 2 }, { id: 'digitos-y-particiones', top: 3 }],
  },
  {
    id: 't1-balance',
    source: 'Simulacro parcial 1 2026-27 · Ej.1',
    text: 'Tenemos la ganancia o pérdida diaria de una tienda durante n días. Cuenta cuántos periodos de días seguidos suman exactamente K. La lista puede tener un millón de elementos.',
    expect: [{ id: 'sumas-prefijas', top: 1 }],
  },
  // ------------------------------------------------------------------ T2
  {
    id: 't2-error-resta',
    source: 'Primer parcial 24-25 · Ej.2a',
    text: 'Se han medido x e y con ciertos errores absolutos y se calcula z = x - y. ¿El error de z es la resta de los errores, la media o qué?',
    expect: [{ id: 'propagacion-errores', top: 1 }],
  },
  {
    id: 't2-redondeo-df',
    source: 'Primer parcial 24-25 · Ej.2c',
    text: 'Suponiendo que f se evalúa con error relativo épsilon, acota el error de redondeo de la fórmula atrasada de orden 2 para la derivada y razona qué paso h minimiza el error total entre truncamiento y redondeo.',
    expect: [{ id: 'truncamiento-redondeo', top: 2 }, { id: 'df-adelantadas-atrasadas', top: 5 }],
  },
  {
    id: 't2-cuadratica',
    source: 'Final junio 25-26 · Ej.1',
    text: 'Las dos soluciones de a x^2 + b x + c = 0 calculadas con la fórmula de siempre pierden cifras cuando b es enorme comparado con a y c. Compara la versión naive con una versión estable.',
    expect: [{ id: 'cancelacion-catastrofica', top: 1 }],
  },
  {
    id: 't2-vandermonde',
    source: 'Primer parcial 25-26 · Ej.2',
    text: 'Obtén los coeficientes del polinomio interpolador planteando el sistema lineal con la matriz de Vandermonde y analiza cómo crece su número de condición al aumentar el número de puntos.',
    expect: [{ id: 'vandermonde', top: 2 }, { id: 'condicionamiento-matriz', top: 4 }],
  },
  {
    id: 't2-ieee',
    source: 'Teoría T2',
    text: 'Escribe la representación en doble precisión de -6.25: bit de signo, exponente con sesgo 1023 y mantisa.',
    expect: [{ id: 'coma-flotante', top: 1 }],
  },
  {
    id: 't2-error-relativo-max',
    source: 'Tercer parcial 22-23 · Ej.1',
    text: 'Compara la solución numérica con la exacta y determina el mayor n para el que el error relativo máximo en los nodos es menor que 1e-6.',
    expect: [{ id: 'error-absoluto-relativo', top: 2 }],
  },
  // ------------------------------------------------------------------ T3: derivación
  {
    id: 't3-nodos-fantasma',
    source: 'Primer parcial 22-23 · Ej.2',
    text: 'Una tabla de valores con paso 0.1 en [0, 1]. ¿Qué ocurre al usar diferencias finitas centradas en los extremos de la malla? Añade nodos fantasma a cada lado interpolando para poder derivar en todos los nodos.',
    expect: [{ id: 'df-adelantadas-atrasadas', top: 2 }],
  },
  {
    id: 't3-edo',
    source: 'Primer parcial 23-24 · Ej.2',
    text: "Resuelve numéricamente f''(x) = 3 - x en [0, 1] con f(0) = 2 y f'(0) = 0 discretizando con diferencias finitas centradas y estudia el error al reducir h.",
    expect: [{ id: 'edo-diferencias-finitas', top: 1 }],
  },
  {
    id: 't3-modulo-tangente',
    source: 'Simulacro parcial 2 2026-27 · Ej.1',
    text: 'Con datos de tensión frente a deformación de un material, se sabe que la pendiente dσ/dε cumple a + b σ. Determina a y b.',
    expect: [{ id: 'ley-lineal-magnitudes-derivadas', top: 2 }, { id: 'regresion-lineal', top: 4 }],
  },
  {
    id: 't3-derivar-ruido',
    source: 'Final enero 24-25 · Ej.2a',
    text: 'Los datos experimentales tienen bastante ruido y necesito la derivada en varios puntos. Primero calcula la mediana por subintervalos y después deriva.',
    expect: [{ id: 'derivar-datos-ruido', top: 3 }, { id: 'ajuste-por-tramos', top: 4 }],
  },
  {
    id: 't3-velocidad',
    source: 'Patrón T3',
    text: 'Se ha medido la velocidad de un coche cada pocos segundos. Calcula la distancia recorrida y la aceleración en t = 5 s.',
    expect: [{ id: 'velocidad-posicion-aceleracion', top: 1 }, { id: 'trapecio', top: 5 }, { id: 'derivar-tabla', top: 6 }],
  },
  {
    id: 't3-posicion',
    source: 'Patrón T3',
    text: 'Tenemos la posición de un móvil en varios instantes. Estima su velocidad y su aceleración en un instante intermedio que no coincide con ningún nodo.',
    expect: [{ id: 'derivar-interpolante', top: 3 }, { id: 'derivar-tabla', top: 4 }],
  },
  // ------------------------------------------------------------------ T3: integración
  {
    id: 't3-richardson',
    source: 'Simulacro parcial 2 2026-27 · Ej.2',
    text: 'Calcula la integral con el trapecio para h y h/2, combínalos con extrapolación de Richardson y construye la tabla de Romberg.',
    expect: [{ id: 'richardson', top: 3 }, { id: 'romberg', top: 3 }],
  },
  {
    id: 't3-integral-ley',
    source: 'Parcial 3 22-23 · Ej.3',
    text: 'Se mide r(t). Se sabe que la integral de r entre 0 y t es igual a a + b r. Estima a y b a partir de los datos.',
    expect: [{ id: 'integral-acumulada', top: 3 }, { id: 'regresion-lineal', top: 5 }],
  },
  {
    id: 't3-gauss',
    source: 'Final junio 25-26 · Ej.3',
    text: 'Obtén la regla de cuadratura de Gauss-Legendre con 2 nodos imponiendo que integre exactamente los monomios, generalízala a n nodos y compárala con Simpson.',
    expect: [{ id: 'gauss-legendre', top: 1 }],
  },
  {
    id: 't3-impropia',
    source: 'Patrón T3',
    text: 'Calcula la integral de 0 a infinito de una función que decae exponencialmente.',
    expect: [{ id: 'integrales-impropias', top: 1 }],
  },
  // ------------------------------------------------------------------ T3: interpolación y ajuste
  {
    id: 't3-hermite',
    source: 'Final junio 25-26 · Ej.2',
    text: 'Interpola la trayectoria de un robot conociendo en cada instante sus posiciones y velocidades con Hermite a trozos y compara el error con el polinomio global.',
    expect: [{ id: 'hermite-a-trozos', top: 2 }],
  },
  {
    id: 't3-newton-interp',
    source: 'Parcial 2 23-24 · Ej.1',
    text: 'La interpolación de Newton tiene dos fases: calcular los coeficientes con diferencias divididas y evaluar el polinomio. Programa ambas y mide su tiempo.',
    expect: [{ id: 'newton-diferencias-divididas', top: 1 }],
  },
  {
    id: 't3-runge',
    source: 'Primer parcial 25-26 · Ej.2',
    text: 'Interpola 1/(1+25x^2) con nodos equiespaciados y con nodos de Chebyshev y compara el error máximo cuando crece el número de nodos.',
    expect: [{ id: 'runge-chebyshev', top: 1 }],
  },
  {
    id: 't3-base-log',
    source: 'Final enero 24-25 · Ej.2b',
    text: 'Ajusta por mínimos cuadrados una combinación de 1, log x, log^2 x y log^3 x planteando las ecuaciones normales, y deriva el modelo analíticamente.',
    expect: [{ id: 'ajuste-combinacion-lineal', top: 1 }],
  },
  {
    id: 't3-gradiente',
    source: 'Parcial 2 25-26 · Ej.2',
    text: 'Ajusta y = a cos(b x + 1) - 1/5 minimizando el error cuadrático medio con descenso de gradiente, calculando el gradiente con diferencias centradas y una tasa de aprendizaje alpha.',
    expect: [{ id: 'descenso-gradiente', top: 2 }, { id: 'ajuste-no-lineal', top: 4 }],
  },
  {
    id: 't3-serrucho',
    source: 'Parcial 3 25-26 · Ej.1',
    text: 'La señal medida tiene forma de diente de sierra con caídas bruscas. Detecta automáticamente las discontinuidades, calcula la pendiente de cada segmento y el área total.',
    expect: [{ id: 'ajuste-por-tramos', top: 2 }],
  },
  {
    id: 't3-elegir-metodo',
    source: 'Final junio 22-23 · Ej.3',
    text: 'Para cada uno de cuatro conjuntos de datos indica qué método de ajuste o interpolación utilizarías y por qué.',
    expect: [{ id: 'calidad-ajuste', top: 1 }],
  },
  {
    id: 't3-datos-masivos',
    source: 'Final enero 23-24 · Ej.1',
    text: 'Hay 200 datos de una encuesta muy dispersos. Reduce la base de datos promediando por subintervalos y obtén una función que represente la tendencia.',
    expect: [{ id: 'ajuste-por-tramos', top: 2 }],
  },
  {
    id: 't3-exponencial',
    source: 'Final enero 25-26 · Ej.2c',
    text: 'Ajusta A e^(-λ t) a unos datos: para λ fijo el A óptimo tiene fórmula cerrada; minimiza la pérdida resultante S*(λ) con el método de la secante.',
    expect: [{ id: 'ajuste-no-lineal', top: 3 }, { id: 'ajuste-exponencial-concentrado', top: 3 }],
  },
  // ------------------------------------------------------------------ T5
  {
    id: 't5-jfs',
    source: 'Final junio 22-23 · Ej.1',
    text: 'Una función solo se conoce en los puntos de una malla y tiene una raíz cerca de 1. ¿Por qué no puede usarse Newton directamente? Programa una variante que aproxime la derivada con diferencias centradas y trabaje sobre los nodos.',
    expect: [{ id: 'raiz-de-datos', top: 1 }],
  },
  {
    id: 't5-marouane',
    source: 'Final enero 23-24 · Ej.2',
    text: 'Variante de la secante que solo arrastra una estimación: desde x0 calcula x0 + f(x0)/2 y corta la secante por esos dos puntos con el eje. Añade un interruptor que detecte si no converge y devuelva None.',
    expect: [{ id: 'newton-sin-derivada', top: 1 }],
  },
  {
    id: 't5-newton-seguro',
    source: 'Tercer parcial 22-23 · Ej.2',
    text: 'Programa Newton-Raphson de forma segura: la raíz está acotada en (a, b), se empieza en el punto medio y si un paso se sale de las cotas se sustituye por bisección.',
    expect: [{ id: 'newton-seguro', top: 1 }],
  },
  {
    id: 't5-optimo-datos',
    source: 'Tercer parcial 23-24 · Ej.1',
    text: 'Un conjunto de puntos define implícitamente una función; encuentra su mínimo aplicando Newton-Raphson a la derivada, aproximando las derivadas con los datos.',
    expect: [{ id: 'newton-optimizacion', top: 2 }, { id: 'optimo-datos-discretos', top: 3 }],
  },
  {
    id: 't5-busqueda-interna',
    source: 'Tercer parcial 24-25 · Ej.2',
    text: 'Para minimizar en [a, b] evalúa la función en dos puntos interiores elegidos al azar; si f(x1) > f(x2) el mínimo queda a la derecha de x1 y si no a la izquierda de x2.',
    expect: [{ id: 'seccion-aurea', top: 1 }],
  },
  {
    id: 't5-optimizacion',
    source: 'Final enero 25-26 · Ej.2',
    text: "Minimizar f equivale a buscar una raíz de f'. Implementa Newton para optimización con f' y f'' y la secante sobre f', y estima el orden de convergencia de cada uno.",
    expect: [{ id: 'newton-optimizacion', top: 2 }, { id: 'secante-optimizacion', top: 3 }, { id: 'orden-convergencia', top: 5 }],
  },
  {
    id: 't5-multiples',
    source: 'Final junio 25-26 · Ej.4',
    text: 'Con f(x) = (x-2)^3 Newton converge muy despacio. Mide la razón entre errores consecutivos, deduce la multiplicidad y acelera aplicando Newton a u = f/f\'.',
    expect: [{ id: 'newton-raices-multiples', top: 1 }],
  },
  {
    id: 't5-parabolica',
    source: 'Tercer parcial 25-26 · Ej.2',
    text: 'Implementa la búsqueda parabólica: con tres aproximaciones se construye la parábola que pasa por ellas y se toma su raíz más próxima, generalizando la secante.',
    expect: [{ id: 'busqueda-parabolica', top: 1 }],
  },
  {
    id: 't5-regula-falsi',
    source: 'Simulacro parcial 1 2026-27 · Ej.2',
    text: 'Aplica regula falsi a x^10 - 1 en [0, 1.3] y explica por qué uno de los extremos no se mueve. Programa una variante que divide por gamma el valor guardado en el extremo conservado y compara iteraciones con bisección.',
    expect: [{ id: 'regula-falsi', top: 1 }],
  },
  {
    id: 't5-todas',
    source: 'Patrón T5',
    text: 'Encuentra todas las raíces de sin(3x) - x/2 en el intervalo [-3, 3].',
    expect: [{ id: 'busqueda-incremental', top: 2 }],
  },
  {
    id: 't5-cuando',
    source: 'Patrón T3/T5',
    text: 'A partir de la tabla de niveles del depósito, ¿en qué instante alcanza los 500 litros?',
    expect: [{ id: 'interpolacion-inversa', top: 3 }, { id: 'raiz-de-datos', top: 4 }],
  },
  {
    id: 't5-derivada-cero',
    source: 'Patrón T5',
    text: 'Al aplicar Newton la derivada se hace casi cero cerca del valor inicial y las iteraciones se disparan.',
    expect: [{ id: 'newton-seguro', top: 2 }],
  },
  // ------------------------------------------------------------------ fuera de alcance
  {
    id: 'tema4',
    source: 'Final enero 25-26 · Ej.1 (Tema 4)',
    text: 'Implementa el gradiente conjugado precondicionado con SSOR para resolver un sistema de ecuaciones lineales.',
    expect: [],
    outOfScope: true,
  },
];

/** Enunciado con varios apartados (paráfrasis) para probar la división y las recomendaciones por apartado. */
export const MULTIPART = `Ejercicio 1 (3 puntos)
Se registra la velocidad de un dron cada 0.5 s durante 10 s; los datos están en la lista v.

(a) Calcula la distancia total recorrida.
(b) Estima la aceleración en cada instante de la tabla.
(c) ¿En qué instante alcanza el dron una velocidad de 8 m/s?

Ejercicio 2 (2 puntos)
Considera f(x) = x^3 - 2x - 5.
a) Encuentra su raíz con el método de la secante.
b) Estima el orden de convergencia.`;

export const MULTIPART_EXPECT: { label: RegExp; id: string; top: number }[] = [
  { label: /Ej\. 1 · \(a\)/, id: 'trapecio', top: 4 },
  { label: /Ej\. 1 · \(b\)/, id: 'derivar-tabla', top: 3 },
  { label: /Ej\. 1 · \(c\)/, id: 'interpolacion-inversa', top: 3 },
  { label: /Ej\. 2 · \(a\)/, id: 'secante', top: 1 },
  { label: /Ej\. 2 · \(b\)/, id: 'orden-convergencia', top: 1 },
];
