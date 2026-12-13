---
id: posicion-velocidad-hermite
title: Posiciones y velocidades conocidas → trayectoria con Hermite
temas: [3, 5]
summary: Si en cada instante conoces posición y velocidad, interpola con Hermite (cúbica a trozos con derivadas); después evalúa, deriva para la aceleración o busca cuándo se alcanza una posición.
chooseIf: Datos con y e y' en los nodos (posición + velocidad, valor + pendiente).
aliases: [hermite posicion velocidad, trayectoria con derivadas, interpolar con pendientes]
tags: [interpolar, hermite, derivadas conocidas, trayectoria, raices]
keywords: [posiciones y velocidades, valores y derivadas en los nodos, trayectoria suave, cuando alcanza la posicion, aceleracion con hermite]
exams:
  - "Final junio 25-26 · Ej.2 (Hermite a trozos para una trayectoria)"
goals: [interpolar, derivar]
pipeline: (t, x, v) → Hermite a trozos → evaluar/derivar → raíz de x(t) − objetivo
---
Datos inventados de un objeto lanzado: posición (m) y velocidad (m/s).

### Datos
```python
import numpy as np
t = np.array([0.0, 0.5, 1.0, 1.5, 2.0])          # <- instantes
x = np.array([0.0, 3.8, 5.1, 3.9, 0.2])          # <- posiciones
v = np.array([10.0, 5.1, 0.2, -4.9, -9.8])       # <- velocidades
```

### Interpolante de Hermite → ficha:hermite-a-trozos
```python
from scipy.interpolate import CubicHermiteSpline
H = CubicHermiteSpline(t, x, v)
print(f"x(0.75) ≈ {float(H(0.75)):.4f}   a(0.75) ≈ {float(H(0.75, 2)):.3f}")
```

### Altura máxima (v = 0) → ficha:newton-optimizacion
```python
from scipy.optimize import brentq
t_max = brentq(lambda s: H(s, 1), 0.5, 1.5)
print(f"altura máxima {float(H(t_max)):.4f} m en t = {t_max:.4f} s")
```

### ¿Cuándo vuelve a estar a 2 m? → ficha:interpolacion-inversa
```python
t2 = brentq(lambda s: H(s) - 2.0, t_max, 2.0)
print(f"x = 2 m en t ≈ {t2:.4f} s")
```
```text salida
x(0.75) ≈ 4.7562   a(0.75) ≈ -9.800
altura máxima 5.1019 m en t = 1.0186 s
x = 2 m en t ≈ 1.7966 s
```

## Notas
- Con pocos nodos, el Hermite global (un solo polinomio de grado $2n+1$) también sirve, pero a trozos es más estable.
