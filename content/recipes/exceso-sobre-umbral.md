---
id: exceso-sobre-umbral
title: Datos que superan un umbral — todos los cruces, integral del exceso y comparación con el trapecio directo
temas: [3, 5]
summary: Localiza TODOS los cruces del umbral, añádelos como nodos, interpola con el modelo indicado (lineal), integra la parte positiva max(y − u, 0) con trapecios y compara con el trapecio directo.
chooseIf: Datos tabulados, un umbral, y piden cuándo se supera y/o la integral del exceso ∫ max(f − u, 0).
aliases: [exceso sobre un umbral, integral de la parte positiva, tiempo por encima del umbral, area sobre el umbral, todos los cruces del umbral]
tags: [umbral, cruces, parte positiva, trapecio, integrar, datos, comparar]
keywords: [max(f - u, 0), np.maximum, insertar cruces como nodos, trapecio directo, varia linealmente entre mediciones, todos los instantes]
exams: []
goals: [integral-parte-positiva, integrar, cruce-umbral, todas-las-soluciones, comparar-metodos]
pipeline: y − u → todos los cambios de signo → cruces (lineal) → nodos + cruces → max(·, 0) → trapecio → comparar con el trapecio directo
---
Resuelve el patrón completo «todos los cruces + integral del exceso + comparación». Si el apartado solo pide uno de los pasos, quédate con ese bloque.

### Datos
```python
import numpy as np
t = np.array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], float)           # <- abscisas
y = np.array([30, 38, 49, 60, 67, 70, 65, 57, 46, 38, 33], float)  # <- datos
u = 55.0                                                           # <- umbral
g = y - u
```

### Todos los cruces (variación lineal entre nodos) → ficha:cruces-umbral
```python
i = np.where(g[:-1] * g[1:] < 0)[0]                          # cada tramo con cambio de signo
cruces = t[i] - g[i] * (t[i+1] - t[i]) / (g[i+1] - g[i])     # interpolación lineal
cruces = np.sort(np.concatenate([cruces, t[g == 0]]))        # nodos exactos, sin duplicados
print("cruces:", np.round(cruces, 8))
```

### Cruces como nodos e integral del exceso → ficha:integral-parte-positiva
```python
tn = np.unique(np.concatenate([t, cruces]))                  # nodos + cruces (unique: sin repetidos)
exceso = np.maximum(np.interp(tn, t, g), 0)                  # modelo lineal; parte positiva
E = np.trapezoid(exceso, tn)                                 # exacto para el modelo lineal
print(f"integral con cruces: {E:.8f}")
```

### Comparar con el trapecio directo → ficha:trapecio
```python
E_dir = np.trapezoid(np.maximum(g, 0), t)                    # sin cruces: une (t_k, 0) con (t_k+1, g>0)
print(f"trapecio directo: {E_dir:.8f}   diferencia: {E_dir - E:.8f}")
```
```text salida
cruces: [2.54545455 7.18181818]
integral con cruces: 41.81818182
trapecio directo: 44.00000000   diferencia: 2.18181818
```

## Notas
- **Por qué difieren**: $\max(y-u,0)$ tiene una esquina en cada cruce. Con los cruces como nodos, cada subtramo es lineal y el trapecio es **exacto** para el modelo lineal. El trapecio directo sustituye el triángulo positivo de cada tramo con cruce por un trapecio que empieza en el nodo anterior, y **sobreestima** en $\tfrac12\,g_+\,(c-x_k)$ por cada cruce.
- $\max(\cdot,0)$ **no** es optimización: es la parte positiva de cada valor (`np.maximum`, elemento a elemento).
- Si el enunciado da otro modelo entre nodos (spline), calcula los cruces y la integral con ese modelo.
- No uses interpolación inversa global $t(y)$: con datos que suben y bajan no es una función.
