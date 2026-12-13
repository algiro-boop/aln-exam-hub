---
id: df-adelantadas-atrasadas
title: Diferencias finitas adelantadas y atrasadas (orden 1 y 2)
tema: 3
bloque: Derivación
summary: Fórmulas que solo usan puntos a un lado; imprescindibles en los extremos de la malla. Orden 1 (2 puntos) u orden 2 (3 puntos).
chooseIf: Estás en el primer o último nodo, o el enunciado pide «adelantadas/atrasadas» o deducirlas con Taylor.
aliases: [diferencias adelantadas, diferencias atrasadas, progresivas, regresivas, forward, backward, df de orden 2 en los extremos]
tags: [derivar, derivada, extremos, bordes, diferencias finitas, taylor, orden 1, orden 2]
keywords: [derivada en el extremo, primer nodo, ultimo nodo, deducir con taylor, -3f0 + 4f1 - f2, 3f0 - 4f-1 + f-2, condicion inicial f'(0)]
functions: [np.gradient, np.diff]
needs:
  - "Valores en x, x±h, x±2h (según el lado)"
conditions:
  - "Paso h constante"
solves:
  - "Derivada en los extremos de una tabla"
  - "Deducir la fórmula atrasada/adelantada de orden 2 con Taylor"
  - "Discretizar una condición inicial f'(0) en una EDO"
simpler: []
alternatives: [df-centradas, derivar-tabla]
related: [richardson, truncamiento-redondeo, edo-diferencias-finitas]
goals: [derivar]
exams:
  - "Parcial 1 24-25 · Ej.2b-g (atrasada de orden 2, error de redondeo y Richardson)"
  - "Final enero 24-25 · Ej.2a (adelantadas de orden 2 sobre medianas)"
  - "Simulacro parcial 2 2026 · Ej.1a (orden 2 en los extremos)"
source: T3_6 §2.2–2.3 (adelantadas/atrasadas de primer y segundo orden)
priority: 1
---
## Cuándo utilizarlo
- **Extremos** de una tabla (primer y último nodo).
- El enunciado pide expresamente adelantadas/atrasadas o deducirlas con desarrollos de Taylor.

## Cuándo NO utilizarlo
- En nodos interiores, si hay vecinos a ambos lados: la centrada es más precisa con los mismos puntos.
- Orden 1 cuando se pide precisión: su error es $\mathcal O(h)$.

## Fórmula
Orden 1: $f'(x_0)\approx\dfrac{f_1-f_0}{h}$, $\;f'(x_n)\approx\dfrac{f_n-f_{n-1}}{h}$.
Orden 2:
$$f'(x_0)\approx\frac{-3f_0+4f_1-f_2}{2h},\qquad f'(x_n)\approx\frac{3f_n-4f_{n-1}+f_{n-2}}{2h}$$
Error de la atrasada de orden 2: $+\tfrac{h^2}{3}f'''(\xi)$. Error de redondeo: $\sim\dfrac{\varepsilon\,(3|f_n|+4|f_{n-1}|+|f_{n-2}|)}{2h}$.
Segunda derivada adelantada (orden 1): $\dfrac{f_2-2f_1+f_0}{h^2}$.

## Código mínimo
```python minimo
import numpy as np

f, x0, h = np.sin, np.pi / 4, 1e-3          # <- función, punto y paso
adel2 = (-3 * f(x0) + 4 * f(x0 + h) - f(x0 + 2 * h)) / (2 * h)
atra2 = (3 * f(x0) - 4 * f(x0 - h) + f(x0 - 2 * h)) / (2 * h)
print(adel2, atra2, np.cos(x0))
```

## Implementación manual
```python manual
import numpy as np

def atrasada2(f, x0, h):
    return (3 * f(x0) - 4 * f(x0 - h) + f(x0 - 2 * h)) / (2 * h)

def adelantada2(f, x0, h):
    return (-3 * f(x0) + 4 * f(x0 + h) - f(x0 + 2 * h)) / (2 * h)
```

## Ejemplo ejecutable
```python ejemplo
x0 = np.pi / 4
for h in [1e-1, 1e-2, 1e-3, 1e-5, 1e-7]:
    e1 = abs((np.sin(x0) - np.sin(x0 - h)) / h - np.cos(x0))
    e2 = abs(atrasada2(np.sin, x0, h) - np.cos(x0))
    print(f"h={h:.0e}  error orden1={e1:.2e}  error orden2={e2:.2e}")
```
```text salida
h=1e-01  error orden1=3.41e-02  error orden2=2.53e-03
h=1e-02  error orden1=3.52e-03  error orden2=2.37e-05
h=1e-03  error orden1=3.53e-04  error orden2=2.36e-07
h=1e-05  error orden1=3.54e-06  error orden2=8.24e-12
h=1e-07  error orden1=3.41e-08  error orden2=2.50e-09
```
Orden 1: el error baja ×10 al dividir $h$ entre 10; orden 2: ×100, hasta que el redondeo lo hace subir con $h$ muy pequeño.

## Adaptación
- En una tabla: `x0 = x[0]` usa `y[0], y[1], y[2]`; `x0 = x[-1]` usa `y[-1], y[-2], y[-3]`.
- Deducción con Taylor: escribe $f(x_0-h)$ y $f(x_0-2h)$ hasta $h^3$, combina $4f(x_0-h)-f(x_0-2h)$ para cancelar $f''$.

## Alternativas
- `np.gradient(y, x, edge_order=2)` aplica automáticamente las fórmulas de orden 2 en los extremos.

## Problemas frecuentes
- Signos: en la atrasada el coeficiente 3 va con $f_n$ (positivo).
- Usar una fórmula de orden 1 en el borde y de orden 2 en el interior sin decirlo: el error global queda de orden 1.
- Omitir las 2 últimas abscisas al usar adelantadas de orden 2 sin indicarlo.
