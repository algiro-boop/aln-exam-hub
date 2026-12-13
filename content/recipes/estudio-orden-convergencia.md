---
id: estudio-orden-convergencia
title: Comparar métodos de raíces y estimar su orden de convergencia
temas: [5]
summary: Ejecuta varios métodos guardando el historial, cuenta iteraciones y estima p con los pasos; interpreta (bisección 1, secante ≈1.6, Newton 2).
chooseIf: Piden comparar métodos de búsqueda de raíces por iteraciones/velocidad o estimar órdenes.
aliases: [comparar metodos de raices, tabla de iteraciones, orden empirico]
tags: [raices, convergencia, orden, comparar, historial]
keywords: [compara el numero de iteraciones, estima el orden de convergencia, historial de aproximaciones, grafica semilogaritmica]
exams:
  - "Final enero 25-26 · Ej.2 (orden de Newton y secante)"
  - "Simulacro parcial 1 2026-27 · Ej.2 (iteraciones regula falsi / bisección / variante)"
goals: [convergencia, comparar-metodos]
pipeline: métodos con historial → nº de iteraciones → p estimado → conclusión
---
### Métodos con historial → ficha:secante
```python
import numpy as np
f, df = (lambda x: x**3 - 2*x - 5), (lambda x: 3*x**2 - 2)
def hist_biseccion(a, b, n=60):
    h = []
    for _ in range(n):
        m = (a + b)/2; h.append(m)
        if f(a)*f(m) < 0: b = m
        else: a = m
        if b - a < 1e-14: break
    return h
def hist_secante(x0, x1, n=60):
    h = [x0, x1]
    for _ in range(n):
        x2 = x1 - f(x1)*(x1 - x0)/(f(x1) - f(x0)); h.append(x2)
        if abs(x2 - x1) < 1e-14: break
        x0, x1 = x1, x2
    return h
def hist_newton(x, n=60):
    h = [x]
    for _ in range(n):
        x = x - f(x)/df(x); h.append(x)
        if abs(h[-1] - h[-2]) < 1e-14: break
    return h
```

### Estimar el orden → ficha:orden-convergencia
```python
def orden(h):
    d = np.abs(np.diff(h)); d = d[d > 1e-13]
    p = np.log(d[2:]/d[1:-1]) / np.log(d[1:-1]/d[:-2])
    return np.median(p[-3:])
for nombre, h in [("bisección", hist_biseccion(2, 3)), ("secante", hist_secante(2, 3)), ("Newton", hist_newton(3))]:
    print(f"{nombre:10s} iteraciones={len(h):3d}  p≈{orden(h):.2f}")
```
```text salida
bisección  iteraciones= 47  p≈1.00
secante    iteraciones=  9  p≈1.79
Newton     iteraciones=  8  p≈2.00
```

## Notas
- Toma las estimaciones de las iteraciones intermedias-finales, antes de que el paso caiga al nivel del redondeo.
