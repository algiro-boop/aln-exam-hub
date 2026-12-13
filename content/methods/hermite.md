---
id: hermite
title: Interpolación de Hermite (valores y derivadas)
tema: 3
bloque: Interpolación
summary: Polinomio que coincide en valor Y derivada en cada nodo; se calcula con diferencias divididas repitiendo cada nodo (f[x_i,x_i] = f'(x_i)).
chooseIf: Conoces posiciones Y velocidades (y_i e y'_i) en los mismos instantes.
aliases: [hermite, interpolacion de hermite, polinomio de hermite, nodos repetidos, osculante]
tags: [interpolar, derivadas conocidas, posicion y velocidad, diferencias divididas, nodos repetidos]
keywords: [conozco posiciones y velocidades, valores y derivadas en los nodos, y e y' en cada nodo, tabla de hermite, f[x_i x_i] = f'(x_i), polinomio de grado 2n+1]
functions: [scipy.interpolate.CubicHermiteSpline, scipy.interpolate.KroghInterpolator]
needs:
  - "Para cada nodo x_i: y_i y y'_i (y opcionalmente y''_i)"
conditions:
  - "Pocos nodos (el grado es 2n+1)"
  - "Datos sin ruido"
solves:
  - "Polinomio que respeta valores y pendientes"
  - "Tabla de diferencias divididas con nodos repetidos"
  - "Elegir método cuando el dataset trae y'"
simpler: [hermite-a-trozos]
alternatives: [hermite-a-trozos, spline-cubico]
related: [newton-diferencias-divididas]
goals: [interpolar]
exams:
  - "Final junio 22-23 · Ej.3b (dataset con y y y' → Hermite)"
  - "Final junio 25-26 · Ej.2 (Hermite cúbico a trozos)"
source: T3_3 (Interpolación de Hermite: sistema y diferencias divididas)
priority: 2
---
## Cuándo utilizarlo
- El dataset trae **valores y derivadas** (posición y velocidad, valor y pendiente).
- Piden la tabla de diferencias divididas «de Hermite».

## Cuándo NO utilizarlo
- Muchos nodos: grado $2n+1$ ⇒ oscilaciones. Usa **Hermite a trozos**.
- No tienes derivadas: Lagrange/Newton/spline.

## Fórmula
Nodos duplicados $z=(x_0,x_0,x_1,x_1,\dots)$; donde $z_i=z_{i-1}$ se usa $f[z_{i-1},z_i]=f'(x)$.
$$H(x)=f[z_0]+f[z_0,z_1](x-z_0)+f[z_0,z_1,z_2](x-z_0)(x-z_1)+\cdots$$

## Código mínimo
```python minimo
import numpy as np
from scipy.interpolate import KroghInterpolator

x  = np.array([8.3, 8.6])                  # <- nodos
y  = np.array([17.56492, 18.50515])        # <- valores
dy = np.array([3.116256, 3.151762])        # <- derivadas
H = KroghInterpolator(np.repeat(x, 2), np.ravel(np.column_stack([y, dy])))
print(H(8.4))                               # nodos repetidos = derivadas
```

## Implementación manual
```python manual
import numpy as np

def hermite_coef(x, y, dy):
    """Coeficientes de Newton del polinomio de Hermite (nodos duplicados)."""
    z = np.repeat(np.asarray(x, float), 2)
    n = len(z)
    Q = np.zeros((n, n))
    Q[:, 0] = np.repeat(y, 2)
    for i in range(1, n):
        if z[i] == z[i - 1]:
            Q[i, 1] = dy[i // 2]
        else:
            Q[i, 1] = (Q[i, 0] - Q[i - 1, 0]) / (z[i] - z[i - 1])
    for j in range(2, n):
        for i in range(j, n):
            Q[i, j] = (Q[i, j - 1] - Q[i - 1, j - 1]) / (z[i] - z[i - j])
    return z, np.diag(Q)

def eval_hermite(z, a, t):
    p = a[-1]
    for k in range(len(a) - 2, -1, -1):
        p = p * (t - z[k]) + a[k]
    return p
```

## Ejemplo ejecutable
```python ejemplo
x = [8.3, 8.6]; y = [17.56492, 18.50515]; dy = [3.116256, 3.151762]   # f = x ln x
z, a = hermite_coef(x, y, dy)
print("H(8.4) =", round(eval_hermite(z, a, 8.4), 6), " exacto x ln x =", round(8.4 * np.log(8.4), 6))
print("H'(8.3) ≈", round((eval_hermite(z, a, 8.3 + 1e-6) - eval_hermite(z, a, 8.3 - 1e-6)) / 2e-6, 5))
```
```text salida
H(8.4) = 17.877144  exacto x ln x = 17.877146
H'(8.3) ≈ 3.11626
```

## Adaptación
- Cambia `x`, `y`, `dy`. Si también tienes $y''$, triplica el nodo y usa $f''/2$ en la columna 2 (función `tabla_hermite` de los apuntes).

## Alternativas
- `scipy.interpolate.CubicHermiteSpline(x, y, dy)` (Hermite cúbico a trozos).
- `KroghInterpolator` con nodos repetidos.

## Problemas frecuentes
- Confundir el índice de la derivada (`dy[i // 2]`).
- Usar un único polinomio de Hermite con muchos nodos: grado enorme.
