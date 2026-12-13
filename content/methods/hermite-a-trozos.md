---
id: hermite-a-trozos
title: Hermite cúbico a trozos (trayectorias suaves)
tema: 3
bloque: Interpolación
summary: En cada tramo una cúbica con valor y derivada en ambos extremos (base h00, h10, h01, h11); curva C¹, local y sin Runge.
chooseIf: Tienes posiciones y velocidades en varios instantes y quieres una curva suave sin oscilaciones.
aliases: [hermite a trozos, hermite cubico, spline de hermite, cubic hermite spline, base de hermite, hermite_pw]
tags: [interpolar, a trozos, derivadas conocidas, trayectoria, posicion y velocidad, C1, local]
keywords: [h00 h10 h01 h11, find_interval, trayectoria suave, pendientes en los nodos, curva que pasa por los puntos con velocidad dada, robotica animacion]
functions: [scipy.interpolate.CubicHermiteSpline, np.searchsorted]
needs:
  - "Nodos t_i crecientes, valores p_i y pendientes v_i"
conditions:
  - "t dentro del rango [t_0, t_n]"
solves:
  - "Evaluar la spline de Hermite en un punto"
  - "Comparar con el polinomio global (Runge)"
simpler: [interpolacion-lineal]
alternatives: [spline-cubico, hermite]
related: [runge-chebyshev]
goals: [interpolar]
exams:
  - "Final junio 25-26 · Ej.2 (hermite_pw + find_interval; comparación con polinomio global)"
source: T3_3 (Hermite) + T3_4 (Interpolación a trozos)
priority: 1
---
## Cuándo utilizarlo
- Conoces $p_i$ y $v_i$ en varios nodos y necesitas una curva suave, local y sin oscilaciones.

## Cuándo NO utilizarlo
- No conoces las derivadas: usa spline cúbico (las deduce imponiendo $C^2$).

## Fórmula
Con $h=t_{i+1}-t_i$, $s=(t-t_i)/h$:
$$p(t)=h_{00}(s)p_i+h_{10}(s)\,h\,v_i+h_{01}(s)p_{i+1}+h_{11}(s)\,h\,v_{i+1}$$
$h_{00}=2s^3-3s^2+1,\;h_{10}=s^3-2s^2+s,\;h_{01}=-2s^3+3s^2,\;h_{11}=s^3-s^2$.

## Código mínimo
```python minimo
import numpy as np
from scipy.interpolate import CubicHermiteSpline

tn = [0, 1, 3]; p = [0, 1, 0]; v = [1, 0, -1]     # <- nodos, valores, pendientes
H = CubicHermiteSpline(tn, p, v)
print(H([0, 0.5, 1, 2, 3]))
```

## Implementación manual
```python manual
def find_interval(tn, t0):
    """Índice i tal que tn[i] <= t0 <= tn[i+1]."""
    for i in range(len(tn) - 1):
        if tn[i] <= t0 <= tn[i + 1]:
            return i
    raise ValueError("t0 fuera de rango")

def hermite_pw(tn, p, v, t0):
    i = find_interval(tn, t0)
    h = tn[i + 1] - tn[i]
    s = (t0 - tn[i]) / h
    h00 = 2*s**3 - 3*s**2 + 1
    h10 = s**3 - 2*s**2 + s
    h01 = -2*s**3 + 3*s**2
    h11 = s**3 - s**2
    return h00*p[i] + h10*h*v[i] + h01*p[i + 1] + h11*h*v[i + 1]
```

## Ejemplo ejecutable
```python ejemplo
import numpy as np
tn = [0, 1, 3]; p = [0, 1, 0]; v = [1, 0, -1]
print("en los nodos:", [hermite_pw(tn, p, v, t) for t in tn])
print("t=0.5:", hermite_pw(tn, p, v, 0.5), " t=2:", hermite_pw(tn, p, v, 2))

xn = np.linspace(0, 2*np.pi, 6); xx = np.linspace(0, 2*np.pi, 400)
yh = np.array([hermite_pw(xn, np.sin(xn), np.cos(xn), t) for t in xx])
yg = np.polyval(np.polyfit(xn, np.sin(xn), 5), xx)
print(f"error máx Hermite a trozos={np.max(abs(yh-np.sin(xx))):.3f}  polinomio global={np.max(abs(yg-np.sin(xx))):.3f}")
```
```text salida
en los nodos: [0.0, 1.0, 0.0]
t=0.5: 0.625  t=2: 0.75
error máx Hermite a trozos=0.006  polinomio global=0.027
```

## Adaptación
- Cambia `tn`, `p`, `v`. Para evaluar en una malla usa un bucle o la versión de SciPy.

## Alternativas
- `scipy.interpolate.CubicHermiteSpline`.
- Spline cúbico ($C^2$, sin necesitar $v_i$).

## Problemas frecuentes
- Olvidar multiplicar las pendientes por $h$ (la base está en la variable $s$).
- `find_interval` con `t0` igual al último nodo: debe devolver el último tramo.
