---
id: ajuste-por-tramos
title: Ajuste por tramos y datos con saltos (segmentar, promediar, ajustar)
tema: 3
bloque: Ajuste
summary: Divide el dominio (por subintervalos fijos o detectando saltos con np.diff) y trata cada tramo por separado; también sirve para reducir datos promediando por subintervalo.
chooseIf: Datos con discontinuidades (serrucho, reinicios), o muchísimos datos ruidosos que conviene reducir a puntos promedio.
aliases: [ajuste por tramos, segmentacion, detectar saltos, discontinuidades, serrucho, datos promediados, base de datos reducida]
tags: [ajustar, tramos, discontinuidad, saltos, ruido, promedio, segmentar, regresion por tramos]
keywords: [detectar automaticamente las discontinuidades, dividir los datos en segmentos, pendiente de cada segmento, señal tipo serrucho, puntos promedio por subintervalo, x_red y_red, interpolar puntos promedio, mediana por subintervalo]
functions: [np.diff, np.where, np.split, np.polyfit, np.mean, np.median]
needs:
  - "Datos (x_i, y_i) ordenados"
conditions:
  - "Los saltos son mucho mayores que el ruido (umbral claro)"
solves:
  - "Detectar discontinuidades y segmentar"
  - "Pendiente y área por segmento"
  - "Reducir datos promediando por subintervalos"
simpler: []
alternatives: [integrar-datos-ruido, regresion-lineal]
related: [interpolacion-lineal, derivar-datos-ruido]
goals: [ajustar]
exams:
  - "Parcial 3 25-26 · Ej.1 (señal en serrucho: segmentos, pendientes y área)"
  - "Final enero 23-24 · Ej.1c (simplified_interpolation con medias por subintervalo)"
  - "Final enero 24-25 · Ej.2a (medianas por subintervalo antes de derivar)"
source: T3_4 y T3_5 (interpolación a trozos y ajuste); patrón de los exámenes Parte 2
priority: 2
---
## Cuándo utilizarlo
- Señales con **saltos** (serrucho, reinicios de contador): un spline global oscila en el salto.
- Muchos datos ruidosos: sustitúyelos por la media (o mediana) de cada subintervalo antes de interpolar o derivar.

## Cuándo NO utilizarlo
- Datos suaves sin saltos: un ajuste global es más simple.

## Fórmula
Saltos: índices $i$ con $|y_{i+1}-y_i|>\tau$ (p. ej. $\tau$ = varias veces la mediana de $|\Delta y|$).
Datos reducidos: $\bar x_k$ = centro del subintervalo $k$, $\bar y_k$ = media de las $y_i$ que caen en él.

## Código mínimo
```python minimo
import numpy as np

x = np.linspace(0, 11.9, 120)                                 # <- datos
y = 2 * (x % 4) + np.random.default_rng(0).normal(0, 0.1, x.size)   # <- serrucho
dy = np.diff(y)
saltos = np.where(np.abs(dy) > 5 * np.median(np.abs(dy)))[0]  # <- umbral
segs_x, segs_y = np.split(x, saltos + 1), np.split(y, saltos + 1)
print([round(float(np.polyfit(sx, sy, 1)[0]), 3) for sx, sy in zip(segs_x, segs_y)])   # pendientes
```

## Implementación manual
```python manual
import numpy as np

def segmentar(x, y, factor=5.0):
    dy = np.diff(y)
    saltos = np.where(np.abs(dy) > factor * np.median(np.abs(dy)))[0]
    return np.split(x, saltos + 1), np.split(y, saltos + 1)

def area_por_segmentos(x, y, factor=5.0):
    """Integra la recta ajustada de cada segmento desde su primer nodo hasta el
    primer nodo del segmento siguiente (ahí está el salto, con error ≤ h)."""
    segs_x, segs_y = segmentar(x, y, factor)
    fines = [s[0] for s in segs_x[1:]] + [segs_x[-1][-1]]
    total = 0.0
    for sx, sy, b in zip(segs_x, segs_y, fines):
        m, c = np.polyfit(sx, sy, 1)
        a = sx[0]
        total += m * (b**2 - a**2) / 2 + c * (b - a)
    return total

def datos_reducidos(x, y, n):
    """Centro de cada uno de n subintervalos y media de las y que caen en él."""
    bordes = np.linspace(min(x), max(x), n + 1)
    xr, yr = [], []
    for a, b in zip(bordes[:-1], bordes[1:]):
        m = (x >= a) & ((x < b) | (b == bordes[-1]))
        if m.any():
            xr.append((a + b) / 2); yr.append(np.mean(y[m]))
    return np.array(xr), np.array(yr)
```

## Ejemplo ejecutable
```python ejemplo
rng = np.random.default_rng(0)
x = np.linspace(0, 11.9, 120)                     # h = 0.1
y = 2 * (x % 4) + rng.normal(0, 0.1, x.size)
sx, sy = segmentar(x, y)
print("segmentos:", len(sx), " pendientes:", [round(float(np.polyfit(a, b, 1)[0]), 2) for a, b in zip(sx, sy)])
print("área por segmentos:", round(area_por_segmentos(x, y), 3), " trapecio en bruto:", round(float(np.trapezoid(y, x)), 3))
xr, yr = datos_reducidos(x, y, 6)
print("datos reducidos:", np.round(xr, 1), np.round(yr, 2))
```
```text salida
segmentos: 3  pendientes: [2.01, 1.99, 2.01]
área por segmentos: 47.307  trapecio en bruto: 46.501
datos reducidos: [ 1.   3.   5.   6.9  8.9 10.9] [1.88 5.91 1.94 5.92 1.89 5.91]
```
El área exacta de la señal sin ruido en $[0,11.9]$ es $2\cdot16+\int_0^{3.9}2x\,dx=47.21$. El trapecio en bruto **une con una recta** el último punto antes de cada caída con el primero después, así que en cada salto pierde ≈0.4 (subestima); integrando la recta de cada segmento hasta el inicio del siguiente se evita ese error.

## Adaptación
- Ajusta el `factor` del umbral según el ruido; dibuja `np.diff(y)` para elegirlo.
- Dentro de cada segmento puedes usar recta, polinomio o trapecio.

## Alternativas
- Medianas en lugar de medias si hay outliers (`np.median`).

## Problemas frecuentes
- Umbral demasiado bajo: el ruido se detecta como salto.
- Tramos con muy pocos puntos para ajustar.
- Interpolar todo con un único spline cuando hay saltos (oscilaciones de Gibbs/Runge).
