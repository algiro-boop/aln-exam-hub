---
id: seccion-aurea
title: Búsqueda interna y sección áurea (mínimo sin derivadas)
tema: 5
bloque: Optimización
summary: Análoga a la bisección para mínimos: dos puntos interiores x1 < x2; si f(x1) > f(x2) el mínimo está en [x1, b], si no en [a, x2]. Con la razón áurea se reutiliza un punto y el intervalo se reduce ×0.618 por iteración.
chooseIf: Buscas el mínimo de una función unimodal en [a, b] sin derivadas, o el enunciado describe la búsqueda interna.
aliases: [seccion aurea, golden section, busqueda interna, internal_search_method, minimo sin derivadas, unimodal]
tags: [optimizacion, minimo, sin derivadas, acotado, unimodal, aurea]
keywords: [dos puntos interiores x1 x2, si f(x1) > f(x2) el minimo esta a la derecha, analogia con la biseccion, reducir el intervalo, puntos aleatorios uniform, razon aurea 0.618]
functions: [scipy.optimize.minimize_scalar]
needs:
  - "f y [a, b] que contiene un único mínimo"
conditions:
  - "f unimodal en [a, b]"
solves:
  - "Mínimo acotado sin derivadas"
  - "Programar la búsqueda interna"
simpler: []
alternatives: [newton-optimizacion, secante-optimizacion]
related: [biseccion]
goals: [extremo-funcion]
exams:
  - "Tercer parcial 24-25 · Ej.2 (búsqueda interna con puntos aleatorios)"
source: Método descrito en el enunciado del examen; sección áurea como versión eficiente (extra)
priority: 2
---
## Cuándo utilizarlo
- Mínimo de una función unimodal sin derivadas, con garantía de acotación.

## Cuándo NO utilizarlo
- Varios mínimos en el intervalo (puede quedarse con uno local).

## Fórmula
Si $f(x_1)>f(x_2)$ → $[x_1,b]$; si no → $[a,x_2]$.
Sección áurea: $x_1=b-\varphi^{-1}(b-a)$, $x_2=a+\varphi^{-1}(b-a)$, $\varphi^{-1}=\frac{\sqrt5-1}{2}\approx0.618$.

## Código mínimo
```python minimo
from scipy.optimize import minimize_scalar
import numpy as np

f = lambda x: (x - 3)**2 + 2*np.sin(x)                                      # <- función
print(minimize_scalar(f, bounds=(2, 5), method="bounded").x)                # <- intervalo
```

## Implementación manual
```python manual
import numpy as np

def internal_search_method(f, a, b, tol=1e-8, max_ite=10_000, seed=0):
    """Búsqueda interna con puntos interiores aleatorios."""
    rng = np.random.default_rng(seed)
    for k in range(max_ite):
        if abs(b - a) <= tol:
            break
        x1, x2 = np.sort(rng.uniform(a, b, 2))
        if f(x1) > f(x2): a = x1
        else:             b = x2
    return 0.5 * (a + b), k

def seccion_aurea(f, a, b, tol=1e-8, max_ite=1000):
    r = (np.sqrt(5) - 1) / 2
    x1, x2 = b - r * (b - a), a + r * (b - a)
    f1, f2 = f(x1), f(x2)
    for k in range(max_ite):
        if abs(b - a) <= tol:
            break
        if f1 > f2:
            a, x1, f1 = x1, x2, f2
            x2 = a + r * (b - a); f2 = f(x2)
        else:
            b, x2, f2 = x2, x1, f1
            x1 = b - r * (b - a); f1 = f(x1)
    return 0.5 * (a + b), k
```

## Ejemplo ejecutable
```python ejemplo
f = lambda x: (x - 3)**2 + 2*np.sin(x)
x1, k1 = internal_search_method(f, 2, 5)
x2, k2 = seccion_aurea(f, 2, 5)
print(f"búsqueda interna (aleatoria): {x1:.6f} en {k1} iteraciones")
print(f"sección áurea:                {x2:.6f} en {k2} iteraciones")
```
```text salida aprox
búsqueda interna (aleatoria): 3.794389 en 89 iteraciones
sección áurea:                3.794389 en 41 iteraciones
```

## Adaptación
- Cambia `f`, `[a, b]`, `tol`. Para un máximo, minimiza `-f`.

## Alternativas
- `minimize_scalar(method="golden")` o `"bounded"`.

## Problemas frecuentes
- Invertir la regla de actualización (el mínimo está del lado del menor valor).
- Con puntos aleatorios el nº de iteraciones varía: fija la semilla para que sea reproducible.
