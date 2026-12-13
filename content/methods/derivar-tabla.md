---
id: derivar-tabla
title: Derivar una tabla completa (todos los nodos, bordes incluidos)
tema: 3
bloque: Derivación
summary: Devuelve la derivada en TODOS los nodos con orden 2: centradas en el interior y adelantadas/atrasadas de orden 2 en los extremos.
chooseIf: Piden la derivada «en todos los nodos» o «en cada instante» de una tabla (p. ej. aceleración en cada t).
aliases: [derivar tabla, derivada en todos los nodos, np.gradient, deriv, vector de derivadas, derivar datos]
tags: [derivar, derivada, tabla, datos, todos los nodos, extremos, aceleracion, velocidad, orden 2]
keywords: [aceleracion en cada instante, velocidad en cada instante, modulo tangente en todos los nodos, derivada de datos tabulados, dsigma/depsilon, derivada en cada nodo, tratamiento de los extremos]
functions: [np.gradient]
needs:
  - "Tabla (x_i, y_i), mejor equiespaciada"
conditions:
  - "Al menos 3 puntos"
  - "Datos poco ruidosos"
solves:
  - "Aceleración a partir de velocidad en cada instante"
  - "Módulo tangente dσ/dε en todos los nodos"
  - "Derivada de una tabla para usarla luego en una regresión"
simpler: [df-centradas]
alternatives: [derivar-interpolante, derivar-datos-ruido]
related: [df-centradas, df-adelantadas-atrasadas, regresion-lineal]
goals: [derivar]
exams:
  - "Simulacro parcial 2 2026 · Ej.1a (dσ/dε de orden 2 en todos los nodos)"
  - "Parcial 2 22-23 · Ej.2 (módulo tangente)"
  - "Parcial 3 24-25 · Ej.1b (aceleración en cada instante)"
  - "Final enero 23-24 · Ej.3 (función deriv con extremos)"
source: T3_6 §2 (diferencias finitas) y función derivada() de los apuntes
priority: 1
---
## Cuándo utilizarlo
- Te piden la derivada **en cada nodo** de la tabla, incluidos los extremos.
- Vas a usar esas derivadas después (regresión, búsqueda de óptimos…).

## Cuándo NO utilizarlo
- Necesitas la derivada en un punto que **no es nodo** (p. ej. $t=1.25$): interpola y deriva el interpolante.
- Datos muy ruidosos: ajusta primero.

## Fórmula
Interior: $\dfrac{y_{i+1}-y_{i-1}}{2h}$. Primer nodo: $\dfrac{-3y_0+4y_1-y_2}{2h}$. Último: $\dfrac{3y_n-4y_{n-1}+y_{n-2}}{2h}$. Todo $\mathcal O(h^2)$.

## Código mínimo
```python minimo
import numpy as np

x = np.array([0.0, 0.05, 0.10, 0.15, 0.20, 0.25])      # <- abscisas
y = np.array([0.0, 0.25, 0.53, 0.84, 1.18, 1.56])      # <- ordenadas
dy = np.gradient(y, x, edge_order=2)    # orden 2 en interior y extremos
print(dy)
```

## Implementación manual
```python manual
import numpy as np

def deriv(x, y):
    """Derivada de orden 2 en todos los nodos (paso constante)."""
    h = x[1] - x[0]
    n = len(x)
    d = np.zeros(n)
    d[0] = (-3 * y[0] + 4 * y[1] - y[2]) / (2 * h)
    for i in range(1, n - 1):
        d[i] = (y[i + 1] - y[i - 1]) / (2 * h)
    d[-1] = (3 * y[-1] - 4 * y[-2] + y[-3]) / (2 * h)
    return d
```

## Ejemplo ejecutable
```python ejemplo
x = np.linspace(0, 1, 11)
y = np.exp(x**2)
d = deriv(x, y)
exacta = 2 * x * np.exp(x**2)
print("coincide con np.gradient:", np.allclose(d, np.gradient(y, x, edge_order=2)))
print("error relativo máximo (sin x=0):", f"{np.max(np.abs(d[1:] - exacta[1:]) / exacta[1:]):.3e}")
for n in [11, 21, 41]:
    xx = np.linspace(0, 1, n); dd = deriv(xx, np.exp(xx**2))
    print(f"{n} nodos: error máx = {np.max(np.abs(dd - 2*xx*np.exp(xx**2))):.3e}")
```
```text salida
coincide con np.gradient: True
error relativo máximo (sin x=0): 2.540e-02
11 nodos: error máx = 1.381e-01
21 nodos: error máx = 3.942e-02
41 nodos: error máx = 1.056e-02
```
Al duplicar el nº de intervalos el error se divide por ≈4: orden 2.

## Adaptación
- Cambia `x`, `y`. Si el paso no es constante, `np.gradient(y, x, edge_order=2)` lo tiene en cuenta.
- En $x=0$ con derivada exacta 0, usa error absoluto (el relativo no está definido).

## Alternativas
- `np.gradient(y, x, edge_order=2)`.
- Interpolar con spline y derivar: `CubicSpline(x, y).derivative()(x)`.

## Problemas frecuentes
- Devolver una lista más corta que `x` (olvidar los extremos) cuando piden todos los nodos.
- `np.gradient(y, x)` sin `edge_order=2` usa orden 1 en los bordes.
- Error relativo dividido por 0 donde la derivada exacta es 0.
