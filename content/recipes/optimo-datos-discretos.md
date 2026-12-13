---
id: optimo-datos-discretos
title: Máximo o mínimo de una función dada por datos
temas: [3, 5]
summary: Interpola (spline) o deriva con diferencias finitas, y aplica Newton (o bisección) a la derivada; clasifica con la segunda derivada.
chooseIf: Una magnitud solo se conoce en puntos y piden cuándo es máxima/mínima y cuánto vale.
aliases: [optimo de datos, maximo de datos tabulados, minimo de datos, extremo de una tabla]
tags: [optimizacion, datos, derivar, newton, spline, maximo, minimo]
keywords: [cuando es maxima, valor minimo de los datos, optimo entre nodos, newton para optimos con datos discretos, derivada cero]
exams:
  - "Tercer parcial 23-24 · Ej.1 (óptimo de datos discretos con Newton)"
goals: [extremo-datos, extremo-funcion, derivar]
pipeline: datos → spline (o DF) → f' y f'' → Newton sobre f' → clasificar
---
### Datos
```python
import numpy as np
x = np.linspace(-0.4, 0.4, 17)
y = np.round(40*x**2 - 8*x + 0.5 + 15*x**3, 3)          # <- datos (mínimo cerca de x≈0.1)
i0 = np.argmin(y)
print(f"mínimo en los nodos: x={x[i0]:.2f}, y={y[i0]}")
```

### Interpolante derivable → ficha:spline-cubico
```python
from scipy.interpolate import CubicSpline
cs = CubicSpline(x, y)
```

### Newton sobre la derivada → ficha:newton-optimizacion
```python
xk = x[i0]
for _ in range(20):
    paso = float(cs(xk, 1) / cs(xk, 2)); xk -= paso
    if abs(paso) < 1e-12: break
tipo = "mínimo" if cs(xk, 2) > 0 else "máximo"
print(f"{tipo} en x* ≈ {xk:.5f},  f(x*) ≈ {float(cs(xk)):.5f}")
```
```text salida
mínimo en los nodos: x=0.10, y=0.115
mínimo en x* ≈ 0.09492,  f(x*) ≈ 0.11385
```

## Notas
- Alternativa sin spline: DF centradas para $f'$ y $f''$ en los nodos y Newton restringido a nodos (como JFS), o interpolar la parábola por los 3 nodos alrededor del mínimo.
