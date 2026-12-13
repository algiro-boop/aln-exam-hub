---
id: busqueda-incremental
title: Búsqueda incremental (acotar raíces por cambio de signo)
tema: 5
bloque: Raíces
summary: Recorre [a, b] con paso dx y devuelve los subintervalos donde f cambia de signo; sirve para localizar TODAS las raíces y dar intervalos iniciales a bisección, regula falsi, Ridder o Brent.
chooseIf: Piden todas las raíces de un intervalo, o no tienes un intervalo inicial con cambio de signo.
aliases: [busqueda incremental, incremental_root_search, barrido, cambio de signo, acotar raices, rootsearch]
tags: [raices, acotar, cambio de signo, todas las raices, intervalo inicial, barrido]
keywords: [encontrar todas las raices en un intervalo, cuantas raices hay, localizar raices, intervalo con cambio de signo, paso dx, raices dobles que no cambian de signo]
functions: [np.sign, np.where, scipy.optimize.brentq]
needs:
  - "f evaluable en [a, b] y un paso dx menor que la separación entre raíces"
conditions:
  - "Raíces simples (cambian de signo)"
solves:
  - "Localizar todas las raíces"
  - "Dar intervalos iniciales a métodos cerrados"
simpler: []
alternatives: [biseccion, scipy-raices]
related: [raiz-de-datos, newton-raphson, newton-raices-multiples]
goals: [raiz, todas-las-soluciones, cruce-umbral]
exams:
  - "Uso auxiliar en T5: obtener intervalos iniciales para los métodos cerrados (T5 Búsqueda de raíces)"
source: T5 Búsqueda de raíces (incremental_root_search)
priority: 2
---
## Cuándo utilizarlo
- «Encuentra **todas** las raíces de $f$ en $[a,b]$».
- Antes de bisección/regula falsi/Ridder si no te dan un intervalo con cambio de signo.

## Cuándo NO utilizarlo
- Raíces de multiplicidad par (tangentes al eje): no hay cambio de signo y se pierden.
- Como método de precisión: solo acota; refina después.

## Fórmula
Para $x_k=a+k\,dx$: si $f(x_k)\,f(x_{k+1})<0$, hay (al menos) una raíz en $[x_k,x_{k+1}]$.

## Código mínimo
```python minimo
import numpy as np
from scipy.optimize import brentq

f = lambda x: x**3 - 10*x**2 + 5          # <- función
a, b, dx = -2.0, 12.0, 0.2                # <- intervalo y paso
xs = np.arange(a, b + dx, dx)
s = np.sign(f(xs))
idx = np.where(s[:-1] * s[1:] < 0)[0]
print([brentq(f, xs[i], xs[i + 1]) for i in idx])
```

## Implementación manual
```python manual
import numpy as np

def incremental_root_search(f, a, b, dx):
    """Primer subintervalo [x1, x2] con cambio de signo (o None, None)."""
    x1, f1 = a, f(a)
    while x1 < b:
        x2 = min(x1 + dx, b)
        f2 = f(x2)
        if f1 == 0:
            return x1, x1
        if f1 * f2 < 0 or f2 == 0:
            return x1, x2
        x1, f1 = x2, f2
    return None, None

def todos_los_intervalos(f, a, b, dx):
    out = []
    while True:
        x1, x2 = incremental_root_search(f, a, b, dx)
        if x1 is None:
            return out
        out.append((x1, x2))
        a = x2 + 1e-12 if x2 > x1 else x1 + dx
```

## Ejemplo ejecutable
```python ejemplo
from scipy.optimize import brentq
f = lambda x: x**3 - 10*x**2 + 5
for x1, x2 in todos_los_intervalos(f, -2.0, 12.0, 0.2):
    print(f"[{x1:.1f}, {x2:.1f}] → raíz {brentq(f, x1, x2):.6f}")
```
```text salida
[-0.8, -0.6] → raíz -0.684095
[0.6, 0.8] → raíz 0.734604
[9.8, 10.0] → raíz 9.949491
```

## Adaptación
- Elige `dx` menor que la separación mínima esperada entre raíces (dibuja $f$ primero).
- Refina cada intervalo con el método que pida el enunciado.

## Alternativas
- Vectorizado con `np.sign` + `np.where` (código mínimo).

## Problemas frecuentes
- `dx` grande: dos raíces en el mismo subintervalo se cancelan y no se detectan.
- Discontinuidades (p. ej. $\tan x$) producen cambios de signo que no son raíces: comprueba $|f|$ en el resultado.
