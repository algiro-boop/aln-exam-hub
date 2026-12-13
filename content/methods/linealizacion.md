---
id: linealizacion
title: Linealización (modelos exponencial y potencial)
tema: 3
bloque: Ajuste
summary: Transforma y = A e^{kx} en ln y = ln A + kx, o y = αx^β en ln y = ln α + β ln x, y aplica regresión lineal. Para v = α t^(1/3) basta un ajuste lineal sin término independiente.
chooseIf: Datos con forma exponencial o de potencia, o modelo y = α·g(x) con un único parámetro multiplicativo.
aliases: [linealizacion, ajuste exponencial, ajuste potencial, logaritmos, modelo exponencial, ley de potencia]
tags: [ajustar, exponencial, potencia, logaritmo, regresion, transformacion, decaimiento]
keywords: [y = A e^(k x), y = alpha x^beta, tomar logaritmos, decaimiento exponencial, crecimiento exponencial, v = alpha t^(1/3), parametro multiplicativo, ajuste sin termino independiente]
functions: [np.log, np.polyfit, scipy.stats.linregress]
needs:
  - "Datos (x_i, y_i) con y > 0 (y x > 0 para potencias)"
conditions:
  - "Ruido pequeño (el logaritmo deforma el ruido)"
solves:
  - "Parámetros de modelos exponenciales o potenciales"
  - "Parámetro α de y = α g(x)"
simpler: [regresion-lineal]
alternatives: [ajuste-no-lineal]
related: [regresion-lineal, calidad-ajuste]
goals: [ajustar]
exams:
  - "Parcial 3 24-25 · Ej.1f (v = α t^(1/3), un parámetro)"
  - "Final enero 25-26 · Ej.2c (A e^(-λt): A óptimo para λ fijo)"
source: T3_5 (Ajuste) y T3 Ejercicios (Ej. 31, datos de naturaleza exponencial)
priority: 2
---
## Cuándo utilizarlo
- Exponencial: $\ln y$ frente a $x$ es una recta. Potencia: $\ln y$ frente a $\ln x$ es una recta.
- Modelo con **un parámetro multiplicativo** $y=\alpha\,g(x)$: $\alpha=\dfrac{\sum g(x_i)y_i}{\sum g(x_i)^2}$.

## Cuándo NO utilizarlo
- $y\le0$ (logaritmo indefinido) o mucho ruido: usa ajuste no lineal directo.
- Si el enunciado pide minimizar el error en $y$ (no en $\ln y$): la linealización da otro óptimo.

## Fórmula
$y=Ae^{kx}\Rightarrow \ln y=\ln A+kx$; $\;y=\alpha x^\beta\Rightarrow \ln y=\ln\alpha+\beta\ln x$.
Un parámetro: $\min_\alpha\sum(y_i-\alpha g_i)^2\Rightarrow \alpha=\dfrac{\sum g_iy_i}{\sum g_i^2}$.

## Código mínimo
```python minimo
import numpy as np

t = np.array([0.0, 0.5, 1.0, 1.5, 2.0])        # <- datos
y = np.array([5.0, 3.7, 2.8, 2.0, 1.5])        # <- y > 0
k, lnA = np.polyfit(t, np.log(y), 1)           # ln y = ln A + k t
print("A =", np.exp(lnA), " k =", k)
```

## Implementación manual
```python manual
import numpy as np

def ajuste_un_parametro(g, x, y):
    """alpha óptimo para y ≈ alpha * g(x)."""
    gx = g(np.asarray(x, float))
    return np.sum(gx * y) / np.sum(gx**2)
```

## Ejemplo ejecutable
```python ejemplo
rng = np.random.default_rng(2)
t = np.linspace(0.1, 3, 40)
v = 0.9 * t**(1/3) + rng.normal(0, 0.01, t.size)
alpha = ajuste_un_parametro(lambda s: s**(1/3), t, v)
print(f"alpha ≈ {alpha:.4f}  (real 0.9)")
print(f"a(t) = alpha/3 t^(-2/3) → a(1) ≈ {alpha/3:.4f};  x(t) = 3alpha/4 t^(4/3) → x(1) ≈ {3*alpha/4:.4f}")
```
```text salida
alpha ≈ 0.9001  (real 0.9)
a(t) = alpha/3 t^(-2/3) → a(1) ≈ 0.3000;  x(t) = 3alpha/4 t^(4/3) → x(1) ≈ 0.6751
```

## Adaptación
- Cambia el modelo `g`. Para exponencial/potencia, `np.polyfit(x_transformada, np.log(y), 1)`.

## Alternativas
- `scipy.optimize.curve_fit(modelo, x, y, p0=...)` (ajuste no lineal directo).

## Problemas frecuentes
- Olvidar deshacer el cambio ($A=e^{\ln A}$).
- Incluir término independiente cuando el modelo no lo tiene.
