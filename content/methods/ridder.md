---
id: ridder
title: Método de Ridder
tema: 5
bloque: Raíces
summary: Método cerrado que usa el punto medio y una corrección exponencial; convergencia cuadrática manteniendo siempre la raíz acotada.
chooseIf: Quieres robustez de método cerrado con convergencia rápida, o el enunciado pide explícitamente Ridder.
aliases: [ridder, metodo de ridder, ridders]
tags: [raices, metodo cerrado, cambio de signo, cuadratica, robusto]
keywords: [punto medio y correccion exponencial, sqrt(f3^2 - f1 f2), metodo cerrado rapido, ridders]
functions: [scipy.optimize.ridder]
needs:
  - "f continua y [a, b] con cambio de signo"
conditions:
  - "Cambio de signo"
solves:
  - "Raíz rápida y acotada"
simpler: [biseccion]
alternatives: [biseccion, regula-falsi, scipy-raices]
related: [orden-convergencia]
goals: [raiz]
exams:
  - "Teoría T5 (Parte 1); en Parte 2 aparece como alternativa de método cerrado"
source: T5 Búsqueda de raíces (ridder)
priority: 3
---
## Cuándo utilizarlo
- Método cerrado con convergencia rápida sin derivada.

## Cuándo NO utilizarlo
- Sin cambio de signo en el intervalo.

## Fórmula
$x_3=\frac{x_1+x_2}{2}$, $\;x_4=x_3+(x_3-x_1)\dfrac{\operatorname{sign}(f_1-f_2)\,f_3}{\sqrt{f_3^2-f_1f_2}}$; se elige el nuevo par con cambio de signo entre $\{x_1,x_2,x_3,x_4\}$.

## Código mínimo
```python minimo
from scipy.optimize import ridder
import numpy as np

print(ridder(lambda x: np.exp(x) - 3*x, 0, 1))     # <- f, a, b
```

## Implementación manual
```python manual
import math

def ridder(f, a, b, tol=1e-12, max_iter=100):
    fa, fb = f(a), f(b)
    if fa == 0: return a
    if fb == 0: return b
    if fa * fb > 0: raise ValueError("Sin cambio de signo")
    x_old = None
    for _ in range(max_iter):
        c = 0.5 * (a + b); fc = f(c)
        s = math.sqrt(fc**2 - fa * fb)
        if s == 0: return c
        dx = (c - a) * fc / s
        if fa - fb < 0: dx = -dx
        x = c + dx; fx = f(x)
        if x_old is not None and abs(x - x_old) < tol * max(1.0, abs(x)):
            return x
        x_old = x
        if fc * fx < 0:   a, fa, b, fb = c, fc, x, fx
        elif fa * fx < 0: b, fb = x, fx
        else:             a, fa = x, fx
        if a > b: a, fa, b, fb = b, fb, a, fa
        if fx == 0: return x
    return x
```

## Ejemplo ejecutable
```python ejemplo
r = ridder(lambda x: math.exp(x) - 3*x, 0, 1)
print(f"raíz ≈ {r:.12f}   f(r) = {math.exp(r) - 3*r:.1e}")
```
```text salida
raíz ≈ 0.619061286736   f(r) = -2.2e-16
```

## Adaptación
- Cambia `f`, `a`, `b`, `tol`.

## Alternativas
- `scipy.optimize.ridder`, `brentq`.

## Problemas frecuentes
- Signo de la corrección: depende de `sign(f(a) - f(b))`.
- Reordenar el intervalo tras actualizar (los extremos pueden intercambiarse).
