---
id: lagrange
title: Polinomio interpolante de Lagrange
tema: 3
bloque: Interpolación
summary: Único polinomio de grado ≤ n que pasa por n+1 puntos, escrito con las bases l_i(x). Bueno con pocos nodos fiables; malo con muchos nodos equiespaciados (Runge).
chooseIf: Pocos puntos exactos (sin ruido) y debes pasar exactamente por ellos; o te piden la fórmula/a mano.
aliases: [lagrange, polinomio de lagrange, bases de lagrange, polinomio interpolante, interpolacion polinomica]
tags: [interpolar, polinomio, pocos puntos, exacto, a mano, base de lagrange]
keywords: [pasar exactamente por los puntos, polinomio que interpola, base_lagrange, eval_pol_lagrange, scipy.interpolate.lagrange, grado n con n+1 puntos, interpolacion a mano]
functions: [scipy.interpolate.lagrange, np.polyfit, np.polyval]
needs:
  - "n+1 puntos (x_i, y_i) con x_i distintos"
conditions:
  - "Pocos nodos (≲ 8-10) o nodos de Chebyshev"
  - "Datos sin ruido"
solves:
  - "Valor del interpolante en un punto"
  - "Cálculo a mano con 3-4 puntos"
  - "Discutir si es viable interpolar muchos datos (no lo es)"
simpler: [interpolacion-lineal]
alternatives: [newton-diferencias-divididas, neville, spline-cubico, vandermonde]
related: [runge-chebyshev, interpolacion-inversa]
goals: [interpolar]
exams:
  - "Final enero 23-24 · Ej.1a (¿viable Lagrange con 200 datos? No)"
  - "Final enero 23-24 · Ej.1c (scipy.interpolate.lagrange sobre datos promediados)"
source: T3_2 (Interpolación de Lagrange: cálculo efectivo, unicidad, error)
priority: 1
---
## Cuándo utilizarlo
- Pocos puntos **exactos**; piden el polinomio que pasa por ellos o su valor en un punto.
- Cálculo a mano con 3-4 puntos.

## Cuándo NO utilizarlo
- Muchos nodos **equiespaciados**: oscilaciones de Runge en los bordes.
- Datos con **ruido** o cientos de puntos: usa ajuste (mínimos cuadrados).
- Varias evaluaciones con nodos que van creciendo: Newton reutiliza cálculos.

## Fórmula
$$p(x)=\sum_{i=0}^{n} y_i\,\ell_i(x),\qquad \ell_i(x)=\prod_{j\ne i}\frac{x-x_j}{x_i-x_j}$$
Error: $f(x)-p(x)=\dfrac{f^{(n+1)}(\xi)}{(n+1)!}\prod_{i=0}^{n}(x-x_i)$.

## Código mínimo
```python minimo
import numpy as np
from scipy.interpolate import lagrange

x = np.array([0, 2, 3])          # <- nodos
y = np.array([7, 11, 28])        # <- valores
p = lagrange(x, y)               # objeto polinomio (np.poly1d)
print(p(1), p)                   # <- punto a evaluar
```

## Implementación manual
```python manual
def base_lagrange(x_data, i, x_val):
    l = 1.0
    for j in range(len(x_data)):
        if i != j:
            l *= (x_val - x_data[j]) / (x_data[i] - x_data[j])
    return l

def eval_pol_lagrange(x_data, y_data, x_val):
    return sum(y_data[i] * base_lagrange(x_data, i, x_val) for i in range(len(x_data)))
```

## Ejemplo ejecutable
```python ejemplo
x = [0, 2, 3]; y = [7, 11, 28]
print("p(1) =", eval_pol_lagrange(x, y, 1))
print("pasa por los nodos:", [eval_pol_lagrange(x, y, xi) for xi in x])
```
```text salida
p(1) = 4.000000000000001
pasa por los nodos: [7.0, 11.0, 28.0]
```
A mano: $\ell_0(1)=\frac{(1-2)(1-3)}{(0-2)(0-3)}=\frac13$, $\ell_1(1)=\frac{(1-0)(1-3)}{(2-0)(2-3)}=1$, $\ell_2(1)=\frac{(1-0)(1-2)}{(3-0)(3-2)}=-\frac13$ ⇒ $p(1)=\frac73+11-\frac{28}{3}=4$.

## Adaptación
- Cambia `x_data`, `y_data`, `x_val`. Para evaluar en muchos puntos, usa un bucle o `scipy.interpolate.lagrange`.

## Alternativas
- Newton (diferencias divididas): mismo polinomio, más eficiente y ampliable.
- `np.polyfit(x, y, len(x)-1)` (resuelve Vandermonde; mal condicionado con muchos nodos).
- Spline cúbico si hay muchos nodos.

## Problemas frecuentes
- Nodos repetidos → división por cero (si conoces derivadas en un nodo repetido, es Hermite).
- `scipy.interpolate.lagrange` es numéricamente inestable con más de ~20 puntos.
- Extrapolar fuera de $[x_0,x_n]$: el error crece muy rápido.
