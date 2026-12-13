# Evaluación con ejercicios reales de examen

Evaluación hecha con el **texto original** de los apartados de las Partes 2 de los exámenes de 2022-23 a 2025-26 y de los simulacros de 2026-27, pegado tal cual (sin las celdas de código). Los enunciados **no se publican**: aquí solo aparecen la referencia del apartado, una descripción propia de la tarea y lo que recomienda la app.

## Cómo se ha hecho

- **Conjunto principal**: los ejercicios completos que **nunca** se usaron como caso de prueba para ajustar las reglas (28 apartados). **Conjunto secundario**: apartados no usados de ejercicios de los que sí se usó algún otro apartado (37).
- Aviso de honestidad: las fichas se escribieron después de leer todos estos exámenes (algunas citan el examen en «En exámenes»), así que no es una prueba ciega del todo. Para una prueba realmente ciega hace falta un examen que no esté en el material (por ejemplo, el próximo simulacro).
- Para cada apartado se decidió **antes** de mirar el ranking qué fichas son adecuadas. Calificación: **A** = la primera recomendación es adecuada · **B** = hay una adecuada entre las 3 primeras o es la receta sugerida · **C** = no aparece ninguna adecuada · **N** = el apartado no necesita un método numérico (álgebra, regla de la cadena, explicación); no se puntúa.
- La columna «Más sencillo» indica cuándo existe una solución más simple que la ficha recomendada.

## Resultados

| Conjunto | Momento | A | B | C | N |
|---|---|---|---|---|---|
| Conjunto principal (ejercicios nunca usados) | primera ejecución, sin retocar nada | 15/23 | 7/23 | 1/23 | 5 |
| Conjunto secundario (apartados no usados de ejercicios usados) | primera ejecución (ya con el aviso de Tema 4 corregido) | 27/34 | 6/34 | 1/34 | 3 |
| Conjunto principal (ejercicios nunca usados) | tras las correcciones | 17/23 | 6/23 | 0/23 | 5 |
| Conjunto secundario (apartados no usados de ejercicios usados) | tras las correcciones | 28/34 | 6/34 | 0/34 | 3 |
| Conjunto principal (ejercicios nunca usados) | con objetivos matemáticos (fichas y recetas alineadas) | 19/23 | 4/23 | 0/23 | 5 |
| Conjunto secundario (apartados no usados de ejercicios usados) | con objetivos matemáticos | 28/34 | 6/34 | 0/34 | 3 |

**Recetas**: en los 173 apartados con método de los exámenes evaluados, la primera receta resuelve el mismo objetivo que la primera ficha en el **83 %** de los casos (antes, 61 %). En el resto, la app no muestra receta como «relacionada» y lo dice, en vez de proponer una de otro problema.

**Lectura**: en la primera ejecución, en **22 de 23** apartados del conjunto principal había una ficha adecuada entre las 3 primeras, pero solo en **15 de 23** era la primera. Hay que mirar siempre las 3 primeras recomendaciones, no solo la primera.

### Prueba ciega en la URL pública

Con un enunciado nuevo de 5 apartados (horno + raíz de cos x − x), escrito después de todo lo anterior: **3 de 5 con la ficha adecuada en 1.ª posición, 1 en 2.ª y 1 sin ninguna adecuada entre las 3 primeras**. El fallo: «estima la temperatura a los 7 minutos» no sugería interpolar. Se añadieron dos reglas generales: valor en un punto intermedio → interpolar, y ritmo/velocidad de cambio de una magnitud → derivar. Ahora pasan los 5 y otras 3 frases de control.

### Fallos encontrados y corregidos

1. **Falsos avisos de «Tema 4»** en ejercicios de T2/T3: interpolación con el «Power method» (que en el examen es el algoritmo de Neville) y ecuaciones normales del ajuste. El aviso se disparaba con «sistema de ecuaciones lineales». Ahora solo salta con métodos propios del Tema 4 (LU/Doolittle, Cholesky, Jacobi, Gauss-Seidel, SOR/SSOR, gradiente conjugado, precondicionado). Los 4 ejercicios realmente del Tema 4 se siguen detectando.
2. **«errores absolutos y relativos»** (en plural) no activaba la regla de errores.
3. **El preámbulo común pesaba demasiado** en cada apartado: por ejemplo, salía el trapecio primero en un apartado que pide derivar. Ahora, si el apartado activa reglas propias, las reglas que solo vienen del preámbulo pesan menos.
4. La regla de memoización («ya calculados») se activaba en interpolación.
5. Contenido: la ficha de DF centradas no explicaba el atajo para un punto justo en medio de dos nodos.

### Prueba con un ejercicio original de umbrales (todos los cruces, parte positiva, parábola)

Un ejercicio propio con datos que suben y bajan y cuatro apartados destapó cuatro fallos generales: solo se daba el primer cruce; se proponía interpolación inversa global con datos no monótonos; `max(f − u, 0)` activaba recetas de optimización; y la receta mostrada no coincidía con la ficha. Se corrigió de forma general (objetivos matemáticos, lectura de `max(·, 0)` como operación, aviso de no monotonía y fichas y recetas nuevas: cruces de un umbral, integral de la parte positiva, extremo de un polinomio ajustado, ajuste de una parábola en un intervalo con su máximo). Las pruebas (`tests/goals.test.ts`) usan redacciones y magnitudes distintas a las del ejercicio, y los números de las plantillas se comprueban ejecutando Python.

### Lo que la app no hace (detectado en la evaluación)

- **Apartados sin método numérico** (10 de 65): regla de la cadena, despejar una constante, explicar un resultado o construir una lista. La app recomienda igualmente fichas del tema, que pueden no servir. Si el apartado solo pide álgebra o una explicación, no busques un método.
- **Apartados que dependen del anterior** («usa los resultados de (a)»): se analizan por separado; el preámbulo ayuda, pero la app no sabe qué calculaste antes.
- Los apartados que piden **comparar o medir errores** dentro de un ejercicio de otro tema suelen poner primero la ficha del tema del ejercicio y la de errores en 2.º o 3.º lugar.

## Detalle (tras las correcciones)


## Conjunto principal (ejercicios nunca usados)

| Examen · apartado | Tarea | Recomendación (top 3) | Nota | Más sencillo |
|---|---|---|---|---|
| 22-23/final_enero Ej. 3 · (a) | Derivada con DF centradas (función) | derivar-tabla, df-centradas, df-adelantadas-atrasadas · receta: newton-datos-jfs | A | Con nodos equiespaciados basta (y[2:]-y[:-2])/(2h); np.gradient da también los extremos. |
| 22-23/final_enero Ej. 3 · (b) | Aplicar a e^{x²} y error relativo | derivar-tabla, df-centradas, error-absoluto-relativo · receta: metodo-vs-exacta-h-optimo | A |  |
| 22-23/final_junio Ej. 2 | Número de condición de evaluar f en x0 | condicionamiento-funcion, condicionamiento-matriz, vandermonde · receta: condicionamiento-interpolacion | A | κ = |x f'(x)/f(x)|: una línea. |
| 22-23/parcial2 Ej. 1 · (a) | Rectas de regresión por subintervalos | regresion-lineal, trapecio, integrar-datos-ruido · receta: senal-serrucho-tramos | A | np.polyfit(x_tramo, y_tramo, 1) dentro de un bucle. |
| 22-23/parcial2 Ej. 1 · (b) | Áreas acumuladas bajo las rectas | trapecio, simpson, integrar-datos-ruido · receta: algoritmo-t1-flujo | A |  |
| 22-23/parcial2 Ej. 1 · (c) | Derivada de datos con ruido por tramos | trapecio, derivar-datos-ruido, memoizacion-dp · receta: ruido-ajustar-derivar-integrar | B | La pendiente de cada recta ya es la derivada en el tramo. |
| 22-23/parcial2 Ej. 2 | Ley dσ/dε = a + bσ | regresion-lineal, derivar-tabla, df-centradas · receta: ley-lineal-magnitudes-derivadas | A |  |
| 24-25/final_enero Ej. 3 · (3a) | Matriz de Vandermonde | vandermonde, condicionamiento-matriz, lagrange · receta: condicionamiento-interpolacion | A | np.vander(x, increasing=True). |
| 24-25/final_enero Ej. 3 · (3b) | κ₂(V) frente a n | condicionamiento-matriz, condicionamiento-funcion, edo-diferencias-finitas · receta: condicionamiento-interpolacion | A | np.linalg.cond(V). |
| 24-25/final_enero Ej. 3 · (3c) | Error relativo al resolver V c = y | error-absoluto-relativo, estabilidad-algoritmos, vandermonde · receta: metodo-vs-exacta-h-optimo | A |  |
| 24-25/parcial2 Ej. 1 · (1.a) | v y a en t = 1.25 (no es nodo) desde posiciones | df-centradas, derivar-tabla, derivar-interpolante · receta: velocidad-posicion-aceleracion | A | Más sencillo: v(1.25) ≈ (x(1.5) − x(1.0))/0.5 es DF centrada con h = 0.25; para a, interpolar (polyfit/spline) y derivar. |
| 24-25/parcial2 Ej. 1 · (1.b) | dK/dt = m·v·a (regla de la cadena) | trapecio, derivar-interpolante, propagacion-errores · receta: incertidumbre-monte-carlo | N | Sin método numérico: 0.5*m*2*v*a. |
| 24-25/parcial2 Ej. 1 · (1.c) | Comparar con valores exactos (errores) | derivar-tabla, df-centradas, error-absoluto-relativo · receta: velocidad-posicion-aceleracion | B |  |
| 24-25/parcial2 Ej. 1 · (1.d) | Intervalos de confianza por Monte Carlo | derivar-tabla, df-centradas, derivar-interpolante · receta: incertidumbre-monte-carlo | B |  |
| 24-25/parcial2 Ej. 2 · (a) | Trapecio compuesto n = 4, 8 y error | richardson, error-absoluto-relativo, trapecio · receta: trapecio-richardson-romberg | B |  |
| 24-25/parcial2 Ej. 2 · (b) | Deducir la fórmula de Richardson | richardson, romberg, trapecio · receta: trapecio-richardson-romberg | A |  |
| 24-25/parcial2 Ej. 2 · (c) | Aplicar Richardson | richardson, error-absoluto-relativo, romberg · receta: trapecio-richardson-romberg | A | (4·T(h/2) − T(h))/3. |
| 24-25/parcial2 Ej. 2 · (d) | Tabla de Romberg recursiva | richardson, romberg, memoizacion-dp · receta: trapecio-richardson-romberg | B |  |
| 24-25/parcial3 Ej. 1 · (1a) | Posición en cada instante desde la velocidad | integral-acumulada, trapecio, df-centradas · receta: velocidad-posicion-aceleracion | A | cumulative_trapezoid(v, t, initial=0). |
| 24-25/parcial3 Ej. 1 · (1b) | Aceleración en cada instante | trapecio, df-centradas, derivar-tabla · receta: velocidad-posicion-aceleracion | B | np.gradient(v, t, edge_order=2). |
| 24-25/parcial3 Ej. 1 · (1c) | ¿Qué es más crítico, integrar o derivar? | estabilidad-algoritmos, trapecio, newton-optimizacion · receta: ruido-ajustar-derivar-integrar | N | Conceptual: derivar amplifica el ruido y el redondeo (fichas derivar-datos-ruido y truncamiento-redondeo). |
| 24-25/parcial3 Ej. 1 · (1d) | Aceleración en t = 1.1 y error relativo | error-absoluto-relativo, derivar-interpolante, derivar-datos-ruido · receta: velocidad-posicion-aceleracion | A |  |
| 24-25/parcial3 Ej. 1 · (1e) | Ley de Hooke inversa (despejar k) | regresion-lineal, condicionamiento-matriz, newton-optimizacion · receta: ruido-ajustar-derivar-integrar | N | Álgebra con los resultados anteriores. |
| 24-25/parcial3 Ej. 1 · (1f) | Ajuste v ≈ α·t^{1/3} | linealizacion, descenso-gradiente, ajuste-polinomico · receta: ruido-ajustar-derivar-integrar | A | Más sencillo y exacto en mínimos cuadrados: α = Σ v·t^{1/3} / Σ t^{2/3} (un solo parámetro). |
| 24-25/parcial3 Ej. 1 · (1g) | a(t) y x(t) a partir de la expresión ajustada | ajuste-polinomico, df-centradas, trapecio · receta: ruido-ajustar-derivar-integrar | N | Derivar/integrar a mano la expresión. |
| 24-25/parcial3 Ej. 1 · (1h) | Calcular k | regresion-lineal, ajuste-polinomico, raiz-de-datos · receta: ley-lineal-magnitudes-derivadas | N | Álgebra. |
| 25-26/parcial2 Ej. 1 · (1a) | Cuadratura de Clenshaw-Curtis | clenshaw-curtis, gauss-legendre, ajuste-no-lineal · receta: ajuste-exponencial-concentrado | A |  |
| 25-26/parcial2 Ej. 1 · (1b) | Exactitud con monomios (vs Gauss) | clenshaw-curtis, gauss-legendre, error-absoluto-relativo · receta: ajuste-exponencial-concentrado | A |  |

**Conjunto principal (ejercicios nunca usados): A (la 1.ª es adecuada) 17/23 · B (adecuada entre las 3 primeras o la receta) 6/23 · C (no aparece) 0/23 · N (sin método numérico) 5.**

## Conjunto secundario (apartados no usados de ejercicios usados)

| Examen · apartado | Tarea | Recomendación (top 3) | Nota | Más sencillo |
|---|---|---|---|---|
| 22-23/final_enero Ej. 1 · (a) | ¿Es viable Lagrange con todos los puntos? | lagrange, derivar-interpolante, newton-diferencias-divididas · receta: condicionamiento-interpolacion | A |  |
| 22-23/final_enero Ej. 1 · (d) | Comparar con una fórmula propuesta | error-absoluto-relativo, propagacion-errores, primos-criba · receta: metodo-vs-exacta-h-optimo | A |  |
| 22-23/final_junio Ej. 1 · (c) | JFS: comprobar derivada ≈ 0 | raiz-de-datos, estabilidad-algoritmos, newton-raphson · receta: newton-datos-jfs | A |  |
| 22-23/final_junio Ej. 1 · (d) | JFS: máximo de iteraciones | criterios-parada, raiz-de-datos, newton-optimizacion · receta: newton-datos-jfs | A |  |
| 22-23/final_junio Ej. 1 · (e) | Desventajas de DF de orden 4 | derivar-tabla, df-centradas, raiz-de-datos · receta: newton-datos-jfs | A |  |
| 22-23/parcial1 Ej. 2 · (b) | Malla con nodos fantasma | derivar-tabla, df-adelantadas-atrasadas, raiz-de-datos · receta: optimo-datos-discretos | A | np.linspace(-h, 1+h, n+3). |
| 22-23/parcial1 Ej. 2 · (c) | Valor del nodo fantasma por interpolación lineal | interpolacion-lineal, df-adelantadas-atrasadas, derivar-tabla · receta: optimo-datos-discretos | A |  |
| 22-23/parcial1 Ej. 2 · (d) | Construir la lista con los fantasmas | propagacion-errores, df-centradas, primos-criba · receta: metodo-vs-exacta-h-optimo | N | Concatenar listas. |
| 22-23/parcial1 Ej. 2 · (e) | Derivada con DF centradas | df-centradas, derivar-tabla, richardson · receta: newton-datos-jfs | A |  |
| 22-23/parcial1 Ej. 2 · (f) | Error en x=0 vs DF adelantadas orden 2 | df-adelantadas-atrasadas, df-centradas, truncamiento-redondeo · receta: metodo-vs-exacta-h-optimo | A |  |
| 22-23/parcial1 Ej. 2 · (g) | Barrido del factor alpha | error-absoluto-relativo, seccion-aurea, newton-optimizacion · receta: optimo-datos-discretos | N | Bucle sobre alpha y comparar errores. |
| 22-23/parcial3 Ej. 1 · (b) | LU de Doolittle con matriz de Hilbert (T4 + condicionamiento) | condicionamiento-matriz, vandermonde, condicionamiento-funcion · receta: condicionamiento-interpolacion · aviso T4 | A |  |
| 23-24/parcial1 Ej. 2 · (a) | Discretizar [0,1] con h | edo-diferencias-finitas, df-adelantadas-atrasadas, descenso-gradiente · receta: newton-datos-jfs | A | np.arange(0, 1+h/2, h). |
| 23-24/parcial1 Ej. 2 · (b) | Expresar f'' con DF en la EDO | edo-diferencias-finitas, df-adelantadas-atrasadas, df-centradas · receta: newton-datos-jfs | A |  |
| 23-24/parcial1 Ej. 2 · (d) | Error relativo máximo frente a la exacta | edo-diferencias-finitas, error-absoluto-relativo, newton-sin-derivada · receta: optimo-datos-discretos | A |  |
| 23-24/parcial1 Ej. 2 · (e) | Número de condición del sistema | condicionamiento-matriz, edo-diferencias-finitas, busqueda-incremental · receta: todas-las-raices | A |  |
| 23-24/parcial1 Ej. 2 · (f) | Error frente a h (¿decrece siempre?) | truncamiento-redondeo, edo-diferencias-finitas, df-centradas · receta: metodo-vs-exacta-h-optimo | A |  |
| 23-24/parcial1 Ej. 2 · (g) | κ frente a h | condicionamiento-matriz, edo-diferencias-finitas, condicionamiento-funcion · receta: condicionamiento-interpolacion | A |  |
| 23-24/parcial2 Ej. 1 · (1.b) | Implementar el «Power method» (Neville) | newton-diferencias-divididas, neville, lagrange · receta: optimo-datos-discretos | B |  |
| 23-24/parcial2 Ej. 1 · (1.c) | Tiempos Newton vs Neville | newton-diferencias-divididas, neville, reducir-espacio-busqueda · receta: algoritmo-t1-flujo | A |  |
| 23-24/parcial2 Ej. 1 · (1.d) | Derivada con el polinomio interpolante | derivar-tabla, hermite, neville · receta: posicion-velocidad-hermite | A |  |
| 23-24/parcial2 Ej. 1 · (1.e) | Integral con Gauss sobre el interpolante | integral-acumulada, trapecio, gauss-legendre · receta: integral-acumulada-regresion | B |  |
| 23-24/parcial3 Ej. 1 · (1a) | f' y f'' en los nodos con DF centradas | derivar-tabla, df-centradas, df-adelantadas-atrasadas · receta: optimo-datos-discretos | A |  |
| 23-24/parcial3 Ej. 1 · (1c) | Newton para optimización con DF | newton-optimizacion, newton-raphson, criterios-parada · receta: optimo-datos-discretos | A |  |
| 23-24/parcial3 Ej. 1 · (1d) | Crítica de estabilidad | newton-optimizacion, raiz-de-datos, newton-raphson · receta: newton-datos-jfs | N |  |
| 24-25/final_enero Ej. 2 · (2c) | Comparar procedimientos con la función real | error-absoluto-relativo, derivar-datos-ruido, busqueda-parabolica · receta: metodo-vs-exacta-h-optimo | A |  |
| 24-25/parcial1 Ej. 2 · (b) | Deducir DF atrasada de orden 2 | df-adelantadas-atrasadas, df-centradas, richardson · receta: metodo-vs-exacta-h-optimo | A |  |
| 24-25/parcial1 Ej. 2 · (d) | Error total y h óptimo | truncamiento-redondeo, newton-optimizacion, ajuste-no-lineal · receta: metodo-vs-exacta-h-optimo | A |  |
| 24-25/parcial1 Ej. 2 · (e) | DF atrasada para varios h | error-absoluto-relativo, df-adelantadas-atrasadas, propagacion-errores · receta: metodo-vs-exacta-h-optimo | B |  |
| 24-25/parcial1 Ej. 2 · (f) | Gráfica del error total frente a h | truncamiento-redondeo, newton-optimizacion, ajuste-no-lineal · receta: metodo-vs-exacta-h-optimo | A |  |
| 24-25/parcial1 Ej. 2 · (g) | Richardson para DF | richardson, error-absoluto-relativo, df-adelantadas-atrasadas · receta: trapecio-richardson-romberg | A |  |
| parcial1_prueba_parte2_2026 Ej. 2 · (2b) | Por qué un extremo no se mueve (regula falsi) | regula-falsi, biseccion, error-absoluto-relativo · receta: todas-las-raices | A |  |
| parcial1_prueba_parte2_2026 Ej. 2 · (2d) | Orden a partir de los incrementos | orden-convergencia, regula-falsi, newton-raices-multiples · receta: estudio-orden-convergencia | A |  |
| parcial1_prueba_parte2_2026 Ej. 2 · (2e) | Secante y criterio de parada | regula-falsi, orden-convergencia, secante · receta: estudio-orden-convergencia | B |  |
| parcial2_prueba_parte2_2026 Ej. 2 · (2b) | Deducir Richardson | trapecio, richardson, romberg · receta: trapecio-richardson-romberg | B |  |
| parcial2_prueba_parte2_2026 Ej. 2 · (2c) | Aplicar Richardson | richardson, error-absoluto-relativo, romberg · receta: trapecio-richardson-romberg | A |  |
| parcial2_prueba_parte2_2026 Ej. 2 · (2d) | Tabla de Romberg | richardson, romberg, memoizacion-dp · receta: trapecio-richardson-romberg | B |  |

**Conjunto secundario (apartados no usados de ejercicios usados): A (la 1.ª es adecuada) 28/34 · B (adecuada entre las 3 primeras o la receta) 6/34 · C (no aparece) 0/34 · N (sin método numérico) 3.**


## Detalle de la primera ejecución (sin retocar)


## Conjunto principal (ejercicios nunca usados)

| Examen · apartado | Tarea | Recomendación (top 3) | Nota | Más sencillo |
|---|---|---|---|---|
| 22-23/final_enero Ej. 3 · (a) | Derivada con DF centradas (función) | derivar-tabla, df-centradas, df-adelantadas-atrasadas · receta: newton-datos-jfs | A | Con nodos equiespaciados basta (y[2:]-y[:-2])/(2h); np.gradient da también los extremos. |
| 22-23/final_enero Ej. 3 · (b) | Aplicar a e^{x²} y error relativo | derivar-tabla, df-centradas, error-absoluto-relativo · receta: metodo-vs-exacta-h-optimo | A |  |
| 22-23/final_junio Ej. 2 | Número de condición de evaluar f en x0 | condicionamiento-funcion, condicionamiento-matriz, vandermonde · receta: condicionamiento-interpolacion | A | κ = |x f'(x)/f(x)|: una línea. |
| 22-23/parcial2 Ej. 1 · (a) | Rectas de regresión por subintervalos | trapecio, regresion-lineal, integrar-datos-ruido · receta: ruido-ajustar-derivar-integrar | B | np.polyfit(x_tramo, y_tramo, 1) dentro de un bucle. |
| 22-23/parcial2 Ej. 1 · (b) | Áreas acumuladas bajo las rectas | trapecio, simpson, integrar-datos-ruido · receta: ruido-ajustar-derivar-integrar | A |  |
| 22-23/parcial2 Ej. 1 · (c) | Derivada de datos con ruido por tramos | trapecio, derivar-datos-ruido, memoizacion-dp · receta: ruido-ajustar-derivar-integrar | B | La pendiente de cada recta ya es la derivada en el tramo. |
| 22-23/parcial2 Ej. 2 | Ley dσ/dε = a + bσ | regresion-lineal, derivar-tabla, df-centradas · receta: ley-lineal-magnitudes-derivadas | A |  |
| 24-25/final_enero Ej. 3 · (3a) | Matriz de Vandermonde | vandermonde, condicionamiento-matriz, lagrange · receta: condicionamiento-interpolacion | A | np.vander(x, increasing=True). |
| 24-25/final_enero Ej. 3 · (3b) | κ₂(V) frente a n | condicionamiento-matriz, condicionamiento-funcion, edo-diferencias-finitas · receta: condicionamiento-interpolacion | A | np.linalg.cond(V). |
| 24-25/final_enero Ej. 3 · (3c) | Error relativo al resolver V c = y | error-absoluto-relativo, estabilidad-algoritmos, vandermonde · receta: metodo-vs-exacta-h-optimo | A |  |
| 24-25/parcial2 Ej. 1 · (1.a) | v y a en t = 1.25 (no es nodo) desde posiciones | derivar-tabla, df-centradas, derivar-interpolante · receta: velocidad-posicion-aceleracion | B | Más sencillo: v(1.25) ≈ (x(1.5) − x(1.0))/0.5 es DF centrada con h = 0.25; para a, interpolar (polyfit/spline) y derivar. |
| 24-25/parcial2 Ej. 1 · (1.b) | dK/dt = m·v·a (regla de la cadena) | trapecio, derivar-interpolante, propagacion-errores · receta: incertidumbre-monte-carlo | N | Sin método numérico: 0.5*m*2*v*a. |
| 24-25/parcial2 Ej. 1 · (1.c) | Comparar con valores exactos (errores) | derivar-tabla, df-centradas, derivar-interpolante · receta: velocidad-posicion-aceleracion | C |  |
| 24-25/parcial2 Ej. 1 · (1.d) | Intervalos de confianza por Monte Carlo | derivar-tabla, df-centradas, derivar-interpolante · receta: incertidumbre-monte-carlo | B |  |
| 24-25/parcial2 Ej. 2 · (a) | Trapecio compuesto n = 4, 8 y error | richardson, trapecio, romberg · receta: trapecio-richardson-romberg | B |  |
| 24-25/parcial2 Ej. 2 · (b) | Deducir la fórmula de Richardson | richardson, romberg, trapecio · receta: trapecio-richardson-romberg | A |  |
| 24-25/parcial2 Ej. 2 · (c) | Aplicar Richardson | richardson, romberg, error-absoluto-relativo · receta: trapecio-richardson-romberg | A | (4·T(h/2) − T(h))/3. |
| 24-25/parcial2 Ej. 2 · (d) | Tabla de Romberg recursiva | richardson, romberg, memoizacion-dp · receta: trapecio-richardson-romberg | B |  |
| 24-25/parcial3 Ej. 1 · (1a) | Posición en cada instante desde la velocidad | integral-acumulada, trapecio, df-centradas · receta: velocidad-posicion-aceleracion | A | cumulative_trapezoid(v, t, initial=0). |
| 24-25/parcial3 Ej. 1 · (1b) | Aceleración en cada instante | trapecio, df-centradas, derivar-tabla · receta: velocidad-posicion-aceleracion | B | np.gradient(v, t, edge_order=2). |
| 24-25/parcial3 Ej. 1 · (1c) | ¿Qué es más crítico, integrar o derivar? | estabilidad-algoritmos, trapecio, newton-optimizacion · receta: ruido-ajustar-derivar-integrar | N | Conceptual: derivar amplifica el ruido y el redondeo (fichas derivar-datos-ruido y truncamiento-redondeo). |
| 24-25/parcial3 Ej. 1 · (1d) | Aceleración en t = 1.1 y error relativo | error-absoluto-relativo, derivar-interpolante, derivar-tabla · receta: velocidad-posicion-aceleracion | A |  |
| 24-25/parcial3 Ej. 1 · (1e) | Ley de Hooke inversa (despejar k) | regresion-lineal, condicionamiento-matriz, newton-optimizacion · receta: ruido-ajustar-derivar-integrar | N | Álgebra con los resultados anteriores. |
| 24-25/parcial3 Ej. 1 · (1f) | Ajuste v ≈ α·t^{1/3} | linealizacion, descenso-gradiente, ajuste-polinomico · receta: ruido-ajustar-derivar-integrar | A | Más sencillo y exacto en mínimos cuadrados: α = Σ v·t^{1/3} / Σ t^{2/3} (un solo parámetro). |
| 24-25/parcial3 Ej. 1 · (1g) | a(t) y x(t) a partir de la expresión ajustada | ajuste-polinomico, df-centradas, trapecio · receta: ruido-ajustar-derivar-integrar | N | Derivar/integrar a mano la expresión. |
| 24-25/parcial3 Ej. 1 · (1h) | Calcular k | regresion-lineal, raiz-de-datos, ajuste-polinomico · receta: ley-lineal-magnitudes-derivadas | N | Álgebra. |
| 25-26/parcial2 Ej. 1 · (1a) | Cuadratura de Clenshaw-Curtis | clenshaw-curtis, gauss-legendre, ajuste-no-lineal · receta: optimo-datos-discretos | A |  |
| 25-26/parcial2 Ej. 1 · (1b) | Exactitud con monomios (vs Gauss) | clenshaw-curtis, gauss-legendre, simpson · receta: optimo-datos-discretos | A |  |

**Conjunto principal (ejercicios nunca usados): A (la 1.ª es adecuada) 15/23 · B (adecuada entre las 3 primeras o la receta) 7/23 · C (no aparece) 1/23 · N (sin método numérico) 5.**

## Conjunto secundario (apartados no usados de ejercicios usados)

| Examen · apartado | Tarea | Recomendación (top 3) | Nota | Más sencillo |
|---|---|---|---|---|
| 22-23/final_enero Ej. 1 · (a) | ¿Es viable Lagrange con todos los puntos? | lagrange, derivar-interpolante, ajuste-por-tramos · receta: condicionamiento-interpolacion | A |  |
| 22-23/final_enero Ej. 1 · (d) | Comparar con una fórmula propuesta | error-absoluto-relativo, propagacion-errores, primos-criba · receta: metodo-vs-exacta-h-optimo | A |  |
| 22-23/final_junio Ej. 1 · (c) | JFS: comprobar derivada ≈ 0 | raiz-de-datos, estabilidad-algoritmos, newton-raphson · receta: newton-datos-jfs | A |  |
| 22-23/final_junio Ej. 1 · (d) | JFS: máximo de iteraciones | criterios-parada, raiz-de-datos, newton-optimizacion · receta: newton-datos-jfs | A |  |
| 22-23/final_junio Ej. 1 · (e) | Desventajas de DF de orden 4 | derivar-tabla, raiz-de-datos, df-centradas · receta: newton-datos-jfs | A |  |
| 22-23/parcial1 Ej. 2 · (b) | Malla con nodos fantasma | df-adelantadas-atrasadas, derivar-tabla, raiz-de-datos · receta: optimo-datos-discretos | A | np.linspace(-h, 1+h, n+3). |
| 22-23/parcial1 Ej. 2 · (c) | Valor del nodo fantasma por interpolación lineal | interpolacion-lineal, df-adelantadas-atrasadas, derivar-tabla · receta: optimo-datos-discretos | A |  |
| 22-23/parcial1 Ej. 2 · (d) | Construir la lista con los fantasmas | propagacion-errores, primos-criba, df-centradas · receta: metodo-vs-exacta-h-optimo | N | Concatenar listas. |
| 22-23/parcial1 Ej. 2 · (e) | Derivada con DF centradas | df-centradas, derivar-tabla, richardson · receta: newton-datos-jfs | A |  |
| 22-23/parcial1 Ej. 2 · (f) | Error en x=0 vs DF adelantadas orden 2 | df-adelantadas-atrasadas, df-centradas, truncamiento-redondeo · receta: metodo-vs-exacta-h-optimo | A |  |
| 22-23/parcial1 Ej. 2 · (g) | Barrido del factor alpha | error-absoluto-relativo, seccion-aurea, newton-optimizacion · receta: optimo-datos-discretos | N | Bucle sobre alpha y comparar errores. |
| 22-23/parcial3 Ej. 1 · (b) | LU de Doolittle con matriz de Hilbert (T4 + condicionamiento) | condicionamiento-matriz, vandermonde, condicionamiento-funcion · receta: condicionamiento-interpolacion · aviso T4 | A |  |
| 23-24/parcial1 Ej. 2 · (a) | Discretizar [0,1] con h | edo-diferencias-finitas, df-adelantadas-atrasadas, descenso-gradiente · receta: newton-datos-jfs | A | np.arange(0, 1+h/2, h). |
| 23-24/parcial1 Ej. 2 · (b) | Expresar f'' con DF en la EDO | edo-diferencias-finitas, df-adelantadas-atrasadas, df-centradas · receta: newton-datos-jfs | A |  |
| 23-24/parcial1 Ej. 2 · (d) | Error relativo máximo frente a la exacta | edo-diferencias-finitas, error-absoluto-relativo, newton-sin-derivada · receta: optimo-datos-discretos | A |  |
| 23-24/parcial1 Ej. 2 · (e) | Número de condición del sistema | condicionamiento-matriz, edo-diferencias-finitas, busqueda-incremental · receta: todas-las-raices | A |  |
| 23-24/parcial1 Ej. 2 · (f) | Error frente a h (¿decrece siempre?) | truncamiento-redondeo, edo-diferencias-finitas, df-centradas · receta: metodo-vs-exacta-h-optimo | A |  |
| 23-24/parcial1 Ej. 2 · (g) | κ frente a h | condicionamiento-matriz, edo-diferencias-finitas, condicionamiento-funcion · receta: condicionamiento-interpolacion | A |  |
| 23-24/parcial2 Ej. 1 · (1.b) | Implementar el «Power method» (Neville) | newton-diferencias-divididas, neville, derivar-tabla · receta: optimo-datos-discretos | B |  |
| 23-24/parcial2 Ej. 1 · (1.c) | Tiempos Newton vs Neville | newton-diferencias-divididas, neville, reducir-espacio-busqueda · receta: algoritmo-t1-flujo | A |  |
| 23-24/parcial2 Ej. 1 · (1.d) | Derivada con el polinomio interpolante | derivar-tabla, hermite, newton-diferencias-divididas · receta: posicion-velocidad-hermite | A |  |
| 23-24/parcial2 Ej. 1 · (1.e) | Integral con Gauss sobre el interpolante | integral-acumulada, trapecio, gauss-legendre · receta: integral-acumulada-regresion | B |  |
| 23-24/parcial3 Ej. 1 · (1a) | f' y f'' en los nodos con DF centradas | derivar-tabla, df-centradas, df-adelantadas-atrasadas · receta: optimo-datos-discretos | A |  |
| 23-24/parcial3 Ej. 1 · (1c) | Newton para optimización con DF | newton-optimizacion, newton-raphson, derivar-tabla · receta: optimo-datos-discretos | A |  |
| 23-24/parcial3 Ej. 1 · (1d) | Crítica de estabilidad | newton-optimizacion, raiz-de-datos, newton-raphson · receta: optimo-datos-discretos | N |  |
| 24-25/final_enero Ej. 2 · (2c) | Comparar procedimientos con la función real | derivar-datos-ruido, integrar-datos-ruido, busqueda-parabolica · receta: ruido-ajustar-derivar-integrar | C |  |
| 24-25/parcial1 Ej. 2 · (b) | Deducir DF atrasada de orden 2 | df-adelantadas-atrasadas, df-centradas, richardson · receta: metodo-vs-exacta-h-optimo | A |  |
| 24-25/parcial1 Ej. 2 · (d) | Error total y h óptimo | truncamiento-redondeo, newton-optimizacion, ajuste-no-lineal · receta: metodo-vs-exacta-h-optimo | A |  |
| 24-25/parcial1 Ej. 2 · (e) | DF atrasada para varios h | error-absoluto-relativo, df-adelantadas-atrasadas, propagacion-errores · receta: metodo-vs-exacta-h-optimo | B |  |
| 24-25/parcial1 Ej. 2 · (f) | Gráfica del error total frente a h | truncamiento-redondeo, newton-optimizacion, ajuste-no-lineal · receta: metodo-vs-exacta-h-optimo | A |  |
| 24-25/parcial1 Ej. 2 · (g) | Richardson para DF | richardson, error-absoluto-relativo, df-adelantadas-atrasadas · receta: trapecio-richardson-romberg | A |  |
| parcial1_prueba_parte2_2026 Ej. 2 · (2b) | Por qué un extremo no se mueve (regula falsi) | regula-falsi, biseccion, error-absoluto-relativo · receta: todas-las-raices | A |  |
| parcial1_prueba_parte2_2026 Ej. 2 · (2d) | Orden a partir de los incrementos | orden-convergencia, regula-falsi, newton-raices-multiples · receta: estudio-orden-convergencia | A |  |
| parcial1_prueba_parte2_2026 Ej. 2 · (2e) | Secante y criterio de parada | regula-falsi, orden-convergencia, secante · receta: estudio-orden-convergencia | B |  |
| parcial2_prueba_parte2_2026 Ej. 2 · (2b) | Deducir Richardson | trapecio, richardson, romberg · receta: trapecio-richardson-romberg | B |  |
| parcial2_prueba_parte2_2026 Ej. 2 · (2c) | Aplicar Richardson | richardson, romberg, error-absoluto-relativo · receta: trapecio-richardson-romberg | A |  |
| parcial2_prueba_parte2_2026 Ej. 2 · (2d) | Tabla de Romberg | richardson, romberg, memoizacion-dp · receta: trapecio-richardson-romberg | B |  |

**Conjunto secundario (apartados no usados de ejercicios usados): A (la 1.ª es adecuada) 27/34 · B (adecuada entre las 3 primeras o la receta) 6/34 · C (no aparece) 1/34 · N (sin método numérico) 3.**

