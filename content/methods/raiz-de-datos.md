---
id: raiz-de-datos
title: Raíz de una función conocida solo en nodos (datos tabulados, JFS)
tema: 5
bloque: Raíces
summary: Sin expresión de f no puedes aplicar Newton directamente. Opciones: (1) localizar el cambio de signo y cortar la recta entre los nodos; (2) interpolar (spline) y aplicar un método de raíces; (3) interpolación inversa; (4) JFS: Newton sobre los nodos con derivada por diferencias centradas.
chooseIf: f viene dada por una tabla/array y piden su raíz (o cuándo una magnitud alcanza un valor).
aliases: [raiz de datos, datos tabulados, jfs, newton discreto, steffensen discreto, raiz de una tabla, cuando alcanza un valor]
tags: [raices, datos, discreto, nodos, tabla, interpolacion, diferencias finitas]
keywords: [funcion solo conocida en los nodos, por que newton no es aplicable directamente, trabajar con los nodos de la discretizacion, diferencias finitas centradas para la derivada, jfs(x0, x, y, tolerance), cuando alcanza el valor, cambio de signo en los datos]
functions: [np.where, np.sign, np.argmin, scipy.interpolate.CubicSpline, scipy.optimize.brentq]
needs:
  - "Arrays x (ordenado) e y"
conditions:
  - "Cambio de signo en los datos (o f − valor objetivo)"
solves:
  - "Explicar por qué Newton no es directamente aplicable"
  - "Programar JFS"
  - "Raíz entre nodos con interpolación"
simpler: [interpolacion-lineal]
alternatives: [interpolacion-inversa, spline-cubico, busqueda-incremental]
related: [newton-raphson, df-centradas, newton-sin-derivada]
goals: [raiz, cruce-umbral]
exams:
  - "Final junio 22-23 · Ej.1 (método JFS sobre datos discretos)"
source: T5 Búsqueda de raíces + T3 (interpolación, diferencias finitas); patrón de examen Parte 2
priority: 1
---
## Cuándo utilizarlo
- La función es una tabla: «encuentra la raíz», «¿cuándo alcanza el valor $v$?» (raíz de $y-v$).

## Cuándo NO utilizarlo
- Si tienes la expresión de $f$: usa los métodos de raíces directamente.

## Fórmula
Por qué no Newton: no hay $f'$ analítica y los candidatos $x_{n+1}$ no son nodos (no conocemos $f$ ahí).
JFS: $x_{n+1}=x_n-\dfrac{y_n}{y'_n}$ con $y'_n\approx\dfrac{y_{n+1}-y_{n-1}}{2h}$, redondeando $x_{n+1}$ al **nodo más cercano**.
Corte lineal entre nodos con cambio de signo: $x^*=x_i-y_i\dfrac{x_{i+1}-x_i}{y_{i+1}-y_i}$.

## Código mínimo
```python minimo
import numpy as np

x = np.linspace(0, 2, 41)                            # <- nodos
y = np.round(0.8*np.sqrt(x) - 0.6, 3)               # <- valores (tabla)
i = np.where(np.sign(y[:-1]) * np.sign(y[1:]) < 0)[0][0]
print(x[i] - y[i] * (x[i+1] - x[i]) / (y[i+1] - y[i]))
```

## Implementación manual
```python manual
import numpy as np

def jfs(x0, x, y, tolerance=1e-2, max_iter=100):
    """Newton sobre los nodos (Steffensen discreto): derivada por DF centradas."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    h = x[1] - x[0]
    i = int(np.argmin(np.abs(x - x0)))
    for _ in range(max_iter):
        i = min(max(i, 1), len(x) - 2)             # que existan i-1 e i+1
        dy = (y[i + 1] - y[i - 1]) / (2 * h)
        if dy == 0:
            return None
        x_new = x[i] - y[i] / dy
        j = int(np.argmin(np.abs(x - x_new)))       # nodo más cercano
        if abs(x[j] - x[i]) < tolerance:
            return x[j]
        i = j
    return x[i]
```

## Ejemplo ejecutable
```python ejemplo
from scipy.interpolate import CubicSpline
from scipy.optimize import brentq
x = np.linspace(0, 2, 41)
y = np.round(0.8*np.sqrt(x) - 0.6, 3)
print("JFS (nodo):", jfs(1.5, x, y))
i = np.where(np.sign(y[:-1]) * np.sign(y[1:]) < 0)[0][0]
print(f"corte lineal: {x[i] - y[i]*(x[i+1]-x[i])/(y[i+1]-y[i]):.5f}")
cs = CubicSpline(x, y)
print(f"spline + brentq: {brentq(cs, x[i], x[i+1]):.5f}   exacta: {0.75**2:.5f}")
```
```text salida
JFS (nodo): 0.55
corte lineal: 0.56296
spline + brentq: 0.56289   exacta: 0.56250
```
JFS solo puede devolver nodos: su precisión está limitada por $h$ (aquí 0.05). Interpolar entre nodos da más precisión.

## Adaptación
- «¿Cuándo vale $v$?»: usa `y - v` en lugar de `y`.
- Si los datos tienen ruido, ajusta antes (un spline interpolante cruzaría el valor varias veces).

## Alternativas
- Interpolación inversa (intercambiar x e y si y es monótona).

## Problemas frecuentes
- Usar DF centradas en el primer/último nodo (no existe vecino): limita el índice.
- Ruido: varios cambios de signo falsos.
