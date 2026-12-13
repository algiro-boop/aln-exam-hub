---
id: velocidad-posicion-aceleracion
title: Velocidad medida → distancia recorrida, posición y aceleración
temas: [3]
summary: A partir de v(t) en nodos: distancia total con trapecio/Simpson, posición x(t) con integral acumulada, aceleración con diferencias finitas y valores fuera de los nodos con spline.
chooseIf: Te dan velocidades en instantes y piden distancia, posición en un instante, aceleración o cuándo se alcanza una posición.
aliases: [velocidad a distancia, distancia recorrida, aceleracion a partir de velocidad, cinematica con datos]
tags: [integrar, derivar, datos, velocidad, posicion, aceleracion, cinematica]
keywords: [distancia recorrida a partir de la velocidad, posicion en cada instante, aceleracion en t, velocidad medida en instantes, x(t) = integral de v, a = dv/dt]
exams:
  - "Patrón recurrente en Parte 2 de T3 (cinemática con datos tabulados)"
goals: [integrar, derivar]
pipeline: datos v(t) → integrar (trapecio/acumulada) → derivar (DF) → evaluar fuera de nodos (spline)
---
Datos inventados: velocidad de un vehículo medida cada 2 s (no equiespaciada al final).

### Datos
```python
import numpy as np
t = np.array([0, 2, 4, 6, 8, 10, 13, 16.0])                 # <- instantes (s)
v = np.array([0, 3.1, 5.8, 8.0, 9.6, 10.5, 11.0, 11.2])     # <- velocidades (m/s)
```

### Distancia total (área bajo v) → ficha:trapecio
Trapecio admite paso no uniforme; Simpson de SciPy también.
```python
from scipy.integrate import simpson
print(f"distancia (trapecio) = {np.trapezoid(v, t):.2f} m   (Simpson) = {simpson(v, x=t):.2f} m")
```

### Posición en cada instante → ficha:integral-acumulada
```python
from scipy.integrate import cumulative_trapezoid
x = cumulative_trapezoid(v, t, initial=0)                   # <- x(0) = 0
print("x(t) =", np.round(x, 1))
```

### Aceleración en los nodos → ficha:derivar-tabla
`np.gradient` usa centradas en el interior y fórmulas de orden 2 en los extremos (acepta paso variable).
```python
a = np.gradient(v, t, edge_order=2)
print("a(t) =", np.round(a, 3))
```

### Valores fuera de los nodos → ficha:spline-cubico
```python
from scipy.interpolate import CubicSpline
cs = CubicSpline(t, v)
print(f"v(5) ≈ {float(cs(5)):.3f}  a(5) ≈ {float(cs(5, 1)):.3f}  x(5) ≈ {float(cs.integrate(0, 5)):.3f}")
```
```text salida
distancia (trapecio) = 129.05 m   (Simpson) = 129.79 m
x(t) = [  0.    3.1  12.   25.8  43.4  63.5  95.8 129. ]
a(t) = [1.65  1.45  1.225 0.95  0.625 0.337 0.117 0.017]
v(5) ≈ 6.968  a(5) ≈ 1.101  x(5) ≈ 18.528
```

## Notas
- Si piden «¿cuándo ha recorrido 50 m?», busca la raíz de $x(t)-50$ (ver receta de raíz de datos tabulados).
