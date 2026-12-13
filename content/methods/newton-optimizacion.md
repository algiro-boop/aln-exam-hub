---
id: newton-optimizacion
title: Newton para optimización (raíz de f')
tema: 5
bloque: Optimización
summary: Un óptimo cumple f'(x) = 0: aplica Newton a f', x_{n+1} = x_n − f'(x_n)/f''(x_n). f'' > 0 → mínimo, f'' < 0 → máximo. Con datos, f' y f'' por diferencias finitas.
chooseIf: Piden un máximo/mínimo de una función (o de unos datos) y tienes o puedes aproximar f' y f''.
aliases: [newton optimizacion, newton para optimos, newton_optimize, maximo, minimo, optimo, punto critico]
tags: [optimizacion, maximo, minimo, newton, derivada, segunda derivada, punto critico]
keywords: [f'(x) = 0, x - f'(x)/f''(x), cuando es maxima, cuando es minima, optimo de datos discretos, segunda derivada por diferencias finitas, punto de silla, criterio de la segunda derivada]
functions: [scipy.optimize.minimize_scalar]
needs:
  - "f' y f'' (analíticas o por diferencias finitas) y x0"
conditions:
  - "f'' ≠ 0 cerca del óptimo; x0 cercano"
solves:
  - "Localizar máximos o mínimos"
  - "Clasificar el punto crítico"
  - "Óptimo de datos tabulados"
simpler: [secante-optimizacion]
alternatives: [secante-optimizacion, seccion-aurea, descenso-gradiente]
related: [newton-raphson, df-centradas, derivar-tabla, ajuste-no-lineal]
goals: [extremo-funcion]
exams:
  - "Final enero 25-26 · Ej.2a (newton_optimize)"
  - "Tercer parcial 23-24 · Ej.1 (óptimo de una función dada por datos discretos)"
source: T5 (Newton-Raphson) aplicado a f'; T3 (diferencias finitas)
priority: 1
---
## Cuándo utilizarlo
- «¿Cuándo es máxima/mínima…?», «encuentra el óptimo».
- Con datos: deriva por DF centradas ($f'$ y $f''$) e itera sobre los nodos o sobre un interpolante.

## Cuándo NO utilizarlo
- $f''\approx0$ (óptimo degenerado): convergencia lenta o inestable.
- Lejos del óptimo puede ir a un máximo cuando buscas un mínimo: comprueba el signo de $f''$.

## Fórmula
$$x_{n+1}=x_n-\frac{f'(x_n)}{f''(x_n)},\quad f'(x)\approx\frac{f(x+h)-f(x-h)}{2h},\quad f''(x)\approx\frac{f(x+h)-2f(x)+f(x-h)}{h^2}$$

## Código mínimo
```python minimo
import numpy as np

df  = lambda x: 2*(x - 3) + 2*np.cos(x)     # <- f'
d2f = lambda x: 2 - 2*np.sin(x)             # <- f''
x = 4.0                                     # <- x0
for _ in range(50):
    paso = df(x) / d2f(x); x -= paso
    if abs(paso) < 1e-12: break
print(x, "mínimo" if d2f(x) > 0 else "máximo")
```

## Implementación manual
```python manual
import numpy as np

def newton_optimize(f, df, d2f, x0, tol=1e-10, max_iter=100):
    x, hist = x0, [x0]
    for k in range(max_iter):
        g, h = df(x), d2f(x)
        if abs(g) < tol or h == 0:
            break
        x = x - g / h
        hist.append(x)
    return x, f(x), len(hist) - 1, hist

def newton_optimo_numerico(f, x0, h=1e-4, tol=1e-10, max_iter=100):
    """Igual, pero con f' y f'' por diferencias centradas (solo necesita f)."""
    df  = lambda x: (f(x + h) - f(x - h)) / (2 * h)
    d2f = lambda x: (f(x + h) - 2 * f(x) + f(x - h)) / h**2
    return newton_optimize(f, df, d2f, x0, tol, max_iter)
```

## Ejemplo ejecutable
```python ejemplo
f   = lambda x: (x - 3)**2 + 2*np.sin(x)
df  = lambda x: 2*(x - 3) + 2*np.cos(x)
d2f = lambda x: 2 - 2*np.sin(x)
x, fx, n, _ = newton_optimize(f, df, d2f, 4.0)
print(f"analítico: x* = {x:.10f}  f(x*) = {fx:.10f}  iteraciones = {n}")
x2, _, n2, _ = newton_optimo_numerico(f, 4.0)
print(f"numérico:  x* = {x2:.8f}  iteraciones = {n2}")
# con datos tabulados: spline y Newton sobre su derivada
from scipy.interpolate import CubicSpline
xs = np.linspace(2, 5, 16); cs = CubicSpline(xs, f(xs))
x3, _, _, _ = newton_optimize(cs, cs.derivative(1), cs.derivative(2), 4.0)
print(f"datos (spline): x* ≈ {float(x3):.5f}")
```
```text salida
analítico: x* = 3.7943886127  f(x*) = -0.5837664422  iteraciones = 4
numérico:  x* = 3.79438861  iteraciones = 4
datos (spline): x* ≈ 3.79439
```

## Adaptación
- Cambia `f`, `df`, `d2f`, `x0`. Para datos: construye un interpolante (spline) o usa DF sobre los nodos.
- Clasifica: $f''(x^*)>0$ mínimo, $<0$ máximo.

## Alternativas
- `scipy.optimize.minimize_scalar(f, bracket=(a, b))`.

## Problemas frecuentes
- Confundir Newton para raíces de $f$ con Newton para óptimos (de $f'$).
- $h$ de la segunda derivada demasiado pequeño: el redondeo domina ($\sim\varepsilon/h^2$).
