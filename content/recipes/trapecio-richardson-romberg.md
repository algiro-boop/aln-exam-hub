---
id: trapecio-richardson-romberg
title: Trapecio → extrapolación de Richardson → Romberg
temas: [3]
summary: Calcula el trapecio con h y h/2, combina (4T(h/2) − T(h))/3 para eliminar el término h² y repite en tabla (Romberg) hasta la precisión deseada.
chooseIf: Piden mejorar el trapecio sin muchas más evaluaciones, aplicar Richardson o construir la tabla de Romberg.
aliases: [richardson trapecio, tabla de romberg, extrapolacion de la integral]
tags: [integrar, richardson, romberg, extrapolacion, orden]
keywords: [extrapolacion de richardson aplicada al trapecio, 4 T(h/2) - T(h) / 3, tabla de romberg, eliminar el termino h^2, error frente a numero de evaluaciones]
exams:
  - "Simulacro parcial 2 2026-27 · Ej.2 (Richardson aplicado al trapecio)"
goals: [integrar, error, comparar-metodos]
pipeline: T(h), T(h/2), … → Richardson nivel 1 (= Simpson) → niveles siguientes (Romberg)
---
### Trapecio compuesto → ficha:trapecio
```python
import numpy as np
f, a, b = (lambda x: np.exp(-x**2)), 0.0, 1.0                 # <- integrando
exacta = 0.746824132812427
def T(n):
    x = np.linspace(a, b, n + 1)
    return np.trapezoid(f(x), x)
print([f"{abs(T(n) - exacta):.1e}" for n in (2, 4, 8, 16)])
```

### Un paso de Richardson → ficha:richardson
```python
R1 = (4*T(8) - T(4)) / 3
print(f"Richardson con n=4,8: error {abs(R1 - exacta):.1e}")
```

### Tabla de Romberg → ficha:romberg
```python
k = 5
R = np.zeros((k, k))
for i in range(k):
    R[i, 0] = T(2**i)
    for j in range(1, i + 1):
        R[i, j] = R[i, j-1] + (R[i, j-1] - R[i-1, j-1]) / (4**j - 1)
print(f"Romberg R[4,4] = {R[4, 4]:.15f}  error {abs(R[4, 4] - exacta):.1e}")
```
```text salida
['1.5e-02', '3.8e-03', '9.6e-04', '2.4e-04']
Richardson con n=4,8: error 2.0e-06
Romberg R[4,4] = 0.746824133095094  error 2.8e-10
```
