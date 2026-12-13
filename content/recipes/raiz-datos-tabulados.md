---
id: raiz-datos-tabulados
title: ¿Cuándo alcanza un valor? Raíz de datos tabulados
temas: [3, 5]
summary: Resta el valor objetivo, localiza el cambio de signo entre nodos y refina con interpolación lineal, spline + Brent o interpolación inversa.
chooseIf: Datos y(t) y piden en qué instante y vale un valor, o la raíz de una función tabulada.
aliases: [cuando alcanza, instante en que vale, raiz de tabla, cruce de un umbral]
tags: [raices, datos, interpolar, umbral, inversa]
keywords: [en que instante alcanza el valor, cuando supera, cruce por cero de los datos, interpolacion inversa, raiz entre nodos]
exams:
  - "Final junio 22-23 · Ej.1 (raíz de una función conocida en una malla)"
pipeline: y − valor → cambio de signo → (lineal | spline + brentq | interpolación inversa)
---
### Datos
```python
import numpy as np
t = np.linspace(0, 10, 11)                                          # <- instantes
T = np.round(20 + 60*(1 - np.exp(-0.3*t)), 2)                       # <- temperatura
objetivo = 60.0                                                     # <- valor buscado
g = T - objetivo
```

### Localizar el cambio de signo → ficha:busqueda-incremental
```python
i = np.where(np.sign(g[:-1]) * np.sign(g[1:]) < 0)[0][0]
print(f"entre t={t[i]} y t={t[i+1]}")
```

### Refinar: lineal, spline e inversa → ficha:raiz-de-datos
```python
from scipy.interpolate import CubicSpline
from scipy.optimize import brentq
lin = t[i] - g[i] * (t[i+1] - t[i]) / (g[i+1] - g[i])
spl = brentq(CubicSpline(t, g), t[i], t[i+1])
inv = float(CubicSpline(T, t)(objetivo))                             # T monótona → x(y)
exacta = -np.log(1 - 40/60) / 0.3
print(f"lineal {lin:.4f} | spline {spl:.4f} | inversa {inv:.4f} | exacta {exacta:.4f}")
```
```text salida
entre t=3.0 y t=4.0
lineal 3.6946 | spline 3.6614 | inversa 3.6612 | exacta 3.6620
```

## Notas
- La interpolación inversa solo es válida si los datos son **monótonos** en el tramo.
