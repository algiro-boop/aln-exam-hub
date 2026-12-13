---
id: truncamiento-redondeo
title: Error de truncamiento frente a redondeo (h óptimo)
tema: 2
bloque: Errores
summary: En diferencias finitas el error total ≈ C·h^p (truncamiento) + ε|f|/h (redondeo). Al reducir h primero baja y luego sube; el h óptimo equilibra ambos (~√ε para adelantadas, ~ε^(1/3) para centradas).
chooseIf: Piden el h óptimo, explicar por qué reducir h empeora el resultado, o una gráfica log-log del error frente a h.
aliases: [truncamiento y redondeo, h optimo, paso optimo, error total, compromiso truncamiento redondeo]
tags: [errores, truncamiento, redondeo, diferencias finitas, h optimo, log-log]
keywords: [elegir h, error disminuye y luego aumenta, grafica loglog error frente a h, h optimo sqrt(eps), eps^(1/3), error de truncamiento de taylor, error de redondeo eps/h]
functions: [np.logspace, plt.loglog]
needs:
  - "Una fórmula de DF y la derivada exacta (para medir el error)"
conditions:
  - "f suave"
solves:
  - "h óptimo teórico y experimental"
  - "Explicar la forma en V del error"
simpler: []
alternatives: []
related: [df-centradas, df-adelantadas-atrasadas, richardson, epsilon-maquina, propagacion-errores]
goals: [error, coma-flotante]
exams:
  - "Primer parcial 24-25 · Ej.2 (truncamiento, redondeo y elección de h)"
  - "Primer parcial 22-23 · Ej.2 (minimizar el error relativo en f'(0) con un parámetro)"
source: T2_1 + T3_6 Derivación numérica
priority: 1
---
## Cuándo utilizarlo
- «¿Qué valor de $h$ minimiza el error?», «¿por qué con $h=10^{-12}$ sale peor?».

## Cuándo NO utilizarlo
- Datos tabulados con $h$ fijo: no puedes elegir $h$ (usa orden más alto o Richardson).

## Fórmula
Adelantada: $E(h)\approx\frac{M}{2}h+\frac{2\varepsilon|f|}{h}$ ⇒ $h^*\approx2\sqrt{\varepsilon|f|/M}\sim10^{-8}$.
Centrada: $E(h)\approx\frac{M}{6}h^2+\frac{\varepsilon|f|}{h}$ ⇒ $h^*\approx(3\varepsilon|f|/M)^{1/3}\sim10^{-5}$.

## Código mínimo
```python minimo
import numpy as np

f, df, x0 = np.exp, np.exp, 1.0                     # <- función, derivada exacta, punto
h = np.logspace(-15, -1, 15)
e_ad = np.abs((f(x0 + h) - f(x0)) / h - df(x0))
e_ce = np.abs((f(x0 + h) - f(x0 - h)) / (2*h) - df(x0))
print("h óptimo adelantada:", h[np.argmin(e_ad)], " centrada:", h[np.argmin(e_ce)])
```

## Implementación manual
```python manual
import numpy as np

def barrido_h(formula, f, df, x0, h):
    """Error absoluto de una fórmula DF(f, x0, h) para cada h."""
    return np.array([abs(formula(f, x0, hi) - df(x0)) for hi in h])

adelantada = lambda f, x, h: (f(x + h) - f(x)) / h
centrada   = lambda f, x, h: (f(x + h) - f(x - h)) / (2 * h)
```

## Ejemplo ejecutable
```python ejemplo
h = np.logspace(-15, -1, 29)
for nombre, F in [("adelantada", adelantada), ("centrada", centrada)]:
    e = barrido_h(F, np.exp, np.exp, 1.0, h)
    i = np.argmin(e)
    print(f"{nombre:10s}: h* ≈ {h[i]:.0e}  error mínimo ≈ {e[i]:.1e}")
eps = np.finfo(float).eps
print(f"teoría: adelantada ~{np.sqrt(eps):.0e}, centrada ~{eps**(1/3):.0e}")
```
```text salida
adelantada: h* ≈ 1e-08  error mínimo ≈ 6.6e-09
centrada  : h* ≈ 3e-06  error mínimo ≈ 3.3e-11
teoría: adelantada ~1e-08, centrada ~6e-06
```

## Adaptación
- Cambia `f`, `df`, `x0` y la fórmula; dibuja con `plt.loglog(h, e)`: pendiente $p$ a la derecha (truncamiento), pendiente −1 a la izquierda (redondeo).

## Alternativas
- Richardson para ganar orden sin reducir $h$.

## Problemas frecuentes
- Pensar que $h$ más pequeño siempre es mejor.
