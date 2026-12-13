---
id: newton-raphson
title: Método de Newton-Raphson
tema: 5
bloque: Raíces
summary: x_{n+1} = x_n − f(x_n)/f'(x_n). Convergencia cuadrática cerca de raíces simples, pero puede diverger o ciclar si f' ≈ 0 o el inicio está lejos.
chooseIf: Tienes f' (analítica o fácil) y un valor inicial razonable; buscas rapidez.
aliases: [newton, newton raphson, newton-raphson, metodo de newton, tangente]
tags: [raices, metodo abierto, derivada, cuadratica, iterativo, tangente]
keywords: [f(x_n)/f'(x_n), recta tangente, convergencia cuadratica, derivada cerca de cero, diverge, valor inicial, x0, cifras correctas se duplican]
functions: [scipy.optimize.newton, scipy.optimize.root_scalar]
needs:
  - "f, f' y un valor inicial x0"
conditions:
  - "Raíz simple (f'(raíz) ≠ 0)"
  - "x0 suficientemente cerca"
solves:
  - "Raíz con convergencia cuadrática"
  - "Base de Newton para optimización y de Newton seguro"
simpler: [secante]
alternatives: [secante, newton-seguro, newton-sin-derivada, halley-chebyshev]
related: [newton-optimizacion, newton-raices-multiples, orden-convergencia, criterios-parada]
goals: [raiz]
exams:
  - "Final junio 25-26 · Ej.4 (Newton dado, raíces múltiples)"
  - "Tercer parcial 22-23 · Ej.2 (Newton seguro)"
  - "Final junio 22-23 · Ej.1 (Newton en datos discretos)"
source: T5 Búsqueda de raíces (newton)
priority: 1
---
## Cuándo utilizarlo
- Hay derivada analítica y un valor inicial cercano.

## Cuándo NO utilizarlo
- $f'(x)\approx0$ cerca de la raíz o en el camino: pasos enormes / división por cero → **inestabilidad**.
- Raíces múltiples: converge solo linealmente (ver ficha de raíces múltiples).
- Sin acotación: usa Newton seguro.

## Fórmula
$$x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)},\qquad |e_{n+1}|\approx\frac{|f''(r)|}{2|f'(r)|}|e_n|^2$$

## Código mínimo
```python minimo
from scipy.optimize import newton

f  = lambda x: x**3 - 2*x - 5        # <- función
df = lambda x: 3*x**2 - 2            # <- derivada
print(newton(f, x0=2.0, fprime=df))  # <- valor inicial
```

## Implementación manual
```python manual
def newton(f, df, x0, tol=1e-12, max_iter=100):
    """Devuelve (raiz, historial). Parada por paso relativo."""
    x, hist = x0, [x0]
    for _ in range(max_iter):
        d = df(x)
        if d == 0:
            raise ZeroDivisionError(f"f'(x)=0 en x={x}")
        dx = -f(x) / d
        x += dx; hist.append(x)
        if abs(dx) < tol * max(1.0, abs(x)):
            break
    return x, hist
```

## Ejemplo ejecutable
```python ejemplo
import numpy as np
r, h = newton(lambda x: x**3 - 2*x - 5, lambda x: 3*x**2 - 2, 2.0)
print(f"raíz ≈ {r:.15f}  iteraciones={len(h) - 1}")
print("errores:", [f"{abs(x - r):.1e}" for x in h[:5]])
# inestabilidad: arctan con x0 lejos de 0 diverge
x = 1.5
for k in range(4):
    x = x - np.arctan(x) * (1 + x**2)
    print(f"arctan, iteración {k + 1}: x = {x:.4g}")
```
```text salida
raíz ≈ 2.094551481542327  iteraciones=5
errores: ['9.5e-02', '5.4e-03', '1.7e-05', '1.6e-10', '0.0e+00']
arctan, iteración 1: x = -1.694
arctan, iteración 2: x = 2.321
arctan, iteración 3: x = -5.114
arctan, iteración 4: x = 32.3
```

## Adaptación
- Cambia `f`, `df`, `x0`. Si no tienes $f'$, usa diferencias finitas (Newton sin derivada) o la secante.

## Alternativas
- `scipy.optimize.newton(f, x0, fprime=df)`.

## Problemas frecuentes
- Derivada mal calculada: la convergencia deja de ser cuadrática (síntoma útil para detectarlo).
- No limitar el nº de iteraciones.
- Criterio solo con $|f(x)|$ cuando $f$ es muy plana: para cerca de la raíz pero con $x$ poco preciso.
