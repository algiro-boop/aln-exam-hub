---
id: extremo-polinomio-ajustado
title: Máximo o mínimo de un polinomio ajustado (vértice de la parábola)
tema: 5
bloque: Optimización
summary: Si el modelo es un polinomio (p. ej. tras np.polyfit), su extremo se obtiene analíticamente; en una parábola a x² + b x + c el vértice es x* = −b/(2a). Comprueba la concavidad y el intervalo, y compara con los extremos del intervalo.
chooseIf: Has ajustado (o te dan) un polinomio y piden su máximo o mínimo; no hace falta Newton ni sección áurea.
aliases: [vertice de la parabola, maximo de la parabola ajustada, minimo de un polinomio, extremo del ajuste, maximo del modelo, -b/(2a)]
tags: [optimizacion, parabola, polinomio, vertice, polyfit, maximo, minimo]
keywords: [x* = -b/(2a), np.polyder, np.roots, concavidad a < 0, maximo en el intervalo, comparar con los extremos del intervalo, np.polyval]
functions: [np.polyfit, np.polyval, np.polyder, np.roots]
needs:
  - "Coeficientes del polinomio (orden de np.polyfit: de mayor a menor grado)"
  - "Intervalo en el que se busca el extremo"
conditions:
  - "Parábola: máximo si a < 0, mínimo si a > 0"
  - "El vértice solo vale si está dentro del intervalo; si no, el extremo está en un borde"
solves:
  - "Máximo/mínimo de un ajuste polinómico y dónde se alcanza"
simpler: []
alternatives: [newton-optimizacion, seccion-aurea]
related: [ajuste-polinomico]
goals: [extremo-funcion]
exams: []
source: T5 (optimización) y T3 (ajuste polinómico)
priority: 2
---
## Cuándo utilizarlo
- El modelo es un **polinomio** (ajustado con `np.polyfit` o dado): su derivada también lo es y sus raíces se calculan directamente.
- Parábola: el vértice $x^*=-b/(2a)$ es exacto; no hace falta iterar.

## Cuándo NO utilizarlo
- Función general sin forma polinómica: Newton sobre $f'$, sección áurea o interpolación parabólica.
- Máximo de **unos datos** sin modelo: `np.argmax(y)` o la receta de óptimo de datos discretos.

## Fórmula
$p(x)=ax^2+bx+c$: $p'(x^*)=0\Rightarrow x^*=-\dfrac{b}{2a}$; máximo si $a<0$.
Grado mayor: candidatos = raíces reales de $p'$ dentro de $[x_a,x_b]$ más los extremos $x_a$, $x_b$.

## Código mínimo
```python minimo
import numpy as np

x = np.array([3, 4, 5, 6, 7], float)          # <- datos (ya filtrados al intervalo)
y = np.array([60, 67, 70, 65, 57], float)     # <- valores
a, b, c = np.polyfit(x, y, 2)                 # y ≈ a x² + b x + c
xv = -b / (2*a)                               # vértice
print("máximo" if a < 0 else "mínimo", xv, np.polyval([a, b, c], xv))
```

## Implementación manual
```python manual
import numpy as np

def extremo_polinomio(coef, xa, xb, buscar="max"):
    """Extremo de un polinomio (coeficientes de polyfit) en [xa, xb]:
    raíces reales de p' dentro del intervalo + los dos extremos."""
    crit = [r.real for r in np.roots(np.polyder(coef)) if abs(r.imag) < 1e-12 and xa <= r.real <= xb]
    cand = np.array(crit + [xa, xb], float)
    vals = np.polyval(coef, cand)
    k = np.argmax(vals) if buscar == "max" else np.argmin(vals)
    return cand[k], vals[k]
```

## Ejemplo ejecutable
```python ejemplo
coef = np.polyfit([3, 4, 5, 6, 7], [60, 67, 70, 65, 57], 2)
xs, ys = extremo_polinomio(coef, 3, 7)
print(f"x* = {xs:.6f}   p(x*) = {ys:.6f}   a = {coef[0]:.4f} (< 0: máximo)")
xb, yb = extremo_polinomio(coef, 5, 7)
print(f"en [5, 7] el vértice queda fuera → máximo en el borde x = {xb:.1f}, p = {yb:.6f}")
```
```text salida
x* = 4.852632   p(x*) = 69.287519   a = -2.7143 (< 0: máximo)
en [5, 7] el vértice queda fuera → máximo en el borde x = 5.0, p = 69.228571
```

## Adaptación
- Grado 3 o más: usa `extremo_polinomio` (raíces de `np.polyder(coef)`).
- Mínimo: `buscar="min"`.

## Alternativas
- Newton sobre $p'$ (innecesario para una parábola; útil si el modelo no es polinómico).

## Problemas frecuentes
- Usar el vértice sin comprobar que está dentro del intervalo pedido.
- Confundir el orden de los coeficientes: `np.polyfit` devuelve `[a, b, c]` de mayor a menor grado.
- Dar el máximo de los **datos** (`max(y)`) cuando piden el del **ajuste**.
