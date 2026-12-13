---
id: orden-convergencia
title: Orden de convergencia (estimación numérica)
tema: 5
bloque: Raíces
summary: Estima p con los pasos Δx_n = x_{n+1} − x_n o con los errores e_n si conoces la raíz: p ≈ log|e_{n+1}/e_n| / log|e_n/e_{n−1}|. Lineal → ρ = |e_{n+1}|/|e_n| constante.
chooseIf: Piden estimar o comparar el orden/la velocidad de convergencia de un método iterativo.
aliases: [orden de convergencia, velocidad de convergencia, convergencia lineal, convergencia cuadratica, estimar p, razon de convergencia]
tags: [raices, convergencia, orden, analisis, comparar metodos, semilogaritmica]
keywords: [p ≈ log|dx_n+1| / log|dx_n|, estima el orden de convergencia, cuantas cifras se ganan por iteracion, grafica semilogaritmica del error, rho = |e_n+1|/|e_n|, lineal cuadratica superlineal, ultimas iteraciones]
functions: [np.log, np.diff, plt.semilogy]
needs:
  - "Historial de iteraciones (y la raíz exacta si se tiene)"
conditions:
  - "Usar iteraciones intermedias, antes de llegar al redondeo"
solves:
  - "Estimar p y ρ"
  - "Comparar métodos"
simpler: []
alternatives: []
related: [newton-raphson, secante, biseccion, newton-raices-multiples, criterios-parada]
goals: [convergencia, error]
exams:
  - "Final enero 25-26 · Ej.2 (estimar p con la fórmula de los pasos)"
  - "Simulacro parcial 1 2026-27 · Ej.2 (orden del método con gamma)"
  - "Final junio 25-26 · Ej.4a (razón ρ en raíz triple)"
source: T5 Búsqueda de raíces (orden de convergencia)
priority: 1
---
## Cuándo utilizarlo
- «Estima numéricamente el orden de convergencia», «¿es lineal o cuadrática?», «compara la velocidad».

## Cuándo NO utilizarlo
- Con las primeras iteraciones (aún lejos) o las últimas (dominadas por el redondeo): da valores sin sentido.

## Fórmula
Con raíz conocida: $p\approx\dfrac{\log|e_{n+1}/e_n|}{\log|e_n/e_{n-1}|}$. Sin raíz: igual con $\Delta x_n=x_{n+1}-x_n$.
Versión simplificada usada en examen: $p\approx\dfrac{\log|\Delta x_{n+1}|}{\log|\Delta x_n|}$ (válida cuando los pasos ya son pequeños).
Valores de referencia: bisección 1 (ρ=½), regula falsi 1, secante 1.618, Müller 1.84, Newton 2, Halley 3.

## Código mínimo
```python minimo
import numpy as np

hist = [2.0, 2.1, 2.094568, 2.0945514817, 2.0945514815423265]   # <- iteraciones
dx = np.abs(np.diff(hist))
p = np.log(dx[2:] / dx[1:-1]) / np.log(dx[1:-1] / dx[:-2])
print(p)
```

## Implementación manual
```python manual
import numpy as np

def estimar_orden(hist, raiz=None):
    """Lista de estimaciones de p. Con raiz usa errores; sin ella, pasos."""
    h = np.asarray(hist, float)
    e = np.abs(h - raiz) if raiz is not None else np.abs(np.diff(h))
    e = e[e > 0]
    return np.log(e[2:] / e[1:-1]) / np.log(e[1:-1] / e[:-2])

def razon_lineal(hist, raiz):
    e = np.abs(np.asarray(hist, float) - raiz)
    e = e[e > 0]
    return e[1:] / e[:-1]
```

## Ejemplo ejecutable
```python ejemplo
f, df = (lambda x: x**3 - 2*x - 5), (lambda x: 3*x**2 - 2)
x, hn = 3.0, [3.0]
for _ in range(6):
    x = x - f(x) / df(x); hn.append(x)
print("Newton  p ≈", np.round(estimar_orden(hn)[:3], 2))
a, b, hb = 2.0, 3.0, []                 # bisección sobre otra raíz para comparar
g = lambda x: x**2 - 7
for _ in range(25):
    m = (a + b) / 2; hb.append(m)
    a, b = (a, m) if g(a) * g(m) < 0 else (m, b)
e = np.abs(np.array(hb) - 7**0.5)
print("Bisección: ρ medio geométrico ≈", round(float((e[20] / e[0])**(1 / 20)), 3), "(cocientes sueltos oscilan)")
```
```text salida
Newton  p ≈ [1.96 2.02 2.  ]
Bisección: ρ medio geométrico ≈ 0.504 (cocientes sueltos oscilan)
```

## Adaptación
- Pasa el historial de tu método. Si piden «en las últimas iteraciones», elige las previas a que el paso llegue a ~1e-15.
- Dibuja `plt.semilogy(errores)`: recta ⇒ lineal; curva que cae cada vez más rápido ⇒ superlineal.

## Alternativas
- Ajuste lineal de $\log e_{n+1}$ frente a $\log e_n$ (pendiente = $p$).

## Problemas frecuentes
- Incluir pasos nulos (log de 0) o en el nivel de ruido de máquina.
- Bisección: el error real no baja monótonamente; usa el ancho del intervalo.
