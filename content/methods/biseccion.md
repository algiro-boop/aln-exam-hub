---
id: biseccion
title: Método de la bisección
tema: 5
bloque: Raíces
summary: Divide por la mitad un intervalo con cambio de signo; convergencia lineal (razón 1/2) pero garantizada. Nº de iteraciones conocido de antemano.
chooseIf: Tienes un intervalo [a, b] con f(a)·f(b) < 0 y quieres robustez o un nº de iteraciones/evaluaciones fijo.
aliases: [biseccion, biseccion, metodo de la biseccion, find_root, dicotomia, bisection]
tags: [raices, metodo cerrado, cambio de signo, robusto, convergencia lineal, intervalo]
keywords: [f(a) f(b) < 0, punto medio, numero de iteraciones necesarias, log2((b-a)/tol), presupuesto de evaluaciones, budget, convergencia garantizada, teorema de bolzano]
functions: [scipy.optimize.bisect]
needs:
  - "f continua y [a, b] con f(a)·f(b) < 0"
conditions:
  - "Cambio de signo en los extremos"
solves:
  - "Raíz con precisión garantizada"
  - "Nº de iteraciones para una tolerancia"
  - "Raíz con un presupuesto fijo de evaluaciones"
simpler: []
alternatives: [regula-falsi, ridder, newton-seguro, scipy-raices]
related: [busqueda-incremental, criterios-parada, orden-convergencia]
goals: [raiz, cruce-umbral]
exams:
  - "Simulacro parcial 1 2026-27 · Ej.2 (comparar iteraciones con bisección)"
  - "Tercer parcial 22-23 · Ej.2 (bisección como respaldo de Newton)"
source: T5 Búsqueda de raíces y Biblioteca de raíces (biseccion, find_root)
priority: 1
---
## Cuándo utilizarlo
- Intervalo con cambio de signo y necesidad de **robustez**.
- Respaldo dentro de métodos híbridos (Newton seguro).
- «¿Cuántas iteraciones hacen falta para una tolerancia $\varepsilon$?»

## Cuándo NO utilizarlo
- Sin cambio de signo (raíz doble) → no aplica.
- Cuando importa la velocidad y $f'$ es fácil: Newton/secante (o híbridos).

## Fórmula
$m=\frac{a+b}{2}$; si $f(a)f(m)<0$ → $[a,m]$, si no → $[m,b]$.
Tras $n$ pasos el intervalo mide $\frac{b-a}{2^n}$ ⇒ $n\ge\log_2\frac{b-a}{\varepsilon}$.

## Código mínimo
```python minimo
from scipy.optimize import bisect

f = lambda x: x**3 - x - 2          # <- función
print(bisect(f, 1, 2, xtol=1e-10))  # <- intervalo con cambio de signo
```

## Implementación manual
```python manual
import math

def biseccion(f, a, b, tol=1e-6, max_iter=1000):
    fa, fb = f(a), f(b)
    if fa == 0: return a
    if fb == 0: return b
    if fa * fb > 0:
        raise ValueError("f(a) y f(b) deben tener signos opuestos")
    for _ in range(max_iter):
        m = a + (b - a) / 2
        fm = f(m)
        if fm == 0 or (b - a) / 2 <= tol:
            return m
        if fa * fm < 0:
            b, fb = m, fm
        else:
            a, fa = m, fm
    return a + (b - a) / 2

def find_root(f, a, b, budget):
    """Bisección que gasta exactamente `budget` evaluaciones de f."""
    fa = f(a)
    for _ in range(budget - 1):
        m = 0.5 * (a + b); fm = f(m)
        if (fm < 0) == (fa < 0):
            a, fa = m, fm
        else:
            b = m
    return 0.5 * (a + b)
```

## Ejemplo ejecutable
```python ejemplo
f = lambda x: x**3 - x - 2
r = biseccion(f, 1, 2, tol=1e-8)
print(f"raíz ≈ {r:.8f}")
print("iteraciones necesarias para tol=1e-8:", math.ceil(math.log2((2 - 1) / 1e-8)))
print(f"con 20 evaluaciones: {find_root(f, 1, 2, 20):.6f}")
```
```text salida
raíz ≈ 1.52137970
iteraciones necesarias para tol=1e-8: 27
con 20 evaluaciones: 1.521380
```

## Adaptación
- Cambia `f`, `a`, `b`, `tol`. Si el enunciado da otro criterio de parada (paso relativo, $|f|$), cámbialo en el `if`.

## Alternativas
- `scipy.optimize.bisect`, `brentq` (mucho más rápido, igual de robusto).

## Problemas frecuentes
- Usar `fa * fm < 0` con números enormes/minúsculos (desbordamiento): compara signos con `np.sign`.
- Calcular `m = (a+b)/2` puede salirse ligeramente en coma flotante; `a + (b-a)/2` es más seguro.
- Olvidar actualizar `fa` cuando se mueve `a`.
