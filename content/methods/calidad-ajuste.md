---
id: calidad-ajuste
title: Calidad del ajuste (R², residuos, outliers, validación, Ridge)
tema: 3
bloque: Ajuste
summary: R² = 1 − RSS/TSS mide la varianza explicada; mira residuos y outliers, usa validación cruzada para elegir el grado y Ridge para regularizar.
chooseIf: Te piden evaluar o comparar ajustes, elegir el grado, tratar outliers o justificar qué método de ajuste usar.
aliases: [r2, coeficiente de determinacion, residuos, outliers, validacion cruzada, ridge, sobreajuste]
tags: [ajustar, calidad, r2, residuos, outliers, validacion, ridge, eleccion de metodo]
keywords: [que metodo de ajuste usar, elegir el grado del polinomio, cuarteto de anscombe, punto aberrante, eliminar outliers, regresion ridge lambda, comparar ajustes, sobreajuste]
functions: [np.corrcoef, scipy.stats.linregress]
needs:
  - "Datos y predicciones del modelo"
conditions:
  - "Para validación cruzada: suficientes datos"
solves:
  - "Calcular R²"
  - "Detectar y justificar outliers"
  - "Elegir método o grado de forma razonada"
simpler: []
alternatives: [regresion-lineal, ajuste-polinomico]
related: [ajuste-no-lineal]
goals: [ajustar, comparar-metodos]
exams:
  - "Final junio 22-23 · Ej.3 (sugerir el método de ajuste para 4 datasets)"
source: T3_5 (Evaluación de la calidad de un ajuste, R², validación cruzada, Ridge); T3 Ejercicios 26-27 (Anscombe, outliers)
priority: 2
---
## Cuándo utilizarlo
- Justificar la elección de un ajuste, comparar modelos o detectar puntos aberrantes.

## Cuándo NO utilizarlo
- Como único criterio: un $R^2$ alto no garantiza un buen modelo (Anscombe). Mira siempre la gráfica y los residuos.

## Fórmula
$R^2=1-\dfrac{\sum(y_i-\hat y_i)^2}{\sum(y_i-\bar y)^2}$. Ridge: $b=\dfrac{\sum y_i(x_i-\bar x)}{\sum x_i(x_i-\bar x)+\lambda}$.
Guía rápida para elegir: pocos puntos exactos → interpolar; muchos y con ruido → ajustar; con $y'$ conocidas → Hermite; forma exponencial → linealizar; datos que oscilan → base trigonométrica.

## Código mínimo
```python minimo
import numpy as np

def r2(y, y_pred):
    y, y_pred = np.asarray(y), np.asarray(y_pred)
    return 1 - np.sum((y - y_pred)**2) / np.sum((y - np.mean(y))**2)

x = np.array([1, 2, 3, 4, 5.0]); y = np.array([2.1, 3.9, 6.2, 7.8, 10.1])   # <- datos
print(r2(y, np.polyval(np.polyfit(x, y, 1), x)))
```

## Implementación manual
```python manual
import numpy as np

def quitar_outliers(x, y, k=2.0):
    """Ajusta una recta, quita puntos con |residuo| > k·desviación típica y reajusta."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    c = np.polyfit(x, y, 1)
    res = y - np.polyval(c, x)
    m = np.abs(res) <= k * np.std(res)
    return np.polyfit(x[m], y[m], 1), x[~m]

def validacion_grado(x, y, grados, k=5, seed=0):
    """Error cuadrático medio de validación cruzada (k bloques) para cada grado."""
    rng = np.random.default_rng(seed)
    idx = rng.permutation(len(x)); bloques = np.array_split(idx, k)
    out = {}
    for g in grados:
        err = []
        for b in bloques:
            tr = np.setdiff1d(idx, b)
            c = np.polyfit(x[tr], y[tr], g)
            err.append(np.mean((y[b] - np.polyval(c, x[b]))**2))
        out[g] = float(np.mean(err))
    return out
```

## Ejemplo ejecutable
```python ejemplo
x3 = np.array([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5.0])        # tercer conjunto de Anscombe
y3 = np.array([7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73])
c, fuera = quitar_outliers(x3, y3)
print("outliers en x =", fuera, " recta sin ellos:", np.round(c, 3))
rng = np.random.default_rng(1)
x = np.linspace(0, 1, 40); y = np.sin(2*np.pi*x) + rng.normal(0, 0.2, 40)
ecm = validacion_grado(x, y, [1, 3, 5, 9])
print({g: round(v, 3) for g, v in ecm.items()})
```
```text salida
outliers en x = [13.]  recta sin ellos: [0.345 4.006]
{1: 0.277, 3: 0.05, 5: 0.045, 9: 0.08}
```

## Adaptación
- Ajusta `k` (umbral de outliers) y la lista de grados. Justifica en texto cualquier punto eliminado.

## Alternativas
- `scipy.stats.linregress(x, y).rvalue**2` para el $R^2$ de una recta.

## Problemas frecuentes
- Eliminar datos sin justificar.
- Elegir el grado que maximiza el $R^2$ de entrenamiento (siempre el mayor).
