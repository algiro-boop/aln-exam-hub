---
id: derivar-datos-ruido
title: Derivar datos con ruido (ajustar o suavizar y después derivar)
tema: 3
bloque: Derivación
summary: Derivar amplifica el ruido (se divide por h). Ajusta un modelo (global, por tramos o local) o suaviza, y deriva el modelo.
chooseIf: Los datos son experimentales y ruidosos o la función es «ruidosa/costosa» y piden derivadas.
aliases: [derivar con ruido, derivada de datos ruidosos, noisy derivation, suavizado, derivada robusta]
tags: [derivar, ruido, ajuste, suavizado, regresion, datos experimentales, mediana]
keywords: [datos con ruido, medidas ruidosas, aceleracion con ruido, derivada de datos experimentales, regresion local, pendiente de la recta de regresion, suavizar antes de derivar, mediana por subintervalo]
functions: [np.polyfit, np.polyder, np.polyval, scipy.stats.linregress, np.median]
needs:
  - "Datos (x_i, y_i) ruidosos, idealmente muchos"
conditions:
  - "Hay una tendencia suave bajo el ruido"
solves:
  - "Derivada fiable de datos ruidosos"
  - "Comparar DF directas frente a ajuste + derivada"
  - "Aceleración de datos de velocidad ruidosos"
simpler: [derivar-tabla]
alternatives: [ajuste-polinomico, ajuste-combinacion-lineal, ajuste-por-tramos]
related: [integrar-datos-ruido, df-centradas]
goals: [derivar]
exams:
  - "Parcial 2 22-23 · Ej.1c (noisy_derivation reutilizando rectas por tramos)"
  - "Final enero 24-25 · Ej.2 (medianas + DF frente a ajuste por mínimos cuadrados y derivada analítica)"
  - "Parcial 3 24-25 · Ej.1f-g (ajustar v=αt^(1/3) y derivar)"
source: T3_6 (error de las DF) + T3_5 (Ajuste); patrones de exámenes Parte 2
priority: 1
---
## Cuándo utilizarlo
- «Datos con ruido», «medidas experimentales», «función ruidosa» y piden **derivadas**.
- El enunciado propone ajustar rectas por tramos, medianas por subintervalos o un modelo y derivarlo.

## Cuándo NO utilizarlo
- Datos limpios y suaves: DF directas son más simples y precisas.
- Si el modelo elegido no representa la tendencia (sesgo): compara el $R^2$ o los residuos.

## Fórmula
Ajuste global: $y\approx p(x)=\sum a_k x^k$ ⇒ $y'(x)\approx p'(x)$.
Regresión local: pendiente de la recta ajustada en una ventana alrededor de $x_i$: $m_i=\dfrac{\sum (x_j-\bar x)(y_j-\bar y)}{\sum (x_j-\bar x)^2}$.
DF sobre datos con error $\delta$: error $\sim\delta/h$ → **cuanto menor $h$, peor**.

## Código mínimo
```python minimo
import numpy as np

rng = np.random.default_rng(0)
t = np.linspace(0, 5, 101)                         # <- tus datos
v = 2 * t**2 + rng.normal(0, 0.5, t.size)          # <- con ruido

coef = np.polyfit(t, v, 2)                         # <- grado del modelo
a = np.polyval(np.polyder(coef), 2.5)              # derivada del modelo en t=2.5
print(a)                                           # exacta: 4*2.5 = 10
```

## Implementación manual
```python manual
import numpy as np

def derivada_regresion_local(x, y, ventana=5):
    """Pendiente de la recta de mínimos cuadrados en una ventana centrada en cada nodo."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    k = ventana // 2
    d = np.zeros(len(x))
    for i in range(len(x)):
        a, b = max(0, i - k), min(len(x), i + k + 1)
        xs, ys = x[a:b], y[a:b]
        d[i] = np.sum((xs - xs.mean()) * (ys - ys.mean())) / np.sum((xs - xs.mean())**2)
    return d
```

## Ejemplo ejecutable
```python ejemplo
rng = np.random.default_rng(3)
t = np.linspace(0, 5, 101)
v = 2 * t**2 + rng.normal(0, 0.5, t.size)
exacta = 4 * t
d_df = np.gradient(v, t)                              # DF directas sobre el ruido
d_loc = derivada_regresion_local(t, v, ventana=11)
d_fit = np.polyval(np.polyder(np.polyfit(t, v, 2)), t)
for nombre, d in [("DF directas", d_df), ("regresión local", d_loc), ("ajuste grado 2", d_fit)]:
    print(f"{nombre:16s} error medio = {np.mean(np.abs(d - exacta)):.3f}")
```
```text salida
DF directas      error medio = 6.740
regresión local  error medio = 0.756
ajuste grado 2   error medio = 0.008
```

## Adaptación
- Elige el modelo con criterio físico (polinomio, potencia, combinación de funciones) o usa regresión local si no hay modelo.
- `ventana` mayor → más suave pero más sesgo en zonas curvas y en los bordes.

## Alternativas
- Suavizar (medias o medianas por bloques) y aplicar DF a los datos suavizados.
- `scipy.signal.savgol_filter(y, ventana, grado, deriv=1, delta=h)` (técnica adicional, no vista en clase).

## Problemas frecuentes
- Aplicar DF centradas a datos ruidosos con $h$ pequeño: el resultado es ruido.
- Interpolar exactamente datos ruidosos (Lagrange/spline) y derivar: oscilaciones.
- Olvidar justificar la elección del modelo y del tamaño de ventana.
