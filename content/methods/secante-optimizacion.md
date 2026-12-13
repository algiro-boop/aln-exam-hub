---
id: secante-optimizacion
title: Secante para optimización (raíz de f' sin f'')
tema: 5
bloque: Optimización
summary: Aplica la secante a f'(x) = 0: x_{n+1} = x_n − f'(x_n)(x_n − x_{n−1})/(f'(x_n) − f'(x_{n−1})). Solo necesita f' (o aproximarla); orden ≈1.618.
chooseIf: Buscas un óptimo, tienes f' (o puedes aproximarla) pero no f''.
aliases: [secante optimizacion, secante sobre f', optimo sin segunda derivada, quasi newton 1d]
tags: [optimizacion, secante, maximo, minimo, sin segunda derivada]
keywords: [secante aplicada a f'(x) = 0, dos valores iniciales, minimizar funcion de perdida en una variable, S*(lambda), derivada numerica de la perdida]
functions: [scipy.optimize.minimize_scalar]
needs:
  - "f' (o f para derivarla numéricamente) y dos valores iniciales"
conditions:
  - "Valores iniciales cerca del óptimo"
solves:
  - "Óptimo sin segunda derivada"
  - "Minimizar una pérdida de un parámetro"
simpler: []
alternatives: [newton-optimizacion, seccion-aurea]
related: [secante, ajuste-no-lineal, orden-convergencia]
goals: [extremo-funcion]
exams:
  - "Final enero 25-26 · Ej.2b-c (secante sobre f'; S*(λ) con A concentrado)"
source: T5 (secante) aplicado a f'
priority: 2
---
## Cuándo utilizarlo
- Óptimo de una función de una variable sin $f''$.

## Cuándo NO utilizarlo
- Si tienes $f''$ barata: Newton es más rápido.

## Fórmula
$$x_{n+1}=x_n-f'(x_n)\frac{x_n-x_{n-1}}{f'(x_n)-f'(x_{n-1})}$$

## Código mínimo
```python minimo
import numpy as np

df = lambda x: 2*(x - 3) + 2*np.cos(x)      # <- f'
x0, x1 = 3.0, 4.0                           # <- dos iniciales
for _ in range(50):
    x0, x1 = x1, x1 - df(x1) * (x1 - x0) / (df(x1) - df(x0))
    if abs(x1 - x0) < 1e-12: break
print(x1)
```

## Implementación manual
```python manual
def secant_optimize(df, x0, x1, tol=1e-10, max_iter=100):
    hist = [x0, x1]
    for _ in range(max_iter):
        g0, g1 = df(x0), df(x1)
        if g1 == g0:
            break
        x0, x1 = x1, x1 - g1 * (x1 - x0) / (g1 - g0)
        hist.append(x1)
        if abs(x1 - x0) < tol * max(1.0, abs(x1)):
            break
    return x1, hist
```

## Ejemplo ejecutable
```python ejemplo
import numpy as np
df = lambda x: 2*(x - 3) + 2*np.cos(x)
x, h = secant_optimize(df, 3.0, 4.0)
print(f"x* = {x:.10f}  iteraciones = {len(h) - 2}")
f = lambda x: (x - 3)**2 + 2*np.sin(x)
dfn = lambda x, h=1e-6: (f(x + h) - f(x - h)) / (2*h)      # f' numérica
print(f"con f' numérica: x* = {secant_optimize(dfn, 3.0, 4.0)[0]:.8f}")
```
```text salida
x* = 3.7943886127  iteraciones = 6
con f' numérica: x* = 3.79438861
```

## Adaptación
- Si solo tienes $f$, define `df` por diferencias centradas.

## Alternativas
- Sección áurea (no necesita derivadas, siempre acotada).

## Problemas frecuentes
- Mezclar $f$ y $f'$ en la fórmula (hay que usar $f'$ en todas partes).
