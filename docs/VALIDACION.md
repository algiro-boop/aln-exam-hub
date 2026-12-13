# Validación del buscador

Generado automáticamente por `npm run validate` (2026-12-13).

Cada caso es una **paráfrasis propia** de un apartado de examen (no el enunciado original). 
Se comprueba que las fichas esperadas aparezcan entre los primeros resultados.

| Caso | Origen del patrón | Esperado | Obtenido (top 5) | Estado |
|---|---|---|---|---|
| t1-primos-consecutivos | Primer parcial 22-23 · Ej.1 | primos-criba (≤1), reducir-espacio-busqueda (≤5) | primos-criba, reducir-espacio-busqueda, algoritmo-t1-flujo, medir-tiempo-complejidad, busqueda-binaria | ✅ |
| t1-digitos-pares | Primer parcial 23-24 · Ej.1 | digitos-y-particiones (≤1) | digitos-y-particiones, reducir-espacio-busqueda, conversion-binaria, simpson, memoizacion-dp | ✅ |
| t1-cuadratica-primos | Primer parcial 24-25 · Prob.1 | primos-criba (≤1), reducir-espacio-busqueda (≤4) | primos-criba, reducir-espacio-busqueda, medir-tiempo-complejidad, algoritmo-t1-flujo, sumas-prefijas | ✅ |
| t1-numeros-z | Primer parcial 25-26 · Ej.1 | reducir-espacio-busqueda (≤2), digitos-y-particiones (≤3) | digitos-y-particiones, reducir-espacio-busqueda, ajuste-cambio-variable, regresion-lineal, propagacion-errores | ✅ |
| t1-balance | Simulacro parcial 1 2026-27 · Ej.1 | sumas-prefijas (≤1) | sumas-prefijas, busqueda-binaria, propagacion-errores, lagrange, interpolacion-lineal | ✅ |
| t2-error-resta | Primer parcial 24-25 · Ej.2a | propagacion-errores (≤1) | propagacion-errores, error-absoluto-relativo, cancelacion-catastrofica, incertidumbre-monte-carlo, ajuste-no-lineal | ✅ |
| t2-redondeo-df | Primer parcial 24-25 · Ej.2c | truncamiento-redondeo (≤2), df-adelantadas-atrasadas (≤5) | truncamiento-redondeo, metodo-vs-exacta-h-optimo, epsilon-maquina, df-adelantadas-atrasadas, propagacion-errores | ✅ |
| t2-cuadratica | Final junio 25-26 · Ej.1 | cancelacion-catastrofica (≤1) | cancelacion-catastrofica, error-absoluto-relativo, newton-raphson, estabilidad-algoritmos, medir-tiempo-complejidad | ✅ |
| t2-vandermonde | Primer parcial 25-26 · Ej.2 | vandermonde (≤2), condicionamiento-matriz (≤4) | vandermonde, condicionamiento-interpolacion, condicionamiento-matriz, reducir-espacio-busqueda, condicionamiento-funcion | ✅ |
| t2-ieee | Teoría T2 | coma-flotante (≤1) | coma-flotante, conversion-binaria, biseccion, digitos-y-particiones, epsilon-maquina | ✅ |
| t2-error-relativo-max | Tercer parcial 22-23 · Ej.1 | error-absoluto-relativo (≤2) | error-absoluto-relativo, optimo-datos-discretos, metodo-vs-exacta-h-optimo, derivar-tabla, coma-flotante | ✅ |
| t3-nodos-fantasma | Primer parcial 22-23 · Ej.2 | df-adelantadas-atrasadas (≤2) | derivar-tabla, df-adelantadas-atrasadas, df-centradas, raiz-de-datos, optimo-datos-discretos | ✅ |
| t3-edo | Primer parcial 23-24 · Ej.2 | edo-diferencias-finitas (≤1) | edo-diferencias-finitas, df-centradas, truncamiento-redondeo, raiz-de-datos, newton-datos-jfs | ✅ |
| t3-modulo-tangente | Simulacro parcial 2 2026-27 · Ej.1 | ley-lineal-magnitudes-derivadas (≤2), regresion-lineal (≤4) | ley-lineal-magnitudes-derivadas, regresion-lineal, integral-acumulada-regresion, busqueda-binaria, newton-optimizacion | ✅ |
| t3-derivar-ruido | Final enero 24-25 · Ej.2a | derivar-datos-ruido (≤3), ajuste-por-tramos (≤4) | derivar-datos-ruido, ruido-ajustar-derivar-integrar, ajuste-por-tramos, ajuste-polinomico, regresion-lineal | ✅ |
| t3-velocidad | Patrón T3 | velocidad-posicion-aceleracion (≤1), trapecio (≤5), derivar-tabla (≤6) | velocidad-posicion-aceleracion, integral-acumulada, trapecio, derivar-tabla, df-centradas | ✅ |
| t3-posicion | Patrón T3 | derivar-interpolante (≤3), derivar-tabla (≤4) | derivar-tabla, velocidad-posicion-aceleracion, derivar-interpolante, df-centradas, integral-acumulada | ✅ |
| t3-richardson | Simulacro parcial 2 2026-27 · Ej.2 | richardson (≤3), romberg (≤3) | romberg, trapecio-richardson-romberg, richardson, trapecio, simpson | ✅ |
| t3-integral-ley | Parcial 3 22-23 · Ej.3 | integral-acumulada (≤3), regresion-lineal (≤5) | integral-acumulada, integral-acumulada-regresion, trapecio, regresion-lineal, velocidad-posicion-aceleracion | ✅ |
| t3-gauss | Final junio 25-26 · Ej.3 | gauss-legendre (≤1) | gauss-legendre, simpson, clenshaw-curtis, trapecio, integrales-impropias | ✅ |
| t3-impropia | Patrón T3 | integrales-impropias (≤1) | integrales-impropias, linealizacion, ajuste-exponencial-concentrado, simpson, trapecio | ✅ |
| t3-hermite | Final junio 25-26 · Ej.2 | hermite-a-trozos (≤2) | hermite-a-trozos, posicion-velocidad-hermite, hermite, spline-cubico, derivar-interpolante | ✅ |
| t3-newton-interp | Parcial 2 23-24 · Ej.1 | newton-diferencias-divididas (≤1) | newton-diferencias-divididas, neville, medir-tiempo-complejidad, reducir-espacio-busqueda, algoritmo-t1-flujo | ✅ |
| t3-runge | Primer parcial 25-26 · Ej.2 | runge-chebyshev (≤1) | runge-chebyshev, runge-chebyshev-comparacion, optimo-datos-discretos, lagrange, spline-cubico | ✅ |
| t3-base-log | Final enero 24-25 · Ej.2b | ajuste-combinacion-lineal (≤1) | ajuste-combinacion-lineal, ajuste-polinomico, ajuste-cambio-variable, ajuste-no-lineal, df-centradas | ✅ |
| t3-gradiente | Parcial 2 25-26 · Ej.2 | descenso-gradiente (≤2), ajuste-no-lineal (≤4) | ajuste-no-lineal, descenso-gradiente, minimizar-perdida-gradiente, newton-optimizacion, ajuste-exponencial-concentrado | ✅ |
| t3-serrucho | Parcial 3 25-26 · Ej.1 | ajuste-por-tramos (≤2) | senal-serrucho-tramos, ajuste-por-tramos, trapecio, simpson, integral-acumulada | ✅ |
| t3-elegir-metodo | Final junio 22-23 · Ej.3 | calidad-ajuste (≤1) | calidad-ajuste, raiz-de-datos, trapecio, newton-diferencias-divididas, optimo-datos-discretos | ✅ |
| t3-datos-masivos | Final enero 23-24 · Ej.1 | ajuste-por-tramos (≤2) | ajuste-por-tramos, ajuste-polinomico, regresion-lineal, derivar-datos-ruido, trapecio | ✅ |
| t3-exponencial | Final enero 25-26 · Ej.2c | ajuste-no-lineal (≤3), ajuste-exponencial-concentrado (≤3) | ajuste-no-lineal, ajuste-exponencial-concentrado, linealizacion, secante-optimizacion, optimo-datos-discretos | ✅ |
| t5-jfs | Final junio 22-23 · Ej.1 | raiz-de-datos (≤1) | raiz-de-datos, derivar-tabla, newton-datos-jfs, df-centradas, newton-raphson | ✅ |
| t5-marouane | Final enero 23-24 · Ej.2 | newton-sin-derivada (≤1) | newton-sin-derivada, secante, criterios-parada, regula-falsi, newton-diferencias-divididas | ✅ |
| t5-newton-seguro | Tercer parcial 22-23 · Ej.2 | newton-seguro (≤1) | newton-seguro, biseccion, newton-raphson, regula-falsi, ridder | ✅ |
| t5-optimo-datos | Tercer parcial 23-24 · Ej.1 | newton-optimizacion (≤2), optimo-datos-discretos (≤3) | newton-optimizacion, optimo-datos-discretos, derivar-tabla, raiz-de-datos, newton-datos-jfs | ✅ |
| t5-busqueda-interna | Tercer parcial 24-25 · Ej.2 | seccion-aurea (≤1) | seccion-aurea, newton-optimizacion, secante-optimizacion, optimo-datos-discretos, truncamiento-redondeo | ✅ |
| t5-optimizacion | Final enero 25-26 · Ej.2 | newton-optimizacion (≤2), secante-optimizacion (≤3), orden-convergencia (≤5) | secante-optimizacion, newton-optimizacion, secante, orden-convergencia, newton-raphson | ✅ |
| t5-multiples | Final junio 25-26 · Ej.4 | newton-raices-multiples (≤1) | newton-raices-multiples, newton-raphson, orden-convergencia, df-centradas, newton-seguro | ✅ |
| t5-parabolica | Tercer parcial 25-26 · Ej.2 | busqueda-parabolica (≤1) | busqueda-parabolica, secante, newton-raphson, biseccion, simpson | ✅ |
| t5-regula-falsi | Simulacro parcial 1 2026-27 · Ej.2 | regula-falsi (≤1) | regula-falsi, biseccion, orden-convergencia, estudio-orden-convergencia, busqueda-incremental | ✅ |
| t5-todas | Patrón T5 | busqueda-incremental (≤2) | busqueda-incremental, todas-las-raices, biseccion, raiz-de-datos, newton-raphson | ✅ |
| t5-cuando | Patrón T3/T5 | interpolacion-inversa (≤3), raiz-de-datos (≤4) | interpolacion-inversa, raiz-datos-tabulados, raiz-de-datos, integral-acumulada, derivar-tabla | ✅ |
| t5-derivada-cero | Patrón T5 | newton-seguro (≤2) | newton-seguro, newton-raphson, secante, secante-optimizacion, biseccion | ✅ |
| tema4 | Final enero 25-26 · Ej.1 (Tema 4) | aviso «Tema 4» | aviso Tema 4 · condicionamiento-matriz, condicionamiento-interpolacion, edo-diferencias-finitas, ajuste-no-lineal, ajuste-combinacion-lineal | ✅ |

## Casos de control (1.ª tanda)

Redactados después del primer ajuste. **Antes de retocar reglas: 15/20.** Después se ampliaron las reglas genéricas (ritmo → total, «más alta» → máximo, «resuelve g(x) = h(x)» → raíz, «no es uno de los puntos», orden de la suma).

| Caso | Origen | Esperado | Obtenido (top 5) | Estado |
|---|---|---|---|---|
| h-caudal | control | trapecio (≤3) | trapecio, integral-acumulada, lagrange, propagacion-errores, memoizacion-dp | ✅ |
| h-temperatura-pico | control | optimo-datos-discretos (≤3) | optimo-datos-discretos, interpolacion-inversa, newton-optimizacion, raiz-datos-tabulados, raiz-de-datos | ✅ |
| h-poblacion | control | linealizacion (≤2) | linealizacion, medir-tiempo-complejidad, ajuste-cambio-variable, orden-convergencia, newton-seguro | ✅ |
| h-coseno | control | newton-raphson (≤3) | newton-raphson, error-absoluto-relativo, ajuste-polinomico, secante, df-centradas | ✅ |
| h-bisección-iter | control | biseccion (≤1) | biseccion, error-absoluto-relativo, orden-convergencia, regula-falsi, newton-seguro | ✅ |
| h-pendiente-curva | control | derivar-interpolante (≤3) | spline-cubico, hermite-a-trozos, derivar-interpolante, derivar-datos-ruido, ajuste-polinomico | ✅ |
| h-error-simpson | control | simpson (≤2) | simpson, truncamiento-redondeo, trapecio-richardson-romberg, metodo-vs-exacta-h-optimo, orden-convergencia | ✅ |
| h-overflow | control | coma-flotante (≤3) | coma-flotante, epsilon-maquina, digitos-y-particiones, conversion-binaria, condicionamiento-matriz | ✅ |
| h-suma-orden | control | estabilidad-algoritmos (≤3) | cancelacion-catastrofica, estabilidad-algoritmos, propagacion-errores, digitos-y-particiones, trapecio-richardson-romberg | ✅ |
| h-cuenta-divisores | control | primos-criba (≤3) | reducir-espacio-busqueda, primos-criba, medir-tiempo-complejidad, algoritmo-t1-flujo, memoizacion-dp | ✅ |
| h-memo | control | memoizacion-dp (≤1) | memoizacion-dp, romberg, hermite, lagrange, trapecio-richardson-romberg | ✅ |
| h-buscar-ordenada | control | busqueda-binaria (≤2) | raiz-datos-tabulados, busqueda-binaria, raiz-de-datos, interpolacion-inversa, primos-criba | ✅ |
| h-curva-suave | control | spline-cubico (≤2) | hermite-a-trozos, spline-cubico, runge-chebyshev, lagrange, posicion-velocidad-hermite | ✅ |
| h-recta | control | regresion-lineal (≤2) | calidad-ajuste, regresion-lineal, reducir-espacio-busqueda, trapecio, integrar-datos-ruido | ✅ |
| h-minimo-sin-derivada | control | seccion-aurea (≤2) | seccion-aurea, newton-optimizacion, secante-optimizacion, secante, truncamiento-redondeo | ✅ |
| h-orden-df | control | orden-convergencia (≤3) | orden-convergencia, metodo-vs-exacta-h-optimo, truncamiento-redondeo, estudio-orden-convergencia, df-centradas | ✅ |
| h-tiempo | control | medir-tiempo-complejidad (≤1) | medir-tiempo-complejidad, df-adelantadas-atrasadas, gauss-legendre, reducir-espacio-busqueda, richardson | ✅ |
| h-binario | control | conversion-binaria (≤2) | conversion-binaria, lagrange, busqueda-binaria, gauss-legendre, hermite-a-trozos | ✅ |
| h-relativo | control | error-absoluto-relativo (≤1) | error-absoluto-relativo, propagacion-errores, metodo-vs-exacta-h-optimo, criterios-parada, condicionamiento-matriz | ✅ |
| h-integral-gauss | control | gauss-legendre (≤3) | gauss-legendre, simpson, trapecio, romberg, trapecio-richardson-romberg | ✅ |

## Casos de control (2.ª tanda)

Redactados tras ajustar con la 1.ª tanda. **Antes de retocar reglas: 6/12** (medida honesta de generalización a redacciones nuevas). Después: ritmo → volumen, posición → velocidad/aceleración, «desborda», «reutilizar ya calculados», «compara iteraciones», «equilibrio» → mínimo.

| Caso | Origen | Esperado | Obtenido (top 5) | Estado |
|---|---|---|---|---|
| h2-agua-deposito | control 2 | trapecio (≤3) | incertidumbre-monte-carlo, trapecio, propagacion-errores, simpson, velocidad-posicion-aceleracion | ✅ |
| h2-frenada | control 2 | derivar-tabla (≤3) | df-centradas, derivar-tabla, posicion-velocidad-hermite, hermite, hermite-a-trozos | ✅ |
| h2-polinomio-grado | control 2 | ajuste-polinomico (≤2) | ajuste-polinomico, regresion-lineal, ruido-ajustar-derivar-integrar, calidad-ajuste, ajuste-cambio-variable | ✅ |
| h2-x-e | control 2 | newton-raphson (≤2) | newton-raphson, raiz-de-datos, newton-optimizacion, secante, busqueda-incremental | ✅ |
| h2-intervalo-raiz | control 2 | biseccion (≤2) | biseccion, secante, regula-falsi, newton-raphson, ridder | ✅ |
| h2-interp-tabla | control 2 | interpolacion-lineal (≤4) | runge-chebyshev, interpolacion-inversa, newton-diferencias-divididas, interpolacion-lineal, raiz-de-datos | ✅ |
| h2-error-trapecio | control 2 | trapecio (≤2) | trapecio, simpson, error-absoluto-relativo, romberg, busqueda-incremental | ✅ |
| h2-overflow-factorial | control 2 | estabilidad-algoritmos (≤4) | cancelacion-catastrofica, estabilidad-algoritmos, regresion-lineal, raiz-de-datos, propagacion-errores | ✅ |
| h2-ritmo-cardiaco | control 2 | ajuste-polinomico (≤4) | ajuste-polinomico, regresion-lineal, ajuste-combinacion-lineal, derivar-datos-ruido, ajuste-por-tramos | ✅ |
| h2-collatz | control 2 | memoizacion-dp (≤2) | estabilidad-algoritmos, memoizacion-dp, sumas-prefijas, regresion-lineal, lagrange | ✅ |
| h2-velocidad-converg | control 2 | orden-convergencia (≤3) | biseccion, orden-convergencia, estudio-orden-convergencia, secante, criterios-parada | ✅ |
| h2-equilibrio | control 2 | newton-optimizacion (≤3) | trapecio, newton-optimizacion, cancelacion-catastrofica, raiz-de-datos, integral-acumulada | ✅ |

## Prueba ciega (3.ª tanda)

Enunciado nuevo probado en la URL pública. **Sin retocar: 3 de 5 apartados con la ficha adecuada en 1.ª posición, 1 en 2.ª y 1 sin ella.** Se añadieron las reglas «valor en un punto» → interpolar y «ritmo de cambio» → derivar.

| Caso | Origen | Esperado | Obtenido (top 5) | Estado |
|---|---|---|---|---|
| h3-valor-intermedio | ciega | interpolacion-lineal (≤2) | interpolacion-lineal, interpolacion-inversa, newton-diferencias-divididas, medir-tiempo-complejidad, spline-cubico | ✅ |
| h3-ritmo | ciega | derivar-tabla (≤1) | derivar-tabla, derivar-interpolante, interpolacion-inversa, df-centradas, velocidad-posicion-aceleracion | ✅ |
| h3-biseccion | ciega | biseccion (≤1) | biseccion, busqueda-incremental, newton-optimizacion, newton-seguro, raiz-de-datos | ✅ |
| h3-anio | ciega | interpolacion-lineal (≤3) | interpolacion-lineal, medir-tiempo-complejidad, spline-cubico, orden-convergencia, estudio-orden-convergencia | ✅ |
| h3-rapidez | ciega | derivar-tabla (≤2) | ajuste-exponencial-concentrado, derivar-tabla, newton-raphson, ajuste-no-lineal, df-centradas | ✅ |

## Enunciado con varios apartados

| Apartado detectado | Top 3 | Esperado | Estado |
|---|---|---|---|
| Ej. 1 · (a) | velocidad-posicion-aceleracion, integral-acumulada, trapecio | trapecio (≤4) | ✅ |
| Ej. 1 · (b) | derivar-tabla, velocidad-posicion-aceleracion, integral-acumulada | derivar-tabla (≤3) | ✅ |
| Ej. 1 · (c) | raiz-datos-tabulados, interpolacion-inversa, raiz-de-datos | interpolacion-inversa (≤3) | ✅ |
| Ej. 2 · (a) | secante, busqueda-parabolica, raiz-de-datos | secante (≤1) | ✅ |
| Ej. 2 · (b) | orden-convergencia, estudio-orden-convergencia, newton-sin-derivada | orden-convergencia (≤1) | ✅ |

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

