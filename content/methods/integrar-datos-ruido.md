---
id: integrar-datos-ruido
title: Integrar datos con ruido (ajustar y después integrar)
tema: 3
bloque: Integración
summary: Con datos ruidosos, ajusta un modelo (global o una recta por tramo) y suma el área bajo el modelo en lugar de unir puntos.
chooseIf: Los datos son experimentales y ruidosos, o el enunciado propone ajustar rectas por subintervalos para integrar.
aliases: [integrar datos con ruido, integracion con ruido, regresion por tramos integral, ajustar e integrar]
tags: [integrar, ruido, ajuste, regresion, datos experimentales, tramos, area]
keywords: [datos ruidosos, medidas con ruido, espacio recorrido con ruido, integral de datos experimentales, recta de regresion en cada subintervalo, area bajo la recta, modelo ajustado]
functions: [scipy.stats.linregress, np.polyfit, np.polyint, np.polyval]
needs:
  - "Muchos datos (x_i, y_i) con ruido"
  - "Un modelo razonable (polinomio, potencia…) o el ancho h de los subintervalos"
conditions:
  - "Hay suficientes puntos por subintervalo para ajustar (≥ 2, mejor más)"
solves:
  - "Área o integral acumulada de datos experimentales"
  - "Comparar con el trapecio en bruto"
simpler: [trapecio]
alternatives: [trapecio, integral-acumulada, ajuste-por-tramos]
related: [derivar-datos-ruido, ajuste-polinomico, regresion-lineal]
goals: [integrar, ajustar]
exams:
  - "Parcial 2 22-23 · Ej.1 (rectas de regresión por subintervalo y áreas acumuladas)"
  - "Parcial 3 25-26 · Ej.1c (área de una señal en serrucho por tramos)"
  - "Parcial 3 24-25 · Ej.1f-h (ajustar v = α t^(1/3) y obtener x(t) analítica)"
source: T3_5 (Ajuste) + T3_7 (Integración); idea de los exámenes Parte 2
priority: 2
---
## Cuándo utilizarlo
- Datos **experimentales con ruido** (nube de puntos) y piden un área, distancia o integral.
- El enunciado sugiere ajustar un modelo ($v\approx\alpha t^{1/3}$, polinomio…) e integrarlo.

## Cuándo NO utilizarlo
- Datos limpios y suaves: el trapecio directo es más simple y exacto.
- Muy pocos puntos por tramo: la regresión no es fiable.

## Fórmula
Por tramos: en cada $[x_k, x_k+h]$ ajusta $y\approx m_k x+c_k$ y suma
$\int_{x_k}^{x_k+h}(m_kx+c_k)\,dx = \tfrac{h}{2}\big[\hat y(x_k)+\hat y(x_k+h)\big]$.
Global: ajusta $p(x)$ y usa $\int p = P(b)-P(a)$ con `np.polyint`.

## Código mínimo
```python minimo
import numpy as np

rng = np.random.default_rng(0)
x = np.linspace(0, 10, 200)                    # <- tus datos
y = 2 * x + 1 + rng.normal(0, 1.5, x.size)      # <- con ruido

coef = np.polyfit(x, y, 1)                      # <- grado del modelo
P = np.polyint(coef)                            # primitiva del polinomio
print(np.polyval(P, x[-1]) - np.polyval(P, x[0]))   # exacto sin ruido: 110
```

## Implementación manual
```python manual
import numpy as np
from scipy import stats

def area_por_tramos(x, y, h):
    """Ajusta una recta en cada subintervalo de ancho h y acumula el área."""
    x, y = np.asarray(x), np.asarray(y)
    bordes = np.arange(x.min(), x.max() + h / 2, h)
    areas = []
    for a, b in zip(bordes[:-1], bordes[1:]):
        m = (x >= a) & (x <= b)
        r = stats.linregress(x[m], y[m])
        ya, yb = r.intercept + r.slope * a, r.intercept + r.slope * b
        areas.append(0.5 * (b - a) * (ya + yb))
    return bordes[1:], np.cumsum(areas)          # área desde x0 hasta cada borde
```

## Ejemplo ejecutable
```python ejemplo
rng = np.random.default_rng(1)
x = np.linspace(0, 10, 201)
y = 3 + 0.5 * x + rng.normal(0, 1.0, x.size)    # exacta: ∫0^10 = 30 + 25 = 55
xb, area = area_por_tramos(x, y, h=2.0)
print("ajuste por tramos:", round(area[-1], 3))
print("trapecio en bruto:", round(float(np.trapezoid(y, x)), 3))
print("exacto           :", 55.0)
```
```text salida
ajuste por tramos: 54.467
trapecio en bruto: 54.3
exacto           : 55.0
```

Observa que para el **área total** el trapecio en bruto también es razonable: integrar promedia el ruido (T3_7, introducción). El ajuste aporta sobre todo un **modelo** reutilizable y es imprescindible si después hay que **derivar**.

## Adaptación
- Cambia el ancho `h` de los tramos: más ancho → más suavizado (y más sesgo si la curva no es recta).
- Si hay un modelo físico (p. ej. $v=\alpha t^{1/3}$), ajústalo y **integra analíticamente** ($x=\tfrac34\alpha t^{4/3}$).

## Alternativas
- Ajuste global (`np.polyfit` + `np.polyint`).
- Trapecio sobre datos suavizados (medias por bloques).

## Problemas frecuentes
- Integrar ruido con splines o polinomios interpolantes de grado alto: oscilan.
- Tramos sin puntos (o con 1): `linregress` falla; ajusta `h`.
- Olvidar acumular: `area_y[i]` debe ser el área desde el inicio, no la del tramo.
