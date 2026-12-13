---
id: condicionamiento-matriz
title: Número de condición de una matriz (Vandermonde, Hilbert)
tema: 2
bloque: Estabilidad
summary: cond(A) = ‖A‖‖A⁻¹‖ acota la amplificación del error relativo al resolver A x = b; se pierden ≈ log10(cond) cifras. Vandermonde y Hilbert crecen exponencialmente con n.
chooseIf: Piden justificar por qué un sistema (interpolación, ecuaciones normales, EDO discretizada) da resultados poco fiables, o estudiar cond(A) frente a n.
aliases: [numero de condicion de una matriz, cond, np.linalg.cond, matriz de hilbert, mal condicionamiento de sistemas, cifras perdidas]
tags: [estabilidad, condicionamiento, matriz, sistema lineal, vandermonde, hilbert]
keywords: [np.linalg.cond, cifras perdidas log10 cond, crece con n, matriz de vandermonde, matriz de hilbert, ecuaciones normales mal condicionadas, perturbacion en b]
functions: [np.linalg.cond, np.vander, scipy.linalg.hilbert, np.linalg.solve]
needs:
  - "La matriz A"
conditions:
  - "A invertible"
solves:
  - "Calcular cond(A) y cifras perdidas"
  - "Estudiar cómo crece con n"
simpler: []
alternatives: []
related: [vandermonde, condicionamiento-funcion, ajuste-polinomico, edo-diferencias-finitas]
goals: [condicionamiento]
exams:
  - "Primer parcial 25-26 · Ej.2 (interpolación polinómica y condicionamiento)"
source: T2_3 Estabilidad y condicionamiento
priority: 1
---
## Cuándo utilizarlo
- Coeficientes del interpolante que «bailan», ajuste de grado alto, sistemas grandes.

## Cuándo NO utilizarlo
- No mide la calidad del algoritmo, sino la sensibilidad del sistema.

## Fórmula
$$\frac{\|\delta x\|}{\|x\|}\le\operatorname{cond}(A)\frac{\|\delta b\|}{\|b\|},\qquad \text{cifras perdidas}\approx\log_{10}\operatorname{cond}(A)$$

## Código mínimo
```python minimo
import numpy as np
from scipy.linalg import hilbert

for n in [4, 8, 12]:                                                          # <- tamaños
    print(n, f"{np.linalg.cond(hilbert(n)):.1e}", f"{np.linalg.cond(np.vander(np.linspace(0, 1, n))):.1e}")
```

## Implementación manual
```python manual
import numpy as np

def estudio_condicion(construir, ns):
    """Para cada n: cond(A) y error relativo al resolver A x = A·1 (solución exacta: unos)."""
    filas = []
    for n in ns:
        A = construir(n)
        x = np.linalg.solve(A, A @ np.ones(n))
        err = np.linalg.norm(x - 1) / np.linalg.norm(np.ones(n))
        filas.append((n, np.linalg.cond(A), err))
    return filas
```

## Ejemplo ejecutable
```python ejemplo
for n, c, e in estudio_condicion(hilbert, [4, 8, 12]):
    print(f"Hilbert n={n:2d}: cond={c:.1e}  cifras perdidas≈{np.log10(c):.0f}  error={e:.1e}")
```
```text salida aprox
Hilbert n= 4: cond=1.6e+04  cifras perdidas≈4  error=3.1e-14
Hilbert n= 8: cond=1.5e+10  cifras perdidas≈10  error=8.3e-08
Hilbert n=12: cond=1.7e+16  cifras perdidas≈16  error=6.7e-02
```

## Adaptación
- Sustituye `hilbert` por tu constructor (`lambda n: np.vander(x_n)`, matriz de la EDO…).

## Alternativas
- Cambiar de base (Lagrange/Newton, Chebyshev) en lugar de resolver Vandermonde.

## Problemas frecuentes
- Ver error pequeño y concluir que la matriz está bien condicionada: la cota es de peor caso.
