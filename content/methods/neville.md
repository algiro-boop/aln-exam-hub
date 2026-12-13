---
id: neville
title: Método de Neville («Power method» del examen)
tema: 3
bloque: Interpolación
summary: Evalúa el polinomio interpolante en UN punto combinando recursivamente polinomios de grado menor; no calcula coeficientes.
chooseIf: Solo necesitas el valor del interpolante en un punto, o el enunciado define la recursión P_k a partir de P_(k-1).
aliases: [neville, power method, interpolacion recursiva, tabla de neville, aitken, polinomios de grado creciente]
tags: [interpolar, polinomio, recursion, un punto, tabla]
keywords: [evaluar el interpolante en un unico punto, P_k a partir de P_(k-1), formato tabular de polinomios, power_method, comparar tiempos con newton]
functions: []
needs:
  - "Puntos (x_i, y_i) y el valor x donde evaluar"
conditions:
  - "x_i distintos"
solves:
  - "Valor del polinomio interpolante en un punto"
  - "Verificar que P_2 pasa por los 3 puntos"
  - "Derivadas o integrales con interpolantes locales de 3 puntos"
simpler: [lagrange]
alternatives: [newton-diferencias-divididas, lagrange]
related: [derivar-interpolante, gauss-legendre]
goals: [interpolar]
exams:
  - "Parcial 2 23-24 · Ej.1 (Power method: implementación, tiempos, derivada y Gauss de 2 puntos)"
source: T3_2 (polinomio interpolante); el método se define en el enunciado del examen
priority: 2
extra: El nombre «Power method» es el que usa el examen; en la bibliografía es el algoritmo de Neville.
---
## Cuándo utilizarlo
- Una evaluación $p(x^*)$ sin necesitar los coeficientes.
- El enunciado da la recursión
$P[x_i..x_{i+k}]=\dfrac{(x-x_{i+k})P[x_i..x_{i+k-1}]-(x-x_i)P[x_{i+1}..x_{i+k}]}{x_i-x_{i+k}}$.

## Cuándo NO utilizarlo
- Muchas evaluaciones del mismo polinomio: Newton (coeficientes una vez + Horner) es más eficiente.

## Fórmula
$P_0[x_i]=y_i$ y, para $k\ge1$:
$$P[x_i,\dots,x_{i+k}]=\frac{(x-x_{i+k})\,P[x_i,\dots,x_{i+k-1}]+(x_i-x)\,P[x_{i+1},\dots,x_{i+k}]}{x_i-x_{i+k}}$$
Coste $\mathcal O(n^2)$ por evaluación.

## Código mínimo
```python minimo
def neville(x_data, y_data, x):
    P = list(map(float, y_data))                 # columna k = 0
    n = len(x_data)
    for k in range(1, n):
        for i in range(n - k):
            P[i] = ((x - x_data[i + k]) * P[i] + (x_data[i] - x) * P[i + 1]) / (x_data[i] - x_data[i + k])
    return P[0]

print(neville([0, 2, 3], [7, 11, 28], 1))       # <- datos y punto
```

## Implementación manual
```python manual
import numpy as np

def power_method(x_data, y_data, x_val):
    """Igual que neville() pero guardando la tabla completa (útil para explicarla)."""
    n = len(x_data)
    T = np.zeros((n, n))
    T[:, 0] = y_data
    for k in range(1, n):
        for i in range(n - k):
            T[i, k] = ((x_val - x_data[i + k]) * T[i, k - 1] + (x_data[i] - x_val) * T[i + 1, k - 1]) / (
                x_data[i] - x_data[i + k])
    return T[0, n - 1], T
```

## Ejemplo ejecutable
```python ejemplo
from scipy.interpolate import lagrange
xs = [1.0, 2.5, 4.0, 7.0]; ys = [2.0, -1.0, 3.0, 0.5]
v, T = power_method(xs, ys, 3.3)
print(f"Neville: {v:.10f}   Lagrange: {lagrange(xs, ys)(3.3):.10f}")

# derivada en x1 con el interpolante de 3 puntos evaluado en los puntos medios
x3, y3 = [0.0, 0.5, 1.0], [0.0, 0.25, 1.0]      # y = x^2
xm1, xp1 = 0.25, 0.75
d = (power_method(x3, y3, xp1)[0] - power_method(x3, y3, xm1)[0]) / (xp1 - xm1)
print("derivada en 0.5:", d)                      # exacta 1.0
```
```text salida
Neville: 0.7631111111   Lagrange: 0.7631111111
derivada en 0.5: 1.0
```

## Adaptación
- Cambia `x_data`, `y_data`, `x_val`. Para derivar o integrar «con el interpolante», llama a la función en los puntos que te pidan (puntos medios, nodos de Gauss…).

## Alternativas
- Newton con diferencias divididas, Lagrange, `scipy.interpolate.lagrange`.

## Problemas frecuentes
- Signo del segundo término: es $(x_i-x)$, no $(x-x_i)$, si el denominador es $(x_i-x_{i+k})$.
- Medir tiempos con una única repetición: usa muchas y `time.perf_counter()`.
