---
id: ajuste-cambio-variable
title: Ajuste con cambio de variable (polinomio en z = ln x, 1/x, √x, e^(−t)…)
tema: 3
bloque: Ajuste
summary: Si el modelo es a + b·h(x) + c·h(x)² + … con una misma función h, define z = h(x) y ajusta un polinomio en z con np.polyfit(z, y, grado). Sigue siendo mínimos cuadrados lineales.
chooseIf: El enunciado da un modelo lineal en los parámetros cuyas funciones base son potencias de una misma transformación (ln x, 1/x, √x, e^(−t)…).
aliases: [cambio de variable, variable transformada, polinomio en ln x, polinomio en 1/x, transformacion de la variable independiente, modelo logaritmico]
tags: [ajustar, minimos cuadrados, cambio de variable, transformacion, logaritmo, modelo explicito, modelo lineal en parametros, polyfit]
keywords: [z = ln x, z = np.log(x), np.polyfit(z, y, 2), a + b ln x + c ln^2 x, a + b/x + c/x^2, a + b e^(-t), np.polyval(coef, np.log(t)), R(x) = a + b ln(x) + c (ln x)^2]
functions: [np.polyfit, np.polyval, np.log]
needs:
  - "Datos (x_i, y_i) y el modelo del enunciado"
  - "x > 0 si la transformación es ln x o √x; x ≠ 0 si es 1/x"
conditions:
  - "Todas las funciones base son potencias de la misma z = h(x)"
  - "Los parámetros multiplican a las funciones base (no están dentro de ellas)"
solves:
  - "Parámetros de modelos logarítmicos, inversos, exponenciales con exponente fijo…"
  - "Evaluar el modelo ajustado en nuevos puntos"
simpler: [regresion-lineal]
alternatives: [ajuste-combinacion-lineal, linealizacion]
related: [ajuste-polinomico, calidad-ajuste]
goals: [ajustar]
exams:
  - "Final enero 24-25 · Ej.2b (base 1, log x, log² x, log³ x)"
source: T3_5 (Ajuste de combinaciones lineales de funciones)
priority: 1
---
## Cuándo utilizarlo
- El modelo es un **polinomio en una función de x**: $R=a+b\ln x+c(\ln x)^2$, $y=a+b/x+c/x^2$, $T=a+b\,e^{-t}$.
- Es **lineal en los parámetros**: el cambio $z=h(x)$ no altera los datos $y$, así que el resultado es exactamente el de mínimos cuadrados del modelo original.

## Cuándo NO utilizarlo
- Funciones base distintas que no son potencias de la misma $z$ ($a\sin x+b\cos x$, $a+b\sqrt x+cx$): usa una columna por función y `np.linalg.lstsq` (ficha de combinación lineal).
- Parámetros dentro de las funciones ($a\,e^{bx}$, $a\cos(bx+1)$): linealización o ajuste no lineal.
- Faltan potencias intermedias ($a+b(\ln x)^3$): `polyfit` añadiría coeficientes que el modelo no tiene; usa `lstsq` con esas columnas.

## Fórmula
$z_i=h(x_i)$, $\;\min_{a,b,c}\sum_i\big(y_i-(a+bz_i+cz_i^2)\big)^2$. Es el ajuste polinómico de los puntos $(z_i,y_i)$.

## Código mínimo
```python minimo
import numpy as np

x = np.array([1.0, 2.0, 4.0, 8.0, 16.0])      # <- datos x
R = np.array([2.1, 2.9, 4.3, 6.4, 9.0])       # <- datos R
z = np.log(x)                                 # <- cambio de variable z = h(x)
coef = np.polyfit(z, R, 2)                    # <- grado del polinomio en z
c, b, a = coef                                # de mayor a menor grado
print(np.polyval(coef, np.log(3.0)))          # evaluar: transforma también el punto
```

## Implementación manual
```python manual
import numpy as np

def ajuste_en_z(x, y, h, grado):
    """Coeficientes [a, b, c, ...] de y ≈ a + b h(x) + c h(x)^2 + ..."""
    z = h(np.asarray(x, float))
    M = np.column_stack([z**k for k in range(grado + 1)])   # columnas 1, z, z^2, ...
    return np.linalg.solve(M.T @ M, M.T @ np.asarray(y, float))   # ecuaciones normales
```

## Ejemplo ejecutable
```python ejemplo
rng = np.random.default_rng(0)
x = np.linspace(1, 20, 25)
R = 1.5 + 0.8*np.log(x) + 0.3*np.log(x)**2 + rng.normal(0, 0.02, x.size)
c, b, a = np.polyfit(np.log(x), R, 2)
print(f"polyfit: a={a:.3f} b={b:.3f} c={c:.3f}   (reales 1.5, 0.8, 0.3)")
print("manual: ", np.round(ajuste_en_z(x, R, np.log, 2), 3))
print(f"R(10) ≈ {np.polyval([c, b, a], np.log(10)):.3f}")
```
```text salida
polyfit: a=1.511 b=0.782 c=0.305   (reales 1.5, 0.8, 0.3)
manual:  [1.511 0.782 0.305]
R(10) ≈ 4.929
```

## Adaptación
- Cambia `z`: `np.log(x)`, `1/x`, `np.sqrt(x)`, `np.exp(-t)`. El grado es la mayor potencia de $z$ del modelo.
- Para evaluar en un punto nuevo `t`, transforma el punto igual: `np.polyval(coef, np.log(t))`.
- Derivada respecto de $x$ (regla de la cadena): $R'(x)=(b+2c\ln x)\cdot\frac1x$.

## Alternativas
- `np.linalg.lstsq(np.column_stack([np.ones_like(z), z, z**2]), R, rcond=None)[0]` (mismo resultado, orden a, b, c).

## Problemas frecuentes
- Olvidar que `polyfit` devuelve los coeficientes **de mayor a menor grado** (`c, b, a`, no `a, b, c`).
- Evaluar con `np.polyval(coef, t)` sin transformar `t`.
- `np.log` es el logaritmo natural; si el enunciado usa logaritmo decimal, `np.log10`.
