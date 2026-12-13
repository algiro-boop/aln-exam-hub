---
id: ajuste-exponencial-concentrado
title: Ajuste exponencial A·e^(−λt) con parámetro concentrado y secante
temas: [3, 5]
summary: Para λ fijo, A óptimo tiene fórmula cerrada; sustituyéndolo, S*(λ) depende de una sola variable y se minimiza con la secante sobre su derivada numérica.
chooseIf: Ajustar un modelo con un parámetro lineal y otro no lineal, y piden reducirlo a un problema de una variable.
aliases: [parametro concentrado, ajuste exponencial no lineal, a optimo para lambda fijo, s estrella]
tags: [ajustar, no lineal, exponencial, secante, optimizacion]
keywords: [A*(lambda), S*(lambda), minimizar en una variable, secante sobre la derivada de la perdida, decaimiento exponencial]
exams:
  - "Final enero 25-26 · Ej.2c (A*(λ) y secante sobre S*(λ))"
goals: [ajustar, extremo-funcion]
pipeline: datos → A*(λ) cerrado → S*(λ) → S*'(λ) numérica → secante → (A, λ) → comparar con curve_fit
---
### Datos
```python
import numpy as np
rng = np.random.default_rng(11)
t = np.linspace(0, 6, 25)
y = 8.0 * np.exp(-0.45 * t) + rng.normal(0, 0.05, t.size)     # <- datos
```

### Parámetro lineal óptimo para λ fijo → ficha:ajuste-no-lineal
```python
A_opt = lambda lam: np.sum(y * np.exp(-lam*t)) / np.sum(np.exp(-2*lam*t))
S_star = lambda lam: np.sum((y - A_opt(lam) * np.exp(-lam*t))**2)
dS = lambda lam, h=1e-6: (S_star(lam + h) - S_star(lam - h)) / (2*h)
```

### Secante sobre S*'(λ) → ficha:secante-optimizacion
```python
l0, l1 = 0.2, 0.8
for _ in range(50):
    g0, g1 = dS(l0), dS(l1)
    l0, l1 = l1, l1 - g1 * (l1 - l0) / (g1 - g0)
    if abs(l1 - l0) < 1e-10: break
print(f"λ ≈ {l1:.4f}   A ≈ {A_opt(l1):.4f}   S* = {S_star(l1):.4f}")
```

### Comprobación → ficha:ajuste-no-lineal
```python
from scipy.optimize import curve_fit
p, _ = curve_fit(lambda t, A, lam: A*np.exp(-lam*t), t, y, p0=[1, 0.1])
print(f"curve_fit: A ≈ {p[0]:.4f}  λ ≈ {p[1]:.4f}")
```
```text salida
λ ≈ 0.4522   A ≈ 8.0342   S* = 0.0472
curve_fit: A ≈ 8.0342  λ ≈ 0.4522
```
