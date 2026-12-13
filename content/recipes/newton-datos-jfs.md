---
id: newton-datos-jfs
title: Newton sobre datos discretos (JFS) con salvaguardas
temas: [3, 5]
summary: Derivada por diferencias centradas en el nodo actual, paso de Newton, redondeo al nodo más cercano, máximo de iteraciones y detección de ciclos; se compara con una raíz entre nodos.
chooseIf: Piden adaptar Newton a una función conocida solo en una malla.
aliases: [jfs, newton discreto, newton en malla, steffensen discreto]
tags: [raices, datos, newton, diferencias finitas, nodos, salvaguardas]
keywords: [newton no es aplicable directamente, trabajar con los nodos de la discretizacion, diferencias centradas de segundo orden, limitar el numero de iteraciones, ciclo entre nodos]
exams:
  - "Final junio 22-23 · Ej.1 (método JFS)"
goals: [raiz]
pipeline: (x, y) → DF centrada en nodo → paso Newton → nodo más cercano → parar/ciclo → comparar
---
### Datos
```python
import numpy as np
x = np.linspace(0, 3, 61)                                   # h = 0.05
y = np.round(np.tanh(2*(x - 1.37)) + 0.1*(x - 1.37), 4)     # <- tabla (raíz ≈ 1.37)
```

### JFS con salvaguardas → ficha:raiz-de-datos
```python
def jfs(x0, x, y, tolerance=1e-2, max_iter=50):
    h = x[1] - x[0]
    i = int(np.argmin(np.abs(x - x0))); visitados = {i}
    for _ in range(max_iter):
        i = min(max(i, 1), len(x) - 2)
        dy = (y[i+1] - y[i-1]) / (2*h)
        if dy == 0:
            return None
        x_new = x[i] - y[i]/dy
        if not (x[0] <= x_new <= x[-1]):                     # se sale de la malla
            return None
        j = int(np.argmin(np.abs(x - x_new)))
        if abs(x[j] - x[i]) < tolerance or j in visitados:   # convergido o ciclo
            return x[j]
        visitados.add(j); i = j
    return None
for x0 in [1.2, 1.6, 0.3]:
    print(f"JFS desde {x0}: {jfs(x0, x, y)}")
```

### Comparar con raíz entre nodos → ficha:criterios-parada
```python
from scipy.interpolate import CubicSpline
from scipy.optimize import brentq
print(f"spline + brentq: {brentq(CubicSpline(x, y), 1.0, 2.0):.5f}")
```
```text salida
JFS desde 1.2: 1.35
JFS desde 1.6: 1.35
JFS desde 0.3: None
spline + brentq: 1.37001
```

## Notas
- Desde 0.3 la función es casi plana (tanh saturada): $y'\approx0.1$ y el paso de Newton sale de la malla. Como Newton, JFS necesita un valor inicial cercano; combínalo con un cambio de signo previo (búsqueda incremental) para elegir $x_0$.
- JFS solo devuelve nodos: su error es del orden de $h$. Explica esta limitación si piden comparar.
