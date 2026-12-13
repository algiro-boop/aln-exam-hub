---
id: metodo-vs-exacta-h-optimo
title: Fórmula numérica frente a la exacta: error, orden y h óptimo
temas: [2, 3]
summary: Barre h en escala logarítmica, calcula el error frente al valor exacto, mide la pendiente en log-log (orden) y localiza el h óptimo donde el redondeo empieza a dominar.
chooseIf: Piden comprobar el orden de una fórmula, el error frente a la solución exacta o el mejor h.
aliases: [error frente a h, comprobar el orden, h optimo experimental, grafica loglog]
tags: [errores, orden, diferencias finitas, h optimo, redondeo, truncamiento]
keywords: [comprueba que la formula es de orden 2, pendiente en escala logaritmica, h optimo, error relativo frente a la exacta]
exams:
  - "Primer parcial 24-25 · Ej.2 (DF atrasadas de orden 2, redondeo y h)"
goals: [error, derivar, comparar-metodos]
pipeline: fórmula + exacta → errores para varios h → pendiente (orden) → mínimo (h óptimo)
---
### Fórmula y valor exacto → ficha:df-adelantadas-atrasadas
```python
import numpy as np
f, x0 = np.sin, 1.0
exacta = np.cos(x0)
atrasada2 = lambda h: (3*f(x0) - 4*f(x0 - h) + f(x0 - 2*h)) / (2*h)   # <- fórmula a estudiar
```

### Errores y orden observado → ficha:error-absoluto-relativo
```python
h = np.logspace(-1, -4, 4)
e = np.abs(atrasada2(h) - exacta) / abs(exacta)
p = np.log(e[1:]/e[:-1]) / np.log(h[1:]/h[:-1])
print("errores relativos:", [f"{v:.1e}" for v in e], " orden ≈", np.round(p, 2))
```

### h óptimo → ficha:truncamiento-redondeo
```python
hh = np.logspace(-12, -1, 45)
ee = np.abs(atrasada2(hh) - exacta)
print(f"h óptimo experimental ≈ {hh[np.argmin(ee)]:.0e}  (teoría ~ ε^(1/3) ≈ {np.finfo(float).eps**(1/3):.0e})")
```
```text salida
errores relativos: ['3.7e-03', '3.4e-05', '3.3e-07', '3.3e-09']  orden ≈ [2.04 2.   2.  ]
h óptimo experimental ≈ 1e-05  (teoría ~ ε^(1/3) ≈ 6e-06)
```
