---
id: integral-acumulada-regresion
title: Ley lineal con una integral acumulada (∫ y dt = a + b·y)
temas: [3]
summary: Calcula la integral acumulada de los datos con trapecio, y haz la regresión de esa integral frente a la variable para obtener las constantes.
chooseIf: La ley relaciona una magnitud con su integral (acumulado) en lugar de con su derivada.
aliases: [integral acumulada y regresion, ley integral, acumulado frente a magnitud]
tags: [integrar, acumulada, regresion, ley lineal, constantes]
keywords: [integral de r dt = a + b r, integral acumulada, cumulative_trapezoid, regresion lineal de la integral]
exams:
  - "Parcial 3 22-23 · Ej.3 (∫ r dt = a + b r)"
goals: [integrar, ajustar]
pipeline: (t, y) → integral acumulada (trapecio) → regresión frente a y → a, b
---
### Datos
```python
import numpy as np
t = np.linspace(0, 5, 26)                       # <- tiempos
y = 3 * np.exp(-0.4 * t)                        # <- magnitud (cumple ∫₀ᵗ y = 7.5 − 2.5·y)
```

### Integral acumulada → ficha:integral-acumulada
```python
from scipy.integrate import cumulative_trapezoid
Iy = cumulative_trapezoid(y, t, initial=0)
```

### Regresión de la integral frente a y → ficha:regresion-lineal
```python
from scipy import stats
r = stats.linregress(y, Iy)
print(f"a ≈ {r.intercept:.4f} (7.5)   b ≈ {r.slope:.4f} (−2.5)   R² = {r.rvalue**2:.6f}")
```
```text salida
a ≈ 7.5040 (7.5)   b ≈ -2.5013 (−2.5)   R² = 1.000000
```

## Notas
- El error del trapecio (orden $h^2$) se nota en las constantes; con Simpson acumulado o un $h$ menor mejora.
