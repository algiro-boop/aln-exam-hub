---
id: ajuste-polinomico
title: Ajuste polinómico por mínimos cuadrados
tema: 3
bloque: Ajuste
summary: Polinomio de grado m (mucho menor que el nº de datos) que minimiza el error cuadrático; resuelve las ecuaciones normales o usa np.polyfit.
chooseIf: Datos con ruido y tendencia curva sin un modelo físico claro.
aliases: [ajuste polinomico, regresion polinomica, polyfit, poly_fit, polinomio de minimos cuadrados]
tags: [ajustar, polinomio, ruido, minimos cuadrados, ecuaciones normales, grado, tendencia]
keywords: [ajustar polinomio de grado m, datos con ruido curva, ecuaciones normales, np.polyfit, sobreajuste, elegir el grado, expresion analitica de los datos]
functions: [np.polyfit, np.polyval, np.polyder, np.polyint, np.linalg.solve]
needs:
  - "Datos (x_i, y_i), muchos más que m+1"
conditions:
  - "Grado bajo (1-4) para evitar sobreajuste y mal condicionamiento"
solves:
  - "Expresión analítica de datos ruidosos"
  - "Derivar o integrar el modelo"
  - "Comparar grados con R² o validación"
simpler: [regresion-lineal]
alternatives: [ajuste-combinacion-lineal, linealizacion, regresion-lineal]
related: [calidad-ajuste, derivar-datos-ruido, integrar-datos-ruido]
goals: [ajustar]
exams:
  - "Final enero 23-24 · Ej.1b (¿qué método para 200 datos? ajuste)"
  - "Final junio 22-23 · Ej.3 (elegir método de ajuste por dataset)"
source: T3_5 (Ajuste polinomial; poly_fit() con ecuaciones normales)
priority: 1
---
## Cuándo utilizarlo
- Muchos datos ruidosos con tendencia curva y sin modelo físico.
- Necesitas una expresión analítica para derivarla o integrarla.

## Cuándo NO utilizarlo
- Pocos datos exactos: interpola.
- Hay un modelo físico (exponencial, potencia, senoidal): ajústalo directamente.
- Grado alto: sobreajuste y ecuaciones normales mal condicionadas.

## Fórmula
Minimizar $S=\sum_i\big(y_i-\sum_{j=0}^m a_jx_i^j\big)^2$ ⇒ ecuaciones normales
$$\sum_{j=0}^m\Big(\sum_i x_i^{j+k}\Big)a_j=\sum_i x_i^k y_i,\quad k=0..m$$

## Código mínimo
```python minimo
import numpy as np

x = np.linspace(0, 3, 30)                                          # <- datos
y = 1 - 2*x + 0.5*x**2 + np.random.default_rng(0).normal(0, 0.1, 30)
coef = np.polyfit(x, y, 2)          # <- grado m; coef de mayor a menor grado
print(coef, np.polyval(coef, 1.5))
```

## Implementación manual
```python manual
import numpy as np

def poly_fit(x, y, m):
    """Coeficientes a_0..a_m (de menor a mayor grado) por ecuaciones normales."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    A = np.array([[np.sum(x**(j + k)) for j in range(m + 1)] for k in range(m + 1)])
    b = np.array([np.sum(x**k * y) for k in range(m + 1)])
    return np.linalg.solve(A, b)
```

## Ejemplo ejecutable
```python ejemplo
rng = np.random.default_rng(0)
x = np.linspace(0, 3, 30)
y = 1 - 2*x + 0.5*x**2 + rng.normal(0, 0.1, 30)
a = poly_fit(x, y, 2)
print("manual  (a0,a1,a2):", np.round(a, 3))
print("polyfit (a2,a1,a0):", np.round(np.polyfit(x, y, 2), 3))
```
```text salida
manual  (a0,a1,a2): [ 1.022 -2.064  0.52 ]
polyfit (a2,a1,a0): [ 0.52  -2.064  1.022]
```

## Adaptación
- Cambia `x`, `y` y el grado `m`. Evalúa con `np.polyval(coef, x)`; deriva con `np.polyder`; integra con `np.polyint`.

## Alternativas
- `np.polynomial.Polynomial.fit` (mejor condicionado, escala internamente).
- Combinación lineal de funciones si sospechas otra forma.

## Problemas frecuentes
- Orden de coeficientes: `polyfit` devuelve de **mayor a menor** grado; `poly_fit` manual, de menor a mayor.
- Elegir el grado por el $R^2$ de entrenamiento (siempre sube): usa validación o el sentido físico.
