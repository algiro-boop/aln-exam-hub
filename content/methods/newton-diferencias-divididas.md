---
id: newton-diferencias-divididas
title: Polinomio de Newton (diferencias divididas)
tema: 3
bloque: Interpolación
summary: Mismo polinomio que Lagrange pero con coeficientes f[x₀..x_k] (tabla de diferencias divididas) y evaluación tipo Horner; permite añadir nodos y detectar el grado.
chooseIf: Interpolación polinómica con varias evaluaciones, o te piden la tabla de diferencias divididas / el grado del polinomio.
aliases: [newton, diferencias divididas, polinomio de newton, tabla de diferencias divididas, coeffts, eval_newton_poly]
tags: [interpolar, polinomio, diferencias divididas, horner, tabla, grado del polinomio]
keywords: [tabla de diferencias divididas, coeficientes de newton, evaluar el polinomio de newton, determinar el grado del polinomio, añadir un nodo, pseudocodigo diferencias divididas]
functions: [np.polyfit]
needs:
  - "Puntos (x_i, y_i) con x_i distintos"
conditions:
  - "Pocos nodos o bien distribuidos (Runge igual que Lagrange)"
solves:
  - "Coeficientes y evaluación del interpolante"
  - "Tabla de diferencias divididas a mano o en código"
  - "Determinar el grado del polinomio que genera los datos"
simpler: [lagrange]
alternatives: [lagrange, neville, vandermonde]
related: [hermite, runge-chebyshev]
goals: [interpolar]
exams:
  - "Parcial 3 24-25 · Ej.1d (coeffts / eval_newton_poly para estimar la aceleración)"
  - "Parcial 2 23-24 · Ej.1 (comparar el método de Newton con el «Power method»)"
  - "Parte 1 25-26 · pregunta a desarrollar (tabla de diferencias divididas)"
source: T3_2 (Método de Newton, diferencias divididas, complejidad)
priority: 1
---
## Cuándo utilizarlo
- Interpolar y evaluar el polinomio en varios puntos.
- Piden la **tabla de diferencias divididas** o detectar el grado (la columna k se vuelve constante y las siguientes nulas).

## Cuándo NO utilizarlo
- Muchos nodos equiespaciados o datos ruidosos (igual que Lagrange).
- Una sola evaluación en un punto con muchos nodos: Neville es directo.

## Fórmula
$$p(x)=a_0+a_1(x-x_0)+a_2(x-x_0)(x-x_1)+\dots,\quad a_k=f[x_0,\dots,x_k]$$
$f[x_i,\dots,x_{i+k}]=\dfrac{f[x_{i+1},\dots,x_{i+k}]-f[x_i,\dots,x_{i+k-1}]}{x_{i+k}-x_i}$. Construir: $\mathcal O(n^2)$; evaluar: $\mathcal O(n)$.

## Código mínimo
```python minimo
import numpy as np

x = np.array([-2.0, 1, 4, -1, 3, -4])      # <- nodos (no hace falta ordenarlos)
y = np.array([-1.0, 2, 59, 4, 24, -53])    # <- valores
a = y.copy()
for j in range(1, len(x)):                 # coeficientes f[x0..xk] in situ
    a[j:] = (a[j:] - a[j - 1:-1]) / (x[j:] - x[:-j])
p = lambda t: sum(a[k] * np.prod([t - x[i] for i in range(k)]) for k in range(len(x)))
print(a, p(0.0))
```

## Implementación manual
```python manual
import numpy as np

def coeffts(x_data, y_data):
    """Coeficientes de Newton (diagonal de la tabla de diferencias divididas)."""
    a = list(map(float, y_data))
    n = len(x_data)
    for j in range(1, n):
        for i in range(n - 1, j - 1, -1):
            a[i] = (a[i] - a[i - 1]) / (x_data[i] - x_data[i - j])
    return a

def eval_newton(a, x_data, x):
    """Evaluación tipo Horner del polinomio de Newton."""
    p = a[-1]
    for k in range(len(a) - 2, -1, -1):
        p = p * (x - x_data[k]) + a[k]
    return p

def tabla_dd(x, y):
    """Tabla completa (columna j = diferencias de orden j)."""
    n = len(x)
    T = np.full((n, n), np.nan)
    T[:, 0] = y
    for j in range(1, n):
        for i in range(n - j):
            T[i, j] = (T[i + 1, j - 1] - T[i, j - 1]) / (x[i + j] - x[i])
    return T
```

## Ejemplo ejecutable
```python ejemplo
x = [-2, 1, 4, -1, 3, -4]; y = [-1, 2, 59, 4, 24, -53]
a = coeffts(x, y)
print("coeficientes:", [round(v, 6) for v in a])
print("p(0) =", eval_newton(a, x, 0.0))
T = tabla_dd(np.array(x, float), np.array(y, float))
print("columna 3 (constante si el grado es 3):", np.round(T[:3, 3], 6))
```
```text salida
coeficientes: [-1.0, 1.0, 3.0, 1.0, 0.0, 0.0]
p(0) = 3.0
columna 3 (constante si el grado es 3): [1. 1. 1.]
```
Los coeficientes de orden 4 y 5 son 0 ⇒ los datos vienen de un polinomio de **grado 3**.

## Adaptación
- Cambia `x_data`, `y_data`; calcula `a` una sola vez y evalúa con `eval_newton` tantas veces como quieras.
- Añadir un nodo: solo hay que calcular una diagonal nueva.

## Alternativas
- Lagrange (mismo polinomio), Neville (una evaluación), `np.polyfit(x, y, n)`.

## Problemas frecuentes
- Modificar la lista `y_data` original al calcular in situ (haz una copia).
- Orden de los índices en el bucle interno (debe ir de abajo arriba).
- Interpretar la tabla: si la columna k es constante, el polinomio es de grado k.
