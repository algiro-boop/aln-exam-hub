---
id: integral-acumulada
title: Integral acumulada de datos (posición desde velocidad)
tema: 3
bloque: Integración
summary: Calcula ∫ desde x_0 hasta cada x_i (trapecio acumulado) para obtener, por ejemplo, la posición en cada instante a partir de la velocidad.
chooseIf: Piden la magnitud integrada EN CADA nodo (x(t_i), espacio recorrido hasta cada instante), no solo el total.
aliases: [integral acumulada, trapecio acumulado, cumulative trapezoid, cumtrapz, primitiva numerica]
tags: [integrar, posicion, velocidad, distancia, desplazamiento, datos, acumulado, cinematica]
keywords: [posicion a partir de velocidad, distancia recorrida hasta cada instante, velocidad a partir de aceleracion, espacio recorrido, x(t) en cada instante, x(0)=0, integral hasta x_i, area acumulada]
functions: [scipy.integrate.cumulative_trapezoid, np.cumsum]
needs:
  - "Tabla (t_i, v_i) ordenada por t"
  - "Valor inicial x(t_0) (si no lo dan, suele ser 0)"
conditions:
  - "Nodos ordenados (pueden no ser equiespaciados)"
solves:
  - "Posición x(t_i) a partir de velocidad"
  - "Velocidad a partir de aceleración"
  - "Área acumulada area_y[i] = ∫_0^{x_{i+1}}"
simpler: [trapecio]
alternatives: [trapecio, integrar-datos-ruido]
related: [derivar-tabla]
goals: [integrar]
exams:
  - "Parcial 3 24-25 · Ej.1a (posición en cada instante, x(0)=0)"
  - "Parcial 2 22-23 · Ej.1b (áreas parciales acumuladas)"
source: T3_7 §1.2 (trapecio compuesto) aplicado de forma acumulada
priority: 1
---
## Cuándo utilizarlo
- «Calcula la **posición** en cada instante a partir de la **velocidad**», «distancia recorrida hasta t», «x(t) con x(0)=0».
- Necesitas una función integral discreta para usarla después (p. ej. en una regresión).

## Cuándo NO utilizarlo
- Solo piden el área total: basta el trapecio.
- Datos con mucho ruido y te piden un modelo: ajusta y luego integra analíticamente.

## Fórmula
$$X_0=x(t_0),\qquad X_{i+1}=X_i+\frac{(t_{i+1}-t_i)\,(v_i+v_{i+1})}{2}$$

## Código mínimo
```python minimo
import numpy as np
from scipy.integrate import cumulative_trapezoid

t = np.array([0.0, 0.25, 0.5, 0.75, 1.0])     # <- tiempos
v = np.array([0.0, 0.70, 0.84, 0.92, 0.99])   # <- velocidades
x = cumulative_trapezoid(v, t, initial=0)      # <- initial = x(t0)
print(x)
```

## Implementación manual
```python manual
import numpy as np

def integral_acumulada(t, v, x0=0.0):
    """Posición en cada nodo integrando la velocidad con trapecios."""
    x = [x0]
    for i in range(len(t) - 1):
        x.append(x[-1] + (t[i + 1] - t[i]) * (v[i] + v[i + 1]) / 2)
    return np.array(x)
```

## Ejemplo ejecutable
```python ejemplo
t = np.linspace(0, 2, 9)
v = 3 * t**2                      # x(t) = t^3 exacta
x = integral_acumulada(t, v)
for ti, xi in zip(t[::2], x[::2]):
    print(f"t={ti:.2f}  x≈{xi:.4f}  exacto={ti**3:.4f}")
```
```text salida
t=0.00  x≈0.0000  exacto=0.0000
t=0.50  x≈0.1406  exacto=0.1250
t=1.00  x≈1.0312  exacto=1.0000
t=1.50  x≈3.4219  exacto=3.3750
t=2.00  x≈8.0625  exacto=8.0000
```

## Adaptación
- Cambia `t`, `v` y `x0`. Para velocidad desde aceleración, pasa `a` en lugar de `v` y `v0`.
- Si después necesitas `x` en un instante que no es nodo, interpola la tabla resultante.

## Alternativas
- `scipy.integrate.cumulative_trapezoid(v, t, initial=0)`.
- `np.concatenate([[0], np.cumsum(np.diff(t) * (v[1:] + v[:-1]) / 2)])`.

## Problemas frecuentes
- Olvidar `initial=0`: el resultado tiene un elemento menos que `t`.
- Sumar áreas sin el valor inicial cuando $x(t_0)\neq 0$.
- Integrar cruzando un salto (señal discontinua): integra cada tramo por separado.
