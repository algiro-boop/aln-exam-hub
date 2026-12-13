---
id: ajuste-parabola-maximo
title: Ajustar una parábola en un intervalo y hallar su máximo (o mínimo)
temas: [3, 5]
summary: Filtra los datos al intervalo pedido, ajusta con np.polyfit(…, 2), obtén el vértice x* = −b/(2a), comprueba concavidad e intervalo (compara con los extremos si hace falta) y evalúa con np.polyval.
chooseIf: Piden ajustar por mínimos cuadrados una parábola (polinomio de grado 2) a parte de los datos y después su máximo o mínimo.
aliases: [ajuste cuadratico y maximo, parabola de minimos cuadrados y su maximo, vertice de la parabola ajustada, maximo del ajuste]
tags: [ajustar, parabola, polyfit, vertice, maximo, minimo, intervalo]
keywords: [np.polyfit(t, y, 2), -b/(2a), filtrar el intervalo, mascara booleana, concavidad, np.polyval, solo los datos entre]
exams: []
goals: [ajustar, extremo-funcion]
pipeline: filtrar al intervalo → polyfit grado 2 → a, b, c → vértice −b/(2a) → ¿a < 0 y dentro del intervalo? (si no, bordes) → polyval
---
### Datos y filtrado al intervalo
```python
import numpy as np
t = np.array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], float)           # <- abscisas
y = np.array([30, 38, 49, 60, 67, 70, 65, 57, 46, 38, 33], float)  # <- datos
ta, tb = 3.0, 7.0                                                  # <- intervalo pedido
m = (t >= ta) & (t <= tb)                                          # solo los datos del intervalo
```

### Ajuste por mínimos cuadrados de grado 2 → ficha:ajuste-polinomico
```python
a, b, c = np.polyfit(t[m], y[m], 2)                          # y ≈ a t² + b t + c
print(f"a = {a:.6f}   b = {b:.6f}   c = {c:.6f}")
```

### Vértice y comprobaciones → ficha:extremo-polinomio-ajustado
```python
tv = -b / (2*a)                                              # p'(t) = 2 a t + b = 0
print("cóncava (a < 0): máximo" if a < 0 else "convexa (a > 0): el vértice es un MÍNIMO")
cand = [ta, tb] + ([tv] if ta <= tv <= tb else [])           # vértice solo si está en el intervalo
vals = np.polyval([a, b, c], cand)
k = int(np.argmax(vals))                                     # (np.argmin si piden el mínimo)
print(f"vértice t* = {tv:.6f}  dentro: {ta <= tv <= tb}")
print(f"máximo del ajuste en t = {cand[k]:.6f}:  p = {vals[k]:.6f}")
```
```text salida
a = -2.714286   b = 26.342857   c = 5.371429
cóncava (a < 0): máximo
vértice t* = 4.852632  dentro: True
máximo del ajuste en t = 4.852632:  p = 69.287519
```

## Notas
- El máximo pedido es el **del ajuste** (`np.polyval` en el vértice), no el mayor dato (`max(y)`).
- Si el vértice queda fuera del intervalo, o la parábola es convexa y piden un máximo, el máximo está en un **borde**: por eso se comparan los candidatos.
- No hace falta Newton ni sección áurea: para un polinomio el extremo es analítico (grado 3 o más: raíces de `np.polyder`).
- Con `np.polyfit` el orden es `a, b, c` (de mayor a menor grado).
