---
id: interpolacion-inversa
title: Interpolación inversa (¿cuándo se alcanza un valor?)
tema: 3
bloque: Interpolación
summary: Intercambia los papeles de x e y y interpola x(y) para hallar dónde la función toma un valor (por ejemplo, su raíz) a partir de datos.
chooseIf: Tienes una tabla y te preguntan cuándo/dónde y alcanza un valor, y la función es monótona en esa zona.
aliases: [interpolacion inversa, cuando alcanza un valor, raiz de una tabla, intercambiar x e y, inverse interpolation]
tags: [interpolar, raiz, datos, tabla, alcanzar un valor, monotona]
keywords: [cuando alcanza un valor, en que instante llega a, para que x vale y0, raiz a partir de datos, cero de la tabla, tiempo en que se alcanza, temperatura alcanza, interpolar x en funcion de y]
functions: [np.interp, scipy.interpolate.lagrange]
needs:
  - "Tabla (x_i, y_i) que cruce el valor buscado"
conditions:
  - "y monótona en el tramo usado (si no, x(y) no es función)"
solves:
  - "Instante en que se alcanza un valor"
  - "Raíz de una función dada por datos"
simpler: [interpolacion-lineal]
alternatives: [raiz-de-datos]
related: [biseccion]
goals: [cruce-umbral, interpolar]
exams: []
source: T3 Ejercicios (Ej. 6, interpolación inversa para hallar raíces) y T5 Ejercicios (Ej. 14)
priority: 2
---
## Cuándo utilizarlo
- «¿En qué instante la temperatura alcanza 50 °C?», «¿dónde se anula $y$?» con datos tabulados.

## Cuándo NO utilizarlo
- $y$ no monótona en la zona (hay máximos/mínimos): $x(y)$ no es función. Usa interpolación directa + raíz (*Raíz de datos*).

## Fórmula
Tomar los nodos cercanos al cruce, construir $x=p(y)$ con $y$ como abscisa y evaluar $p(y^*)$.

## Código mínimo
```python minimo
import numpy as np

x = np.array([0.0, 0.5, 1.0, 1.5, 2.0])          # <- tiempos
y = np.array([10.0, 22.0, 31.0, 38.0, 43.0])      # <- magnitud (creciente)
y_obj = 35.0                                       # <- valor a alcanzar
print(np.interp(y_obj, y, x))                      # lineal inversa (y debe ser creciente)
```

## Implementación manual
```python manual
import numpy as np
from scipy.interpolate import lagrange

def inversa_local(x, y, y_obj, k=4):
    """Polinomio x(y) con los k nodos cuyo y está más cerca de y_obj."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    idx = np.argsort(np.abs(y - y_obj))[:k]
    return lagrange(y[idx], x[idx])(y_obj)
```

## Ejemplo ejecutable
```python ejemplo
x = np.linspace(0.5, 2.0, 6)                       # 0.5, 0.8, 1.1, ... (1 no es nodo)
y = np.log(x)                                      # raíz exacta en x = 1
print("lineal:", round(float(np.interp(0.0, y, x)), 6))
print("polinomio 4 nodos:", round(float(inversa_local(x, y, 0.0)), 6))
```
```text salida
lineal: 1.010213
polinomio 4 nodos: 1.000184
```

## Adaptación
- `y_obj = 0` para raíces. Si $y$ es decreciente, invierte el orden (`y[::-1]`, `x[::-1]`) para `np.interp`.

## Alternativas
- Interpolar $y(x)$ (spline) y buscar la raíz de $s(x)-y^*$ con bisección/`brentq`.

## Problemas frecuentes
- Usar `np.interp` con `y` decreciente: resultado incorrecto sin error.
- Tomar nodos de ambos lados de un extremo (no monótono).
