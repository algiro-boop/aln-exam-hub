---
id: ley-lineal-magnitudes-derivadas
title: Ley lineal entre una magnitud y su derivada (p. ej. dσ/dε = a + bσ)
temas: [3]
summary: Calcula la derivada de los datos con diferencias finitas de orden 2, y haz una regresión lineal de la derivada frente a la magnitud para obtener a y b.
chooseIf: El enunciado da una ley Y' = a + b·Y (módulo tangente, tasa de crecimiento…) y datos de Y frente a X.
aliases: [modulo tangente, ley lineal con derivada, regresion de la derivada, constantes a y b]
tags: [derivar, regresion, ley lineal, constantes, diferencias finitas]
keywords: [dsigma/depsilon = a + b sigma, modulo tangente, determinar a y b, derivada de segundo orden, regresion lineal de la derivada frente a la magnitud]
exams:
  - "Simulacro parcial 2 2026-27 · Ej.1 y Parcial 2 22-23 · Ej.2 (módulo tangente)"
goals: [ajustar, derivar]
pipeline: (X, Y) → Y' por DF orden 2 → regresión Y' frente a Y → a, b → validar
---
Datos inventados: tensión-deformación de un material que cumple $d\sigma/d\varepsilon=a+b\sigma$.

### Datos
```python
import numpy as np
eps = np.linspace(0, 0.03, 16)                             # <- deformación
a_r, b_r = 200.0, -15.0
sig = (a_r / -b_r) * (1 - np.exp(b_r * eps))               # solución exacta de la ley
sig = np.round(sig, 4)                                     # <- tensiones medidas
```

### Derivada de orden 2 en todos los nodos → ficha:df-centradas
```python
dsig = np.gradient(sig, eps, edge_order=2)
```

### Regresión de la derivada frente a σ → ficha:regresion-lineal
```python
from scipy import stats
r = stats.linregress(sig, dsig)
print(f"a ≈ {r.intercept:.2f} (200)   b ≈ {r.slope:.3f} (−15)   R² = {r.rvalue**2:.6f}")
```

### Validación: integrar la ley con a, b → ficha:error-absoluto-relativo
```python
a, b = r.intercept, r.slope
sig_modelo = (a / -b) * (1 - np.exp(b * eps))
print(f"error relativo máximo del modelo: {np.max(np.abs(sig_modelo[1:] - sig[1:]) / sig[1:]):.1e}")
```
```text salida
a ≈ 200.02 (200)   b ≈ -15.003 (−15)   R² = 0.999999
error relativo máximo del modelo: 1.2e-04
```

## Notas
- Usa orden 2 también en los extremos (`edge_order=2` o fórmulas de 3 puntos): con orden 1 los extremos sesgan la regresión.
