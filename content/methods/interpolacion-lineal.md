---
id: interpolacion-lineal
title: Interpolación lineal a trozos (y vecino más cercano)
tema: 3
bloque: Interpolación
summary: Une puntos consecutivos con rectas: estima y(x₀) entre dos nodos. Simple, robusta y sin oscilaciones; continua pero con picos en la derivada.
chooseIf: Necesitas un valor intermedio rápido y fiable, hay muchos datos o pueden tener saltos; no necesitas derivadas suaves.
aliases: [interpolacion lineal, lineal a trozos, np.interp, lin_interp, vecino mas cercano, nearest neighbor, interpolacion escalonada]
tags: [interpolar, valor intermedio, datos, tabla, rectas, robusta, nodos fantasma]
keywords: [estimar el valor entre dos datos, valor en un punto que no esta en la tabla, interpolar linealmente, nodo fantasma, ghost node, prediccion dentro del rango]
functions: [np.interp, np.searchsorted, scipy.interpolate.interp1d]
needs:
  - "Tabla (x_i, y_i) con x ordenado"
conditions:
  - "x₀ dentro del rango de datos (extrapolar es peligroso)"
solves:
  - "Valor estimado en un punto intermedio"
  - "Valor en un nodo fantasma (extrapolación lineal controlada)"
  - "Interpolante robusto para datos con discontinuidades"
simpler: []
alternatives: [spline-cubico, lagrange, newton-diferencias-divididas]
related: [interpolacion-inversa]
goals: [interpolar]
exams:
  - "Parcial 1 22-23 · Ej.2c (valor en nodos fantasma por interpolación lineal)"
  - "Parcial 3 23-24 · Ej.1b (interpolación escalonada definida en el enunciado)"
  - "Parcial 3 25-26 · Ej.1d (predecir y(x*) dentro de un tramo)"
source: T3_4 (Interpolación lineal a trozos); T3 Ejercicios 18-20
priority: 2
---
## Cuándo utilizarlo
- Estimar $y$ en un punto intermedio con pocas complicaciones.
- Muchos datos, o datos con **saltos**: no oscila ni «inventa» extremos.
- Calcular valores en **nodos fantasma** extrapolando con la recta de los dos nodos más próximos.

## Cuándo NO utilizarlo
- Necesitas derivadas continuas (la derivada salta en cada nodo): spline.
- Pocos datos de una función muy curvada y quieres precisión: polinomio local o spline.

## Fórmula
Para $x_i\le x\le x_{i+1}$:
$$y(x)\approx y_i+\frac{y_{i+1}-y_i}{x_{i+1}-x_i}\,(x-x_i)$$
Error: $\le \tfrac{h^2}{8}\max|f''|$.

## Código mínimo
```python minimo
import numpy as np

x = np.array([0.0, 1.0, 2.0, 3.0])       # <- nodos ordenados
y = np.array([1.0, 3.0, 2.0, 5.0])       # <- valores
print(np.interp(1.5, x, y))              # <- punto(s) a estimar; ¡no extrapola!
```

## Implementación manual
```python manual
import numpy as np

def lin_interp(x, y, x_new):
    """Interpolación lineal a trozos (x y x_new ordenados)."""
    out = []
    for xv in x_new:
        i = np.searchsorted(x, xv) - 1          # intervalo [x_i, x_{i+1}]
        i = min(max(i, 0), len(x) - 2)
        out.append(y[i] + (y[i + 1] - y[i]) / (x[i + 1] - x[i]) * (xv - x[i]))
    return out

def valor_recta(x0, x1, y0, y1, xq):
    """Valor de la recta por (x0,y0),(x1,y1) en xq (sirve para nodos fantasma)."""
    return y0 + (y1 - y0) / (x1 - x0) * (xq - x0)

def nearest_neighbor(x, y, x_new):
    """Vecino más cercano: toma el y del nodo más próximo."""
    x = np.asarray(x)
    return [y[int(np.argmin(np.abs(x - xv)))] for xv in x_new]
```

## Ejemplo ejecutable
```python ejemplo
x = [0.0, 1.0, 2.0, 3.0]; y = [1.0, 3.0, 2.0, 5.0]
print(lin_interp(x, y, [0.5, 1.5, 2.75]))
print(nearest_neighbor(x, y, [0.4, 1.6, 2.75]))
print("nodo fantasma en x=-0.1:", valor_recta(0.0, 1.0, 1.0, 3.0, -0.1))
```
```text salida
[2.0, 2.5, 4.25]
[1.0, 2.0, 5.0]
nodo fantasma en x=-0.1: 0.8
```

## Adaptación
- Cambia `x`, `y` y los puntos a evaluar. `np.interp` exige `x` creciente.
- Fuera del rango `np.interp` devuelve el valor del extremo (no extrapola): si necesitas extrapolar, usa `valor_recta`.

## Alternativas
- `scipy.interpolate.interp1d(x, y, kind='linear', fill_value='extrapolate')`.
- Spline cúbico para curvas suaves.

## Problemas frecuentes
- `x` desordenado en `np.interp`: resultados sin sentido sin error.
- Extrapolar lejos del rango: la recta deja de representar los datos.
