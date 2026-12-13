---
id: edo-diferencias-finitas
title: EDO por diferencias finitas (sistema lineal Af = b)
tema: 3
bloque: Derivación
summary: Discretiza f'' (y f') con DF en cada nodo, añade las condiciones iniciales o de contorno como ecuaciones y resuelve el sistema lineal.
chooseIf: Aparece una ecuación diferencial f''(x)=g(x) con condiciones y piden una solución discreta.
aliases: [ecuacion diferencial, edo, diferencias finitas edo, problema de contorno, discretizar la ecuacion]
tags: [edo, ecuacion diferencial, segunda derivada, sistema lineal, matriz, condiciones iniciales, contorno]
keywords: [f''(x) = 3 - x, condiciones iniciales f(0) y f'(0), discretizar la edo, matriz de coeficientes, np.linalg.solve, error frente a h, numero de condicion del sistema]
functions: [np.linalg.solve, np.linalg.cond, np.zeros]
needs:
  - "La EDO, el intervalo y las condiciones (iniciales o de contorno)"
  - "El paso h"
conditions:
  - "EDO lineal (si no, el sistema no es lineal)"
solves:
  - "Construir A y b"
  - "Resolver y comparar con la solución analítica"
  - "Estudiar error y condicionamiento frente a h"
simpler: []
alternatives: []
related: [df-centradas, df-adelantadas-atrasadas, condicionamiento-matriz, truncamiento-redondeo]
goals: [edo]
exams:
  - "Parcial 1 23-24 · Ej.2 (f''=3-x, f(0)=2, f'(0)=0; error y κ frente a h)"
source: T3_6 (diferencias finitas) + T2_3 §2.2 (condicionamiento de sistemas); T3 Ejercicios (ecuación de ondas)
priority: 2
---
## Cuándo utilizarlo
- EDO lineal de 2º orden en $[a,b]$ con condiciones; piden la solución en los nodos.

## Cuándo NO utilizarlo
- EDO no lineal (requiere métodos iterativos, fuera del temario).

## Fórmula
Interior: $\dfrac{f_{i+1}-2f_i+f_{i-1}}{h^2}=g(x_i)$, $i=1..n-1$.
Condiciones iniciales: $f_0=\alpha$ y (orden 1) $\dfrac{f_1-f_0}{h}=\beta$.
Error de la solución $\mathcal O(h)$ si una condición es de orden 1; $\kappa(A)$ crece como $h^{-2}$.

## Código mínimo
```python minimo
import numpy as np

h = 0.01                                   # <- paso
x = np.arange(0, 1 + h / 2, h); n = len(x)
A = np.zeros((n, n)); b = np.zeros(n)
A[0, 0] = 1; b[0] = 2                      # <- f(0) = 2
A[1, 0], A[1, 1] = -1 / h, 1 / h; b[1] = 0 # <- f'(0) = 0 (adelantada orden 1)
for i in range(1, n - 1):                  # filas 2..n-1: ecuación en x_1..x_{n-2}
    A[i + 1, i - 1:i + 2] = [1 / h**2, -2 / h**2, 1 / h**2]
    b[i + 1] = 3 - x[i]                    # <- lado derecho g(x_i)
f = np.linalg.solve(A, b)
print(f[-1], 2 + 1.5 - 1 / 6)              # f(1) aprox. vs exacta
```

## Implementación manual
```python manual
import numpy as np

def resolver_edo(h):
    x = np.arange(0, 1 + h / 2, h); n = len(x)
    A = np.zeros((n, n)); b = np.zeros(n)
    A[0, 0] = 1; b[0] = 2
    A[1, 0], A[1, 1] = -1 / h, 1 / h
    for i in range(1, n - 1):
        A[i + 1, i - 1:i + 2] = [1 / h**2, -2 / h**2, 1 / h**2]
        b[i + 1] = 3 - x[i]
    return x, np.linalg.solve(A, b), np.linalg.cond(A)
```

## Ejemplo ejecutable
```python ejemplo
exacta = lambda x: 2 + 1.5 * x**2 - x**3 / 6
for h in [0.1, 0.05, 0.01, 0.005]:
    x, f, k = resolver_edo(h)
    E = np.max(np.abs(f - exacta(x)) / np.abs(exacta(x)))
    print(f"h={h:<6} error rel. máx={E:.2e}  cond(A)={k:.1e}")
```
```text salida
h=0.1    error rel. máx=4.45e-02  cond(A)=1.5e+03
h=0.05   error rel. máx=2.24e-02  cond(A)=8.2e+03
h=0.01   error rel. máx=4.50e-03  cond(A)=4.5e+05
h=0.005  error rel. máx=2.25e-03  cond(A)=2.6e+06
```
El error baja como $h$ (condición inicial de orden 1) y $\kappa(A)$ crece: con $h$ muy pequeño el redondeo acaba dominando.

## Adaptación
- Cambia el lado derecho, las condiciones (filas 0 y 1) y el intervalo.
- Contorno $f(a)=\alpha$, $f(b)=\beta$: pon la segunda condición en la última fila.

## Alternativas
- Condición $f'(0)$ con fórmula de orden 2 ($-3f_0+4f_1-f_2$) para mejorar el orden global.

## Problemas frecuentes
- Desalinear filas e incógnitas (n ecuaciones para n incógnitas).
- Interpretar κ: pérdida de cifras ≈ $\log_{10}\kappa(A)$.
