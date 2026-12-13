// Casos «de control»: redactados DESPUÉS de ajustar las reglas y no usados para afinarlas.
// Miden la generalización del buscador. Su resultado se documenta tal cual (ver docs/VALIDACION.md).
import type { Case } from './cases';

export const HOLDOUT: Case[] = [
  { id: 'h-caudal', source: 'control', text: 'Un caudalímetro da litros por minuto cada 5 minutos durante una hora. ¿Cuántos litros han pasado en total?', expect: [{ id: 'trapecio', top: 3 }] },
  { id: 'h-temperatura-pico', source: 'control', text: 'Con las temperaturas registradas cada hora, estima a qué hora se alcanzó la temperatura más alta del día.', expect: [{ id: 'optimo-datos-discretos', top: 3 }] },
  { id: 'h-poblacion', source: 'control', text: 'La población de bacterias crece como P0 e^{kt}. A partir de los recuentos estima P0 y k tomando logaritmos.', expect: [{ id: 'linealizacion', top: 2 }] },
  { id: 'h-coseno', source: 'control', text: 'Resuelve cos(x) = x con un error menor que 1e-10 partiendo de x0 = 1.', expect: [{ id: 'newton-raphson', top: 3 }] },
  { id: 'h-bisección-iter', source: 'control', text: '¿Cuántas iteraciones necesita la bisección en [0, 2] para garantizar un error menor que 1e-8?', expect: [{ id: 'biseccion', top: 1 }] },
  { id: 'h-pendiente-curva', source: 'control', text: 'Tengo puntos de una curva medida en el laboratorio y necesito la pendiente en x = 2.37, que no es uno de los puntos.', expect: [{ id: 'derivar-interpolante', top: 3 }] },
  { id: 'h-error-simpson', source: 'control', text: 'Comprueba que al dividir el paso por dos el error de Simpson baja unas 16 veces.', expect: [{ id: 'simpson', top: 2 }] },
  { id: 'h-overflow', source: 'control', text: '¿Por qué 1e308 * 10 da inf en Python y cuál es el menor número positivo representable?', expect: [{ id: 'coma-flotante', top: 3 }] },
  { id: 'h-suma-orden', source: 'control', text: 'Sumar muchos números pequeños a uno grande pierde precisión; ¿importa el orden en que se suman?', expect: [{ id: 'estabilidad-algoritmos', top: 3 }] },
  { id: 'h-cuenta-divisores', source: 'control', text: 'Calcula cuántos divisores tiene cada número hasta un millón de forma eficiente.', expect: [{ id: 'primos-criba', top: 3 }] },
  { id: 'h-memo', source: 'control', text: 'La función recursiva repite muchas veces los mismos cálculos y tarda muchísimo; guarda los resultados ya calculados.', expect: [{ id: 'memoizacion-dp', top: 1 }] },
  { id: 'h-buscar-ordenada', source: 'control', text: 'En una lista ordenada de diez millones de números, encuentra la primera posición cuyo valor supera un umbral.', expect: [{ id: 'busqueda-binaria', top: 2 }] },
  { id: 'h-curva-suave', source: 'control', text: 'Quiero una curva suave que pase exactamente por 30 puntos de una trayectoria sin oscilaciones en los bordes.', expect: [{ id: 'spline-cubico', top: 2 }] },
  { id: 'h-recta', source: 'control', text: 'Calcula la recta que mejor se aproxima a los datos y su coeficiente de determinación.', expect: [{ id: 'regresion-lineal', top: 2 }] },
  { id: 'h-minimo-sin-derivada', source: 'control', text: 'Minimiza una función unimodal en [1, 4] sin calcular derivadas, reduciendo el intervalo en cada paso.', expect: [{ id: 'seccion-aurea', top: 2 }] },
  { id: 'h-orden-df', source: 'control', text: 'Haz una gráfica log-log del error de la derivada frente a h y deduce el orden de la fórmula.', expect: [{ id: 'orden-convergencia', top: 3 }] },
  { id: 'h-tiempo', source: 'control', text: 'Mide cuánto tarda tu función para n = 10^3, 10^4 y 10^5 y deduce su complejidad.', expect: [{ id: 'medir-tiempo-complejidad', top: 1 }] },
  { id: 'h-binario', source: 'control', text: 'Pasa 0.1 a binario y explica por qué 0.1 + 0.2 no es exactamente 0.3.', expect: [{ id: 'conversion-binaria', top: 2 }] },
  { id: 'h-relativo', source: 'control', text: 'La medida real es 2.5 cm y obtuvimos 2.47 cm. Da el error absoluto y el relativo en porcentaje.', expect: [{ id: 'error-absoluto-relativo', top: 1 }] },
  { id: 'h-integral-gauss', source: 'control', text: 'Integra e^{-x^2} entre -1 y 1 con la mayor precisión posible usando pocas evaluaciones de la función.', expect: [{ id: 'gauss-legendre', top: 3 }] },
];

// Segunda tanda de control: escrita tras afinar con HOLDOUT y evaluada SIN retocar nada después.
export const HOLDOUT2: Case[] = [
  { id: 'h2-agua-deposito', source: 'control 2', text: 'Un depósito recibe agua a un ritmo variable medido cada 10 minutos. ¿Qué volumen ha entrado en 2 horas?', expect: [{ id: 'trapecio', top: 3 }] },
  { id: 'h2-frenada', source: 'control 2', text: 'Se conoce la posición de un coche al frenar cada 0.2 s. Calcula su desaceleración.', expect: [{ id: 'derivar-tabla', top: 3 }] },
  { id: 'h2-polinomio-grado', source: 'control 2', text: 'Ajusta un polinomio de grado 3 a 50 puntos con ruido y compara el error con el de grado 5.', expect: [{ id: 'ajuste-polinomico', top: 2 }] },
  { id: 'h2-x-e', source: 'control 2', text: 'Encuentra x tal que x e^x = 2 con el método de Newton.', expect: [{ id: 'newton-raphson', top: 2 }] },
  { id: 'h2-intervalo-raiz', source: 'control 2', text: 'La función cambia de signo entre 1 y 2. Aproxima la raíz garantizando la convergencia aunque sea lenta.', expect: [{ id: 'biseccion', top: 2 }] },
  { id: 'h2-interp-tabla', source: 'control 2', text: 'Con la tabla de densidad del agua a distintas temperaturas, estima la densidad a 23.5 grados.', expect: [{ id: 'interpolacion-lineal', top: 4 }] },
  { id: 'h2-error-trapecio', source: 'control 2', text: '¿Cuántos subintervalos necesito en la regla del trapecio para que el error sea menor que 1e-6?', expect: [{ id: 'trapecio', top: 2 }] },
  { id: 'h2-overflow-factorial', source: 'control 2', text: 'Calcular n!/(n-k)! directamente desborda para n grande. Reescribe el cálculo para evitarlo.', expect: [{ id: 'estabilidad-algoritmos', top: 4 }] },
  { id: 'h2-ritmo-cardiaco', source: 'control 2', text: 'La señal de un pulsómetro tiene mucho ruido; estima la tendencia general con una curva sencilla.', expect: [{ id: 'ajuste-polinomico', top: 4 }] },
  { id: 'h2-collatz', source: 'control 2', text: 'Para cada n menor que un millón calcula la longitud de su secuencia de Collatz y quédate con la más larga, reutilizando longitudes ya calculadas.', expect: [{ id: 'memoizacion-dp', top: 2 }] },
  { id: 'h2-velocidad-converg', source: 'control 2', text: 'Compara cuántas iteraciones necesitan bisección, secante y Newton para la misma tolerancia y explica la diferencia.', expect: [{ id: 'orden-convergencia', top: 3 }] },
  { id: 'h2-equilibrio', source: 'control 2', text: 'La energía potencial U(x) viene dada por una fórmula; encuentra la posición de equilibrio estable.', expect: [{ id: 'newton-optimizacion', top: 3 }] },
];

// Tercera tanda: prueba ciega hecha en la URL pública tras la evaluación con exámenes.
// Resultado SIN retocar: 3 de 5 apartados con la ficha adecuada en 1.ª posición, 1 en 2.ª y 1 sin ella
// («estima el valor a los 7 minutos» → no salía la interpolación). Se añadieron las reglas
// «valor en un punto» y «ritmo de cambio».
export const HOLDOUT3: Case[] = [
  { id: 'h3-valor-intermedio', source: 'ciega', text: 'Se mide la temperatura de un horno cada 2 minutos. Estima la temperatura a los 7 minutos.', expect: [{ id: 'interpolacion-lineal', top: 2 }] },
  { id: 'h3-ritmo', source: 'ciega', text: 'Se mide la temperatura de un horno cada 2 minutos. Calcula la velocidad de calentamiento en cada instante.', expect: [{ id: 'derivar-tabla', top: 1 }] },
  { id: 'h3-biseccion', source: 'ciega', text: 'Sea f(x) = cos(x) - x. Encuentra la raíz con bisección en [0, 1].', expect: [{ id: 'biseccion', top: 1 }] },
  { id: 'h3-anio', source: 'ciega', text: 'Estima la población en 1995 a partir de los censos de cada década.', expect: [{ id: 'interpolacion-lineal', top: 3 }] },
  { id: 'h3-rapidez', source: 'ciega', text: '¿Con qué rapidez cambia la concentración en t = 4?', expect: [{ id: 'derivar-tabla', top: 2 }] },
];
