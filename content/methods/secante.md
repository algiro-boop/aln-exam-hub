---
id: secante
title: Método de la secante
tema: 5
bloque: Raíces
summary: Newton con la derivada aproximada por la pendiente entre las dos últimas iteraciones; orden ≈1.618 sin necesidad de f'. No garantiza convergencia.
chooseIf: No tienes f' (o es cara) y dispones de dos valores iniciales cerca de la raíz.
aliases: [secante, metodo de la secante, secant_method, secant]
tags: [raices, metodo abierto, sin derivada, superlineal, iterativo]
keywords: [dos valores iniciales, sin derivada, orden 1.618, numero aureo, pendiente entre dos puntos, x0 x1]
functions: [scipy.optimize.root_scalar, scipy.optimize.newton]
needs:
  - "f y dos aproximaciones iniciales x0, x1"
conditions:
  - "Iniciales cerca de la raíz; f(x_n) ≠ f(x_{n-1})"
solves:
  - "Raíz sin derivada"
  - "Raíz de f' para optimizar"
simpler: []
alternatives: [newton-raphson, regula-falsi, newton-sin-derivada]
related: [secante-optimizacion, orden-convergencia, busqueda-parabolica]
goals: [raiz]
exams:
  - "Final enero 25-26 · Ej.2 (secante sobre f' para optimizar)"
  - "Final enero 22-23/23-24 · Ej.2 (variante de la secante con un solo punto)"
source: T5 Búsqueda de raíces (secant_method)
priority: 1
---
## Cuándo utilizarlo
- No hay derivada analítica; quieres convergencia superlineal.

## Cuándo NO utilizarlo
- Necesitas garantía de convergencia (usa un método cerrado o híbrido).

## Fórmula
$$x_{n+1}=x_n-f(x_n)\frac{x_n-x_{n-1}}{f(x_n)-f(x_{n-1})},\qquad p=\tfrac{1+\sqrt5}{2}\approx1.618$$

## Código mínimo
```python minimo
from scipy.optimize import root_scalar
import numpy as np

f = lambda x: np.cos(x) - x                                         # <- función
print(root_scalar(f, x0=0.0, x1=1.0, method="secant").root)         # <- dos iniciales
```

## Implementación manual
```python manual
def secant_method(f, x0, x1, tol=1e-10, max_iter=100):
    f0, f1 = f(x0), f(x1)
    hist = [x0, x1]
    for _ in range(max_iter):
        if f1 == f0:
            return None, hist
        x2 = x1 - f1 * (x1 - x0) / (f1 - f0)
        hist.append(x2)
        if abs(x2 - x1) < tol * max(1.0, abs(x2)):
            return x2, hist
        x0, f0, x1, f1 = x1, f1, x2, f(x2)
    return x1, hist
```

## Ejemplo ejecutable
```python ejemplo
import numpy as np
r, hist = secant_method(lambda x: np.cos(x) - x, 0.0, 1.0)
print(f"raíz ≈ {r:.12f}  en {len(hist) - 2} iteraciones")
e = np.abs(np.array(hist) - r)[:-1]
p = np.log(e[2:-1] / e[1:-2]) / np.log(e[1:-2] / e[:-3])
print("orden estimado:", np.round(p, 2))
```
```text salida
raíz ≈ 0.739085133215  en 6 iteraciones
orden estimado: [1.51 1.88 1.48 1.68]
```

## Adaptación
- Cambia `f`, `x0`, `x1` y el criterio de parada que pida el enunciado.

## Alternativas
- `scipy.optimize.newton(f, x0)` sin `fprime` usa la secante.

## Problemas frecuentes
- División por cero si $f(x_n)=f(x_{n-1})$.
- Puede salir del dominio de $f$ (log de negativos): no está acotada.
