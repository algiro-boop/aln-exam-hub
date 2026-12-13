---
id: spline-cubico
title: Spline cúbico (natural y sujeto)
tema: 3
bloque: Interpolación
summary: Cúbicas por tramos con continuidad C² resolviendo un sistema tridiagonal para las curvaturas k_i; natural (k₀ = kₙ = 0) o sujeto (pendientes dadas).
chooseIf: Muchos puntos fiables y quieres una curva suave con derivadas continuas, sin Runge.
aliases: [spline, spline cubico, spline natural, spline sujeto, cubicspline, curvaturas]
tags: [interpolar, a trozos, suave, C2, sistema tridiagonal, derivadas, muchos puntos]
keywords: [spline natural, spline sujeto, condiciones de cierre, curva suave por los puntos, evaluar spline, derivada del spline, k_i curvaturas, bc_type]
functions: [scipy.interpolate.CubicSpline, np.linalg.solve, np.searchsorted]
needs:
  - "Tabla (x_i, y_i) con x creciente y sin repetidos"
conditions:
  - "Datos sin ruido apreciable (el spline pasa por todos)"
  - "Sin saltos (si los hay, un spline por tramo)"
solves:
  - "Interpolar muchos puntos con suavidad"
  - "Derivadas e integrales a partir de los datos"
  - "Sistema para el spline natural a mano (2-3 intervalos)"
simpler: [interpolacion-lineal]
alternatives: [hermite-a-trozos, interpolacion-lineal, lagrange]
related: [derivar-interpolante, interpolacion-inversa]
goals: [interpolar]
exams:
  - "Parcial 3 25-26 · Ej.1a (¿spline sobre datos con saltos y ruido? No)"
  - "Parcial 3 24-25 · Ej.1d (interpolar para estimar en t = 1.1)"
source: T3_4 (Splines cúbicos: cálculo efectivo, forma matricial, spline sujeto)
priority: 1
---
## Cuándo utilizarlo
- Muchos datos **limpios** y necesitas una curva suave con $f'$ y $f''$ continuas.
- Evaluar, derivar o integrar a partir de datos.

## Cuándo NO utilizarlo
- Datos con **ruido**: el spline pasa por todos los puntos y sigue el ruido → ajuste.
- **Discontinuidades** (serrucho): oscila cerca del salto → segmenta y trata cada tramo.

## Fórmula
Curvaturas $k_i=s''(x_i)$; ecuaciones interiores:
$$h_{i-1}k_{i-1}+2(h_{i-1}+h_i)k_i+h_ik_{i+1}=6\Big(\frac{y_{i+1}-y_i}{h_i}-\frac{y_i-y_{i-1}}{h_{i-1}}\Big)$$
Natural: $k_0=k_n=0$. Sujeto: $2h_0k_0+h_0k_1=6\big(\tfrac{y_1-y_0}{h_0}-y'_0\big)$ (y análoga en el otro extremo).

## Código mínimo
```python minimo
import numpy as np
from scipy.interpolate import CubicSpline

x = np.array([0.0, 1.0, 2.0])              # <- nodos
y = np.array([1.0, 3.0, 2.0])              # <- valores
s = CubicSpline(x, y, bc_type='natural')   # <- o bc_type=((1, d0), (1, dn)) sujeto
print(s(1.5), s(1.5, 1), s.integrate(0, 2))
```

## Implementación manual
```python manual
import numpy as np

def spline_natural(x, y):
    n = len(x)
    A = np.zeros((n, n)); b = np.zeros(n)
    A[0, 0] = A[-1, -1] = 1
    for i in range(1, n - 1):
        h1, h2 = x[i] - x[i - 1], x[i + 1] - x[i]
        A[i, i - 1:i + 2] = [h1, 2 * (h1 + h2), h2]
        b[i] = 6 * ((y[i + 1] - y[i]) / h2 - (y[i] - y[i - 1]) / h1)
    return np.linalg.solve(A, b)              # curvaturas k_i

def evaluar_spline(x, y, k, z):
    i = int(np.clip(np.searchsorted(x, z) - 1, 0, len(x) - 2))
    h = x[i + 1] - x[i]
    return (k[i] / (6*h) * (x[i+1] - z)**3 + k[i+1] / (6*h) * (z - x[i])**3
            + (y[i] / h - k[i] * h / 6) * (x[i+1] - z) + (y[i+1] / h - k[i+1] * h / 6) * (z - x[i]))
```

## Ejemplo ejecutable
```python ejemplo
from scipy.interpolate import CubicSpline
x = np.array([0.0, 1.0, 2.0]); y = np.array([1.0, 3.0, 2.0])
k = spline_natural(x, y)
print("curvaturas:", k)
print("s(1.5) manual =", round(evaluar_spline(x, y, k, 1.5), 4),
      " scipy =", round(float(CubicSpline(x, y, bc_type='natural')(1.5)), 4))
```
```text salida
curvaturas: [ 0.  -4.5  0. ]
s(1.5) manual = 2.7812  scipy = 2.7812
```

## Adaptación
- Cambia `x`, `y`. Spline sujeto: `bc_type=((1, d0), (1, dn))` con las pendientes en los extremos.
- Derivada en z: `s(z, 1)`; segunda: `s(z, 2)`; integral: `s.integrate(a, b)`.

## Alternativas
- Hermite a trozos (si conoces las derivadas).
- Interpolación lineal (más robusta ante saltos).

## Problemas frecuentes
- El `CubicSpline` por defecto **no** es natural (`not-a-knot`): indica `bc_type='natural'` si te lo piden.
- `x` con valores repetidos o desordenados → error.
- Extrapolar con el spline: el último tramo cúbico diverge rápido.
