---
id: runge-chebyshev-comparacion
title: Fenómeno de Runge: nodos equiespaciados frente a Chebyshev
temas: [3]
summary: Interpola con n nodos equiespaciados y de Chebyshev, mide el error máximo en una malla fina y observa cómo uno diverge y el otro converge; spline como alternativa.
chooseIf: Piden explicar por qué aumentar el grado empeora la interpolación o comparar distribuciones de nodos.
aliases: [runge, chebyshev, oscilaciones en los extremos, comparar nodos]
tags: [interpolar, runge, chebyshev, error maximo, nodos]
keywords: [oscilaciones en los extremos, aumentar el numero de nodos empeora, nodos de chebyshev cos((2i+1) pi / 2n), error maximo]
exams:
  - "Primer parcial 25-26 · Ej.2 (nodos equiespaciados y de Chebyshev)"
goals: [interpolar, error, comparar-metodos]
pipeline: nodos equi/Chebyshev → interpolante → error máximo frente a n → conclusión
---
### Nodos → ficha:runge-chebyshev
```python
import numpy as np
from scipy.interpolate import BarycentricInterpolator, CubicSpline
f = lambda x: 1 / (1 + 25*x**2)
xt = np.linspace(-1, 1, 2001)
cheb = lambda n: np.cos((2*np.arange(n) + 1) * np.pi / (2*n))
```

### Error máximo frente a n → ficha:lagrange
```python
for n in [5, 11, 21]:
    xe, xc = np.linspace(-1, 1, n), np.sort(cheb(n))
    ee = np.max(np.abs(BarycentricInterpolator(xe, f(xe))(xt) - f(xt)))
    ec = np.max(np.abs(BarycentricInterpolator(xc, f(xc))(xt) - f(xt)))
    es = np.max(np.abs(CubicSpline(xe, f(xe))(xt) - f(xt)))
    print(f"n={n:2d}  equiespaciados {ee:9.2e}  Chebyshev {ec:.2e}  spline {es:.2e}")
```
```text salida
n= 5  equiespaciados  4.38e-01  Chebyshev 4.02e-01  spline 3.17e-01
n=11  equiespaciados  1.92e+00  Chebyshev 1.09e-01  spline 2.20e-02
n=21  equiespaciados  5.98e+01  Chebyshev 1.53e-02  spline 3.18e-03
```
