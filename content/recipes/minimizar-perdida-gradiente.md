---
id: minimizar-perdida-gradiente
title: Ajuste no lineal minimizando la pérdida con descenso de gradiente
temas: [3, 5]
summary: Escribe la pérdida (ECM) del modelo, su gradiente por diferencias centradas, itera θ ← θ − α∇S, vigila la convergencia y compara con minimize.
chooseIf: Modelo no lineal en los parámetros y piden descenso de gradiente (o justificar por qué no sirven las ecuaciones normales).
aliases: [descenso de gradiente ajuste, minimizar ecm, perdida no lineal]
tags: [ajustar, no lineal, gradiente, optimizacion, perdida]
keywords: [por que no se pueden usar las ecuaciones normales, funcion de perdida, gradiente numerico, tasa de aprendizaje, a cos(b x + c)]
exams:
  - "Parcial 2 25-26 · Ej.2 (descenso de gradiente para un modelo con coseno)"
goals: [ajustar, extremo-funcion]
pipeline: modelo → pérdida → gradiente numérico → descenso → verificar con minimize
---
### Datos y pérdida → ficha:ajuste-no-lineal
```python
import numpy as np
rng = np.random.default_rng(9)
x = np.linspace(0, 4, 40)
y = 2.0*np.sin(1.3*x) + rng.normal(0, 0.05, x.size)          # <- datos
S = lambda p: np.mean((y - p[0]*np.sin(p[1]*x))**2)             # <- pérdida (ECM)
```

### Descenso de gradiente → ficha:descenso-gradiente
```python
def grad(S, p, h=1e-6):
    return np.array([(S(p + h*e) - S(p - h*e)) / (2*h) for e in np.eye(len(p))])
p, alpha = np.array([1.0, 1.0]), 0.05
for k in range(20000):
    p_new = p - alpha * grad(S, p)
    if np.linalg.norm(p_new - p) < 1e-10: break
    p = p_new
print(f"a ≈ {p[0]:.4f}  b ≈ {p[1]:.4f}  ECM = {S(p):.5f}  ({k} iteraciones)")
```

### Verificación → ficha:ajuste-no-lineal
```python
from scipy.optimize import minimize
print("minimize:", np.round(minimize(S, [1.0, 1.0]).x, 4))
```
```text salida
a ≈ 2.0165  b ≈ 1.2999  ECM = 0.00263  (368 iteraciones)
minimize: [2.0165 1.2999]
```
