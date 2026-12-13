---
id: regresion-lineal
title: Regresión lineal (recta de mínimos cuadrados)
tema: 3
bloque: Ajuste
summary: Recta y = a + b·x que minimiza la suma de cuadrados de los residuos. Sirve también para obtener constantes de una ley lineal entre magnitudes derivadas.
chooseIf: Datos con ruido y tendencia lineal, o una ley del tipo Y = a + b·X donde X e Y pueden ser magnitudes calculadas (derivadas, integrales…).
aliases: [regresion lineal, recta de regresion, minimos cuadrados lineal, linregress, ajuste lineal, recta de ajuste]
tags: [ajustar, regresion, recta, ruido, datos experimentales, pendiente, constantes, minimos cuadrados]
keywords: [determinar a y b por regresion lineal, pendiente y ordenada en el origen, recta que mejor se ajusta, modulo tangente a + b sigma, resistencia unitaria a + b r, datos con ruido, coeficiente de correlacion, linregress slope intercept]
functions: [scipy.stats.linregress, np.polyfit]
needs:
  - "Pares (X_i, Y_i), con X e Y ya calculadas si la ley es entre magnitudes derivadas"
conditions:
  - "Relación aproximadamente lineal"
  - "Ruido en Y (no en X)"
solves:
  - "Constantes a y b de una ley lineal"
  - "Tendencia de datos ruidosos"
  - "Recta a mano con las fórmulas"
simpler: []
alternatives: [ajuste-polinomico, linealizacion, calidad-ajuste]
related: [derivar-tabla, integral-acumulada]
goals: [ajustar]
exams:
  - "Parcial 2 22-23 · Ej.2 y Simulacro parcial 2 2026 · Ej.1b (dσ/dε = a + bσ)"
  - "Parcial 3 22-23 · Ej.3 (∫r dt = a + b r)"
  - "Parcial 2 22-23 · Ej.1a (recta de regresión por subintervalo)"
source: T3_5 (Regresión lineal; regresion_lineal() de los apuntes)
priority: 1
---
## Cuándo utilizarlo
- Datos con ruido y tendencia lineal.
- **Leyes lineales entre magnitudes calculadas**: p. ej. $\frac{d\sigma}{d\varepsilon}=a+b\sigma$ → calcula $Y=\frac{d\sigma}{d\varepsilon}$ (derivando), $X=\sigma$, y haz la regresión de $Y$ frente a $X$.

## Cuándo NO utilizarlo
- Relación claramente curva: polinomio, linealización o ajuste no lineal.
- Parámetros que aparecen dentro de funciones no lineales ($\cos(bx)$, $e^{-\lambda t}$ sin linealizar).

## Fórmula
$$b=\frac{\sum (x_i-\bar x)(y_i-\bar y)}{\sum (x_i-\bar x)^2}=\frac{\sum y_i(x_i-\bar x)}{\sum x_i(x_i-\bar x)},\qquad a=\bar y-b\,\bar x$$

## Código mínimo
```python minimo
from scipy import stats

X = [1, 3, 4, 5]                  # <- variable independiente (puede ser una magnitud calculada)
Y = [5, 6, 10, 14]                # <- variable dependiente
r = stats.linregress(X, Y)
print("a =", r.intercept, " b =", r.slope, " R² =", r.rvalue**2)
```

## Implementación manual
```python manual
import numpy as np

def regresion_lineal(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    xm, ym = x.mean(), y.mean()
    b = np.sum(y * (x - xm)) / np.sum(x * (x - xm))
    a = ym - b * xm
    return a, b
```

## Ejemplo ejecutable
```python ejemplo
a, b = regresion_lineal([1, 3, 4, 5], [5, 6, 10, 14])
print(f"a = {a:.4f}  b = {b:.4f}")
# ley lineal entre magnitudes derivadas: dσ/dε = a + b σ
eps = np.linspace(0, 0.5, 11)
sig = 0.5 * (np.exp(2 * eps) - 1)               # cumple dσ/dε = 1 + 2σ exactamente
dsig = np.gradient(sig, eps, edge_order=2)
a2, b2 = regresion_lineal(sig, dsig)
print(f"ley dσ/dε = a + bσ  →  a ≈ {a2:.3f} (1)  b ≈ {b2:.3f} (2)")
```
```text salida
a = 1.6000  b = 2.2000
ley dσ/dε = a + bσ  →  a ≈ 1.002 (1)  b ≈ 1.998 (2)
```

## Adaptación
- Identifica qué es **X** y qué es **Y** en la ley del enunciado; si una no se mide directamente, calcúlala antes (derivada, integral acumulada…).
- `np.polyfit(X, Y, 1)` devuelve `[b, a]` (pendiente primero).

## Alternativas
- `np.polyfit(X, Y, 1)`; ecuaciones normales con `np.linalg.solve`.
- Ridge (`b = Σy(x−x̄)/(Σx(x−x̄)+λ)`) si se pide regularizar.

## Problemas frecuentes
- Intercambiar X e Y (la recta de Y sobre X no es la de X sobre Y).
- Leer `np.polyfit` como `[a, b]`: el orden es de mayor a menor grado.
- Outliers: una sola medida aberrante cambia mucho la recta (mira los residuos).
