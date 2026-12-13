---
id: condicionamiento-funcion
title: Condicionamiento de una función (número de condición)
tema: 2
bloque: Estabilidad
summary: κ(x) = |x f'(x)/f(x)| mide cuánto se amplifica un error relativo en x. κ grande ⇒ problema mal condicionado (intrínseco al problema, no al algoritmo).
chooseIf: Piden decidir si un problema está bien o mal condicionado, o para qué valores de x lo está.
aliases: [condicionamiento, numero de condicion, kappa, mal condicionado, bien condicionado, sensibilidad]
tags: [estabilidad, condicionamiento, sensibilidad, error relativo, amplificacion]
keywords: [kappa = |x f'(x) / f(x)|, mal condicionado cerca de, amplificacion del error relativo, sensibilidad a los datos, problema frente a algoritmo]
functions: []
needs:
  - "f y f' (o derivada numérica)"
conditions:
  - "f(x) ≠ 0"
solves:
  - "Número de condición en un punto"
  - "Zonas de mal condicionamiento"
simpler: []
alternatives: []
related: [condicionamiento-matriz, estabilidad-algoritmos, cancelacion-catastrofica, propagacion-errores]
goals: [condicionamiento]
exams:
  - "Teoría T2 (Parte 1) y Primer parcial 25-26 · Ej.2 (condicionamiento en interpolación)"
source: T2_3 Estabilidad y condicionamiento
priority: 2
---
## Cuándo utilizarlo
- «¿Está bien condicionado el problema de evaluar $f$ en $x$?»

## Cuándo NO utilizarlo
- Para juzgar un algoritmo (eso es estabilidad).

## Fórmula
$$\kappa(x)=\left|\frac{x\,f'(x)}{f(x)}\right|,\qquad \frac{|\Delta f|}{|f|}\approx\kappa\frac{|\Delta x|}{|x|}$$
Se pierden ≈ $\log_{10}\kappa$ cifras.

## Código mínimo
```python minimo
import numpy as np

f, df = (lambda x: np.log(x)), (lambda x: 1 / x)        # <- f y f'
x = 1.0001                                               # <- punto
print(abs(x * df(x) / f(x)))
```

## Implementación manual
```python manual
import numpy as np

def kappa(f, x, df=None, h=1e-6):
    d = df(x) if df else (f(x + h) - f(x - h)) / (2 * h)
    return abs(x * d / f(x))
```

## Ejemplo ejecutable
```python ejemplo
for x in [2.0, 1.01, 1.0001]:
    print(f"log en x={x}: κ = {kappa(np.log, x, lambda t: 1/t):.3g}")
print(f"tan cerca de π/2 (x=1.5707): κ = {kappa(np.tan, 1.5707, lambda t: 1/np.cos(t)**2):.3g}")
```
```text salida
log en x=2.0: κ = 1.44
log en x=1.01: κ = 100
log en x=1.0001: κ = 1e+04
tan cerca de π/2 (x=1.5707): κ = 1.63e+04
```

## Adaptación
- Calcula κ en varios puntos para localizar las zonas problemáticas.

## Alternativas
- Varias variables: $\kappa\approx\frac{\|\nabla f\|\|x\|}{|f|}$.

## Problemas frecuentes
- Confundir mal condicionamiento (del problema) con inestabilidad (del algoritmo).
