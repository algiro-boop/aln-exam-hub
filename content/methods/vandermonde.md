---
id: vandermonde
title: Interpolación por sistema de Vandermonde (y su condicionamiento)
tema: 3
bloque: Interpolación
summary: Plantea V a = y con V_ij = x_i^j para obtener los coeficientes en base de monomios. Directo pero muy mal condicionado al crecer n.
chooseIf: Te piden construir la matriz de Vandermonde, sus coeficientes o estudiar su número de condición.
aliases: [vandermonde, matriz de vandermonde, sistema de vandermonde, coeficientes del polinomio, np.vander, base de monomios, base canonica]
tags: [interpolar, polinomio, sistema lineal, matriz, condicionamiento, monomios]
keywords: [matriz V_ij = x_i^j, coeficientes a_0 ... a_n, resolver Va = y, numero de condicion de vandermonde, cifras significativas perdidas, polinomio interpolante por sistema lineal]
functions: [np.vander, np.linalg.solve, np.linalg.cond, np.polyval]
needs:
  - "Nodos x_i distintos y valores y_i"
conditions:
  - "n pequeño (κ crece exponencialmente)"
solves:
  - "Construir V sin librerías"
  - "Coeficientes del interpolante"
  - "Estudiar κ(V) frente a n y las cifras perdidas"
simpler: []
alternatives: [lagrange, newton-diferencias-divididas]
related: [condicionamiento-matriz, runge-chebyshev]
goals: [interpolar, condicionamiento]
exams:
  - "Final enero 24-25 · Ej.3 (V_n sin librerías, κ₂ para n = 5..30, cifras perdidas)"
  - "Parcial 1 25-26 · Ej.2 (Vandermonde con nodos equiespaciados y de Chebyshev)"
source: T3_2 (unicidad del polinomio interpolante) + T2_3 §2.2 (condicionamiento de sistemas)
priority: 2
---
## Cuándo utilizarlo
- Piden la matriz de Vandermonde explícitamente o estudiar su condicionamiento.
- Pocos nodos y quieres los coeficientes $a_0..a_n$ en base de monomios.

## Cuándo NO utilizarlo
- Muchos nodos: $\kappa(V)$ enorme ⇒ coeficientes sin cifras correctas. Usa Newton/Lagrange o nodos de Chebyshev.

## Fórmula
$$\begin{pmatrix}1&x_0&\cdots&x_0^{n}\\ \vdots&&&\vdots\\ 1&x_n&\cdots&x_n^{n}\end{pmatrix}\begin{pmatrix}a_0\\ \vdots\\ a_n\end{pmatrix}=\begin{pmatrix}y_0\\ \vdots\\ y_n\end{pmatrix}$$
Cifras perdidas al resolver ≈ $\log_{10}\kappa(V)$.

## Código mínimo
```python minimo
import numpy as np

x = np.linspace(0, 1, 6)                 # <- nodos
y = np.exp(x)                            # <- valores
V = np.vander(x, increasing=True)        # V[i, j] = x_i**j
a = np.linalg.solve(V, y)                # a_0 ... a_n
print(a, np.linalg.cond(V))
```

## Implementación manual
```python manual
import numpy as np

def vandermonde_matrix(n):
    """V_n (n x n) con x_i equiespaciados en [0, 1], sin librerías."""
    x = [i / (n - 1) for i in range(n)]
    return [[xi**j for j in range(n)] for xi in x]
```

## Ejemplo ejecutable
```python ejemplo
rng = np.random.default_rng(0)
for n in [5, 10, 15, 20]:
    V = np.array(vandermonde_matrix(n))
    y = np.exp(V[:, 1])
    c = np.linalg.solve(V, y)
    dy = y * 1e-12 * rng.standard_normal(n)             # perturbación relativa ~1e-12
    dc = np.linalg.solve(V, y + dy) - c
    amp = (np.linalg.norm(dc) / np.linalg.norm(c)) / (np.linalg.norm(dy) / np.linalg.norm(y))
    k = np.linalg.cond(V)
    print(f"n={n:2d}  cond={k:.1e}  cifras perdidas≈{np.log10(k):.0f}  amplificación observada={amp:.1e}")
```
```text salida aprox
n= 5  cond=6.9e+02  cifras perdidas≈3  amplificación observada=2.2e+02
n=10  cond=1.5e+07  cifras perdidas≈7  amplificación observada=1.3e+06
n=15  cond=4.0e+11  cifras perdidas≈12  amplificación observada=1.3e+11
n=20  cond=1.1e+16  cifras perdidas≈16  amplificación observada=2.2e+15
```
La amplificación observada del error relativo nunca supera $\kappa(V)$ y crece con él: con $n=20$ se pierden prácticamente todas las cifras de la precisión doble.

## Adaptación
- Nodos de otro intervalo o de Chebyshev: cambia `x`. Para el número de condición en norma 2: `np.linalg.cond(V, 2)`.

## Alternativas
- `np.polyfit(x, y, n-1)` (internamente mínimos cuadrados con Vandermonde).
- Newton/Lagrange evitan resolver el sistema.

## Problemas frecuentes
- `np.vander(x)` por defecto ordena las potencias **decrecientes**; usa `increasing=True` si quieres $a_0$ primero.
- Comparar coeficientes con los de Taylor no es una medida de error del interpolante.
