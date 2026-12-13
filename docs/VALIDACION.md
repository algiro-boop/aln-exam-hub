# Validación del buscador

Generado automáticamente por `npm run validate` (2026-12-13).

Cada caso es una **paráfrasis propia** de un apartado de examen (no el enunciado original). 
Se comprueba que las fichas esperadas aparezcan entre los primeros resultados.

| Caso | Origen del patrón | Esperado | Obtenido (top 5) | Estado |
|---|---|---|---|---|
| t1-primos-consecutivos | Primer parcial 22-23 · Ej.1 | primos-criba (≤1), reducir-espacio-busqueda (≤5) | primos-criba, algoritmo-t1-flujo, reducir-espacio-busqueda, medir-tiempo-complejidad, busqueda-binaria | ✅ |
| t1-digitos-pares | Primer parcial 23-24 · Ej.1 | digitos-y-particiones (≤1) | digitos-y-particiones, reducir-espacio-busqueda, descenso-gradiente, conversion-binaria, simpson | ✅ |
| t1-cuadratica-primos | Primer parcial 24-25 · Prob.1 | primos-criba (≤1), reducir-espacio-busqueda (≤4) | primos-criba, reducir-espacio-busqueda, medir-tiempo-complejidad, sumas-prefijas, algoritmo-t1-flujo | ✅ |
| t1-numeros-z | Primer parcial 25-26 · Ej.1 | reducir-espacio-busqueda (≤2), digitos-y-particiones (≤3) | digitos-y-particiones, reducir-espacio-busqueda, ajuste-cambio-variable, regresion-lineal, propagacion-errores | ✅ |
| t1-balance | Simulacro parcial 1 2026-27 · Ej.1 | sumas-prefijas (≤1) | sumas-prefijas, busqueda-binaria, algoritmo-t1-flujo, primos-criba, memoizacion-dp | ✅ |
| t2-error-resta | Primer parcial 24-25 · Ej.2a | propagacion-errores (≤1) | propagacion-errores, error-absoluto-relativo, cancelacion-catastrofica, metodo-vs-exacta-h-optimo, truncamiento-redondeo | ✅ |
| t2-redondeo-df | Primer parcial 24-25 · Ej.2c | truncamiento-redondeo (≤2), df-adelantadas-atrasadas (≤5) | truncamiento-redondeo, epsilon-maquina, metodo-vs-exacta-h-optimo, df-adelantadas-atrasadas, propagacion-errores | ✅ |
| t2-cuadratica | Final junio 25-26 · Ej.1 | cancelacion-catastrofica (≤1) | cancelacion-catastrofica, error-absoluto-relativo, estabilidad-algoritmos, condicionamiento-matriz, vandermonde | ✅ |
| t2-vandermonde | Primer parcial 25-26 · Ej.2 | vandermonde (≤2), condicionamiento-matriz (≤4) | condicionamiento-interpolacion, vandermonde, condicionamiento-matriz, condicionamiento-funcion, spline-cubico | ✅ |
| t2-ieee | Teoría T2 | coma-flotante (≤1) | coma-flotante, cancelacion-catastrofica, conversion-binaria, epsilon-maquina, richardson | ✅ |
| t2-error-relativo-max | Tercer parcial 22-23 · Ej.1 | error-absoluto-relativo (≤2) | error-absoluto-relativo, metodo-vs-exacta-h-optimo, orden-convergencia, runge-chebyshev-comparacion, runge-chebyshev | ✅ |
| t3-nodos-fantasma | Primer parcial 22-23 · Ej.2 | df-adelantadas-atrasadas (≤2) | derivar-tabla, df-adelantadas-atrasadas, df-centradas, posicion-velocidad-hermite, spline-cubico | ✅ |
| t3-edo | Primer parcial 23-24 · Ej.2 | edo-diferencias-finitas (≤1) | edo-diferencias-finitas, df-centradas, richardson, truncamiento-redondeo, df-adelantadas-atrasadas | ✅ |
| t3-modulo-tangente | Simulacro parcial 2 2026-27 · Ej.1 | ley-lineal-magnitudes-derivadas (≤2), regresion-lineal (≤4) | ley-lineal-magnitudes-derivadas, regresion-lineal, derivar-datos-ruido, metodo-vs-exacta-h-optimo, df-centradas | ✅ |
| t3-derivar-ruido | Final enero 24-25 · Ej.2a | derivar-datos-ruido (≤3), ajuste-por-tramos (≤4) | derivar-datos-ruido, ruido-ajustar-derivar-integrar, derivar-tabla, ajuste-por-tramos, ajuste-polinomico | ✅ |
| t3-velocidad | Patrón T3 | velocidad-posicion-aceleracion (≤1), trapecio (≤5), derivar-tabla (≤6) | velocidad-posicion-aceleracion, integral-acumulada, trapecio, derivar-tabla, df-centradas | ✅ |
| t3-posicion | Patrón T3 | derivar-interpolante (≤3), derivar-tabla (≤4) | velocidad-posicion-aceleracion, derivar-tabla, derivar-interpolante, df-centradas, posicion-velocidad-hermite | ✅ |
| t3-richardson | Simulacro parcial 2 2026-27 · Ej.2 | richardson (≤3), romberg (≤3) | romberg, trapecio-richardson-romberg, richardson, trapecio, simpson | ✅ |
| t3-integral-ley | Parcial 3 22-23 · Ej.3 | integral-acumulada (≤3), regresion-lineal (≤5) | integral-acumulada, integral-acumulada-regresion, trapecio, regresion-lineal, senal-serrucho-tramos | ✅ |
| t3-gauss | Final junio 25-26 · Ej.3 | gauss-legendre (≤1) | gauss-legendre, simpson, clenshaw-curtis, trapecio, trapecio-richardson-romberg | ✅ |
| t3-impropia | Patrón T3 | integrales-impropias (≤1) | integrales-impropias, simpson, trapecio, integral-acumulada-regresion, linealizacion | ✅ |
| t3-hermite | Final junio 25-26 · Ej.2 | hermite-a-trozos (≤2) | hermite-a-trozos, hermite, posicion-velocidad-hermite, runge-chebyshev-comparacion, runge-chebyshev | ✅ |
| t3-newton-interp | Parcial 2 23-24 · Ej.1 | newton-diferencias-divididas (≤1) | newton-diferencias-divididas, neville, lagrange, condicionamiento-interpolacion, hermite | ✅ |
| t3-runge | Primer parcial 25-26 · Ej.2 | runge-chebyshev (≤1) | runge-chebyshev, runge-chebyshev-comparacion, lagrange, error-absoluto-relativo, spline-cubico | ✅ |
| t3-base-log | Final enero 24-25 · Ej.2b | ajuste-combinacion-lineal (≤1) | ajuste-combinacion-lineal, ajuste-polinomico, ruido-ajustar-derivar-integrar, ajuste-cambio-variable, ley-lineal-magnitudes-derivadas | ✅ |
| t3-gradiente | Parcial 2 25-26 · Ej.2 | descenso-gradiente (≤2), ajuste-no-lineal (≤4) | ajuste-no-lineal, descenso-gradiente, minimizar-perdida-gradiente, ajuste-exponencial-concentrado, newton-optimizacion | ✅ |
| t3-serrucho | Parcial 3 25-26 · Ej.1 | ajuste-por-tramos (≤2) | senal-serrucho-tramos, ajuste-por-tramos, ruido-ajustar-derivar-integrar, trapecio, simpson | ✅ |
| t3-elegir-metodo | Final junio 22-23 · Ej.3 | calidad-ajuste (≤1) | calidad-ajuste, newton-diferencias-divididas, lagrange, spline-cubico, hermite | ✅ |
| t3-datos-masivos | Final enero 23-24 · Ej.1 | ajuste-por-tramos (≤2) | ajuste-por-tramos, ajuste-polinomico, regresion-lineal, derivar-datos-ruido, trapecio | ✅ |
| t3-exponencial | Final enero 25-26 · Ej.2c | ajuste-no-lineal (≤3), ajuste-exponencial-concentrado (≤3) | ajuste-exponencial-concentrado, ajuste-no-lineal, linealizacion, secante-optimizacion, newton-optimizacion | ✅ |
| t5-jfs | Final junio 22-23 · Ej.1 | raiz-de-datos (≤1) | raiz-de-datos, derivar-tabla, newton-datos-jfs, df-centradas, newton-raphson | ✅ |
| t5-marouane | Final enero 23-24 · Ej.2 | newton-sin-derivada (≤1) | newton-sin-derivada, secante, criterios-parada, newton-raices-multiples, regula-falsi | ✅ |
| t5-newton-seguro | Tercer parcial 22-23 · Ej.2 | newton-seguro (≤1) | newton-seguro, biseccion, newton-raphson, regula-falsi, ridder | ✅ |
| t5-optimo-datos | Tercer parcial 23-24 · Ej.1 | newton-optimizacion (≤2), optimo-datos-discretos (≤3) | optimo-datos-discretos, newton-optimizacion, derivar-tabla, df-centradas, raiz-de-datos | ✅ |
| t5-busqueda-interna | Tercer parcial 24-25 · Ej.2 | seccion-aurea (≤1) | seccion-aurea, newton-optimizacion, optimo-datos-discretos, secante-optimizacion, ajuste-exponencial-concentrado | ✅ |
| t5-optimizacion | Final enero 25-26 · Ej.2 | newton-optimizacion (≤2), secante-optimizacion (≤3), orden-convergencia (≤5) | secante-optimizacion, newton-optimizacion, orden-convergencia, secante, newton-raphson | ✅ |
| t5-multiples | Final junio 25-26 · Ej.4 | newton-raices-multiples (≤1) | newton-raices-multiples, newton-raphson, orden-convergencia, criterios-parada, halley-chebyshev | ✅ |
| t5-parabolica | Tercer parcial 25-26 · Ej.2 | busqueda-parabolica (≤1) | busqueda-parabolica, secante, newton-raphson, biseccion, newton-datos-jfs | ✅ |
| t5-regula-falsi | Simulacro parcial 1 2026-27 · Ej.2 | regula-falsi (≤1) | regula-falsi, biseccion, orden-convergencia, newton-raices-multiples, estudio-orden-convergencia | ✅ |
| t5-todas | Patrón T5 | busqueda-incremental (≤2) | todas-las-raices, busqueda-incremental, cruces-umbral, biseccion, raiz-datos-tabulados | ✅ |
| t5-cuando | Patrón T3/T5 | interpolacion-inversa (≤3), raiz-de-datos (≤4) | raiz-datos-tabulados, interpolacion-inversa, raiz-de-datos, cruces-umbral, exceso-sobre-umbral | ✅ |
| t5-derivada-cero | Patrón T5 | newton-seguro (≤2) | newton-raphson, newton-seguro, secante, halley-chebyshev, newton-raices-multiples | ✅ |
| tema4 | Final enero 25-26 · Ej.1 (Tema 4) | aviso «Tema 4» | aviso Tema 4 · condicionamiento-matriz, condicionamiento-interpolacion, vandermonde, edo-diferencias-finitas, cancelacion-catastrofica | ✅ |

## Casos de control (1.ª tanda)

Redactados después del primer ajuste. **Antes de retocar reglas: 15/20.** Después se ampliaron las reglas genéricas (ritmo → total, «más alta» → máximo, «resuelve g(x) = h(x)» → raíz, «no es uno de los puntos», orden de la suma).

| Caso | Origen | Esperado | Obtenido (top 5) | Estado |
|---|---|---|---|---|
| h-caudal | control | trapecio (≤3) | integral-acumulada, trapecio, lagrange, propagacion-errores, memoizacion-dp | ✅ |
| h-temperatura-pico | control | optimo-datos-discretos (≤3) | interpolacion-inversa, optimo-datos-discretos, newton-optimizacion, raiz-de-datos, secante-optimizacion | ✅ |
| h-poblacion | control | linealizacion (≤2) | linealizacion, medir-tiempo-complejidad, ajuste-cambio-variable, orden-convergencia, newton-seguro | ✅ |
| h-coseno | control | newton-raphson (≤3) | error-absoluto-relativo, newton-raphson, runge-chebyshev-comparacion, runge-chebyshev, cancelacion-catastrofica | ✅ |
| h-bisección-iter | control | biseccion (≤1) | biseccion, orden-convergencia, error-absoluto-relativo, regula-falsi, newton-seguro | ✅ |
| h-pendiente-curva | control | derivar-interpolante (≤3) | derivar-interpolante, derivar-datos-ruido, spline-cubico, hermite-a-trozos, velocidad-posicion-aceleracion | ✅ |
| h-error-simpson | control | simpson (≤2) | simpson, trapecio-richardson-romberg, truncamiento-redondeo, richardson, orden-convergencia | ✅ |
| h-overflow | control | coma-flotante (≤3) | coma-flotante, digitos-y-particiones, epsilon-maquina, integral-parte-positiva, conversion-binaria | ✅ |
| h-suma-orden | control | estabilidad-algoritmos (≤3) | cancelacion-catastrofica, estabilidad-algoritmos, propagacion-errores, richardson, truncamiento-redondeo | ✅ |
| h-cuenta-divisores | control | primos-criba (≤3) | reducir-espacio-busqueda, algoritmo-t1-flujo, primos-criba, medir-tiempo-complejidad, memoizacion-dp | ✅ |
| h-memo | control | memoizacion-dp (≤1) | memoizacion-dp, romberg, digitos-y-particiones, hermite, lagrange | ✅ |
| h-buscar-ordenada | control | busqueda-binaria (≤2) | busqueda-binaria, raiz-de-datos, interpolacion-inversa, raiz-datos-tabulados, cruces-umbral | ✅ |
| h-curva-suave | control | spline-cubico (≤2) | hermite-a-trozos, spline-cubico, runge-chebyshev, lagrange, posicion-velocidad-hermite | ✅ |
| h-recta | control | regresion-lineal (≤2) | calidad-ajuste, regresion-lineal, integrar-datos-ruido, senal-serrucho-tramos, linealizacion | ✅ |
| h-minimo-sin-derivada | control | seccion-aurea (≤2) | seccion-aurea, optimo-datos-discretos, newton-optimizacion, secante-optimizacion, derivar-tabla | ✅ |
| h-orden-df | control | orden-convergencia (≤3) | orden-convergencia, metodo-vs-exacta-h-optimo, truncamiento-redondeo, richardson, df-centradas | ✅ |
| h-tiempo | control | medir-tiempo-complejidad (≤1) | medir-tiempo-complejidad, algoritmo-t1-flujo, reducir-espacio-busqueda, df-adelantadas-atrasadas, gauss-legendre | ✅ |
| h-binario | control | conversion-binaria (≤2) | conversion-binaria, lagrange, epsilon-maquina, busqueda-binaria, cruces-umbral | ✅ |
| h-relativo | control | error-absoluto-relativo (≤1) | error-absoluto-relativo, propagacion-errores, metodo-vs-exacta-h-optimo, cancelacion-catastrofica, orden-convergencia | ✅ |
| h-integral-gauss | control | gauss-legendre (≤3) | gauss-legendre, trapecio-richardson-romberg, simpson, trapecio, romberg | ✅ |

## Casos de control (2.ª tanda)

Redactados tras ajustar con la 1.ª tanda. **Antes de retocar reglas: 6/12** (medida honesta de generalización a redacciones nuevas). Después: ritmo → volumen, posición → velocidad/aceleración, «desborda», «reutilizar ya calculados», «compara iteraciones», «equilibrio» → mínimo.

| Caso | Origen | Esperado | Obtenido (top 5) | Estado |
|---|---|---|---|---|
| h2-agua-deposito | control 2 | trapecio (≤3) | trapecio, propagacion-errores, simpson, cruces-umbral, velocidad-posicion-aceleracion | ✅ |
| h2-frenada | control 2 | derivar-tabla (≤3) | df-centradas, derivar-tabla, posicion-velocidad-hermite, velocidad-posicion-aceleracion, hermite | ✅ |
| h2-polinomio-grado | control 2 | ajuste-polinomico (≤2) | ajuste-polinomico, calidad-ajuste, regresion-lineal, ajuste-cambio-variable, integrar-datos-ruido | ✅ |
| h2-x-e | control 2 | newton-raphson (≤2) | newton-raphson, raiz-de-datos, todas-las-raices, secante, busqueda-incremental | ✅ |
| h2-intervalo-raiz | control 2 | biseccion (≤2) | biseccion, secante, regula-falsi, newton-raices-multiples, orden-convergencia | ✅ |
| h2-interp-tabla | control 2 | interpolacion-lineal (≤4) | runge-chebyshev, interpolacion-inversa, newton-diferencias-divididas, interpolacion-lineal, raiz-de-datos | ✅ |
| h2-error-trapecio | control 2 | trapecio (≤2) | trapecio, simpson, error-absoluto-relativo, trapecio-richardson-romberg, romberg | ✅ |
| h2-overflow-factorial | control 2 | estabilidad-algoritmos (≤4) | cancelacion-catastrofica, estabilidad-algoritmos, regresion-lineal, raiz-de-datos, propagacion-errores | ✅ |
| h2-ritmo-cardiaco | control 2 | ajuste-polinomico (≤4) | ajuste-polinomico, regresion-lineal, ajuste-combinacion-lineal, derivar-datos-ruido, ajuste-por-tramos | ✅ |
| h2-collatz | control 2 | memoizacion-dp (≤2) | estabilidad-algoritmos, memoizacion-dp, sumas-prefijas, lagrange, regresion-lineal | ✅ |
| h2-velocidad-converg | control 2 | orden-convergencia (≤3) | biseccion, orden-convergencia, criterios-parada, secante, estudio-orden-convergencia | ✅ |
| h2-equilibrio | control 2 | newton-optimizacion (≤3) | trapecio, cancelacion-catastrofica, newton-optimizacion, estabilidad-algoritmos, raiz-de-datos | ✅ |

## Prueba ciega (3.ª tanda)

Enunciado nuevo probado en la URL pública. **Sin retocar: 3 de 5 apartados con la ficha adecuada en 1.ª posición, 1 en 2.ª y 1 sin ella.** Se añadieron las reglas «valor en un punto» → interpolar y «ritmo de cambio» → derivar.

| Caso | Origen | Esperado | Obtenido (top 5) | Estado |
|---|---|---|---|---|
| h3-valor-intermedio | ciega | interpolacion-lineal (≤2) | interpolacion-lineal, interpolacion-inversa, newton-diferencias-divididas, spline-cubico, runge-chebyshev-comparacion | ✅ |
| h3-ritmo | ciega | derivar-tabla (≤1) | derivar-tabla, derivar-interpolante, df-centradas, velocidad-posicion-aceleracion, posicion-velocidad-hermite | ✅ |
| h3-biseccion | ciega | biseccion (≤1) | biseccion, busqueda-incremental, todas-las-raices, raiz-de-datos, newton-seguro | ✅ |
| h3-anio | ciega | interpolacion-lineal (≤3) | interpolacion-lineal, medir-tiempo-complejidad, spline-cubico, orden-convergencia, newton-raices-multiples | ✅ |
| h3-rapidez | ciega | derivar-tabla (≤2) | derivar-tabla, newton-raphson, ajuste-no-lineal, df-centradas, derivar-interpolante | ✅ |

## Enunciado con varios apartados

| Apartado detectado | Top 3 | Esperado | Estado |
|---|---|---|---|
| Ej. 1 · (a) | velocidad-posicion-aceleracion, integral-acumulada, trapecio | trapecio (≤4) | ✅ |
| Ej. 1 · (b) | derivar-tabla, velocidad-posicion-aceleracion, derivar-interpolante | derivar-tabla (≤3) | ✅ |
| Ej. 1 · (c) | raiz-datos-tabulados, interpolacion-inversa, raiz-de-datos | interpolacion-inversa (≤3) | ✅ |
| Ej. 2 · (a) | secante, busqueda-parabolica, raiz-de-datos | secante (≤1) | ✅ |
| Ej. 2 · (b) | orden-convergencia, estudio-orden-convergencia, newton-raices-multiples | orden-convergencia (≤1) | ✅ |

**Resultado: 85/85 correctos** (0 fallos conocidos documentados, 0 fallos sin documentar).

## Metodología y lectura honesta de los números

- **Casos de examen (48)**: paráfrasis propias de apartados de las Partes 2 de los exámenes de 2022-23 a 2025-26 y de los simulacros de 2026-27 (Temas 1, 2, 3 y 5) y un caso del Tema 4 para comprobar el aviso. Las reglas se **ajustaron** con estos casos, así que el 100 % mide cobertura de esos patrones, no la generalización.
- **Control 1 (20)** y **Control 2 (12)**: redacciones nuevas, escritas sin mirar las reglas. Su resultado **antes** de ajustar es la mejor estimación de cómo responde el buscador a un enunciado nuevo: **15/20 (75 %)** y **6/12 (50 %)**, este último con vocabulario deliberadamente distinto (caudal, frenada, equilibrio, Collatz). Tras cada tanda se ampliaron reglas **genéricas** (no frases concretas) y las tandas quedaron como pruebas de regresión.
- Criterio: la ficha esperada debe estar entre los N primeros resultados (N indicado por caso; 1-4 normalmente). Se acepta más de una respuesta razonable cuando el enunciado lo es.

## Casos no cubiertos y limitaciones conocidas

- **Vocabulario de dominio nuevo**: si el enunciado describe la tarea solo con términos de física/ingeniería que no están en sinónimos ni reglas (p. ej. «trabajo realizado por una fuerza variable» = integral, «punto de inflexión» = segunda derivada nula), el resultado depende de la parte léxica y puede ser pobre. Se mitiga mostrando varias opciones con su justificación; si pasa, busca por la operación («integrar», «derivar», «raíz», «máximo»).
- **Consultas de una palabra** («derivada», «integral», «raíz») se marcan como ambiguas: hay muchas fichas legítimas. La app lo indica y muestra «Elige esta ficha si…».
- **Apartados sin salto de línea**: la división en apartados solo reconoce marcadores al inicio de línea («(a)», «a)», «2b)», «Apartado c»).
- **Ejercicios de programación «libre» del Tema 1**: el buscador sugiere técnicas (criba, prefijos, memoización, reducir el espacio de búsqueda), pero la solución concreta depende del problema; la receta «algoritmo-t1-flujo» da el procedimiento general.
- **Tema 4**: fuera de alcance; se detecta (LU, Cholesky, Jacobi, Gauss-Seidel, gradiente conjugado, SOR/SSOR…) y se avisa.
- Las fichas marcadas como **extra** (p. ej. búsqueda parabólica/Müller, Clenshaw-Curtis) no se vieron en clase o solo aparecen en algún enunciado.

