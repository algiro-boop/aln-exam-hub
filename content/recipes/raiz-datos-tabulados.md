---
id: raiz-datos-tabulados
title: ¿Cuándo alcanza un valor? Raíz de datos tabulados
temas: [3, 5]
summary: Resta el valor objetivo, localiza TODOS los cambios de signo entre nodos y refina cada cruce con interpolación lineal, spline + Brent o (solo si los datos son monótonos) interpolación inversa.
chooseIf: Datos y(t) y piden en qué instante y vale un valor, o la raíz de una función tabulada.
aliases: [cuando alcanza, instante en que vale, raiz de tabla, cruce de un umbral]
tags: [raices, datos, interpolar, umbral, inversa]
keywords: [en que instante alcanza el valor, cuando supera, cruce por cero de los datos, interpolacion inversa, raiz entre nodos]
exams:
  - "Final junio 22-23 · Ej.1 (raíz de una función conocida en una malla)"
goals: [cruce-umbral, raiz, todas-las-soluciones, interpolar]
pipeline: y − valor → todos los cambios de signo → cada cruce: lineal | spline + brentq | inversa (si es monótona)
---
### Datos
```python
import numpy as np
t = np.linspace(0, 10, 11)                                          # <- instantes
T = np.round(20 + 60*(1 - np.exp(-0.3*t)), 2)                       # <- temperatura
objetivo = 60.0                                                     # <- valor buscado
g = T - objetivo
```

### Localizar TODOS los cambios de signo → ficha:cruces-umbral
```python
tramos = np.where(g[:-1] * g[1:] < 0)[0]                            # todos, no solo el primero
exactos = t[g == 0]                                                 # nodos que valen justo el objetivo
print("tramos con cruce:", [(float(t[i]), float(t[i+1])) for i in tramos], " nodos exactos:", exactos.tolist())
```

### Refinar cada cruce: lineal, spline e inversa → ficha:raiz-de-datos
```python
from scipy.interpolate import CubicSpline
from scipy.optimize import brentq
cs = CubicSpline(t, g)
monotona = np.all(np.diff(T) > 0) or np.all(np.diff(T) < 0)        # la inversa solo vale si es monótona
for i in tramos:
    lin = t[i] - g[i] * (t[i+1] - t[i]) / (g[i+1] - g[i])          # interpolación lineal (variación lineal)
    spl = brentq(cs, t[i], t[i+1])                                  # modelo spline
    inv = float(CubicSpline(T, t)(objetivo)) if monotona else None
    print(f"lineal {lin:.4f} | spline {spl:.4f} | inversa {inv:.4f}" if inv is not None else f"lineal {lin:.4f} | spline {spl:.4f}")
print(f"exacta {-np.log(1 - 40/60) / 0.3:.4f}")
```
```text salida
tramos con cruce: [(3.0, 4.0)]  nodos exactos: []
lineal 3.6946 | spline 3.6614 | inversa 3.6612
exacta 3.6620
```

## Notas
- La interpolación inversa solo es válida si los datos son **monótonos**: con datos que suben y bajan, $t(y)$ no es una función.
- Si el enunciado dice que la magnitud **varía linealmente** entre mediciones, la respuesta es la columna «lineal».
- Nodos que valen exactamente el objetivo: están en `exactos` (no se cuentan dos veces).
