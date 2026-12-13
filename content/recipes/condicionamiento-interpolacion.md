---
id: condicionamiento-interpolacion
title: Interpolación por Vandermonde y condicionamiento frente a n
temas: [2, 3]
summary: Monta la matriz de Vandermonde, resuelve los coeficientes, estudia cond(V) al crecer n y compara con una forma sin sistema (Lagrange/baricéntrica).
chooseIf: Piden interpolar resolviendo el sistema lineal y analizar por qué empeora al aumentar el número de puntos.
aliases: [vandermonde condicionamiento, interpolacion y cond, coeficientes del polinomio interpolador]
tags: [interpolar, condicionamiento, vandermonde, sistema lineal, lagrange]
keywords: [matriz de vandermonde, numero de condicion crece con n, cifras perdidas, comparar con lagrange, coeficientes del polinomio]
exams:
  - "Primer parcial 25-26 · Ej.2 (interpolación polinómica y condicionamiento)"
goals: [condicionamiento, interpolar]
pipeline: nodos → V → resolver → cond(V) frente a n → comparar con baricéntrica
---
### Sistema de Vandermonde → ficha:vandermonde
```python
import numpy as np
f = lambda x: 1 / (1 + x**2)                          # <- función a interpolar
def interp_vander(n):
    x = np.linspace(0, 5, n)
    V = np.vander(x, increasing=True)
    c = np.linalg.solve(V, f(x))
    return x, V, c
```

### Condicionamiento frente a n → ficha:condicionamiento-matriz
```python
from scipy.interpolate import BarycentricInterpolator
xt = np.linspace(0, 5, 401)
for n in [5, 10, 15, 20, 25]:
    x, V, c = interp_vander(n)
    e_v = np.max(np.abs(np.polynomial.polynomial.polyval(xt, c) - BarycentricInterpolator(x, f(x))(xt)))
    print(f"n={n:2d} cond={np.linalg.cond(V):.1e}  |Vandermonde − baricéntrica|máx = {e_v:.1e}")
```
```text salida aprox
n= 5 cond=4.3e+03  |Vandermonde − baricéntrica|máx = 6.0e-16
n=10 cond=2.7e+09  |Vandermonde − baricéntrica|máx = 8.3e-13
n=15 cond=2.6e+15  |Vandermonde − baricéntrica|máx = 5.0e-09
n=20 cond=1.0e+21  |Vandermonde − baricéntrica|máx = 2.0e-05
n=25 cond=5.7e+24  |Vandermonde − baricéntrica|máx = 2.2e-05
```

## Notas
- La diferencia entre las dos formas del **mismo** polinomio crece con cond(V): es error de redondeo amplificado, no del interpolante.
