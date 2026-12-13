---
id: integral-parte-positiva
title: Integral de la parte positiva ∫ max(f − u, 0) de datos (exceso sobre un umbral)
tema: 3
bloque: Integración
summary: Para ∫ max(f(x) − u, 0) dx con datos, añade los cruces del umbral como nodos, evalúa el exceso con el modelo del enunciado (lineal) y aplica el trapecio. No es un problema de optimización.
chooseIf: Piden integrar solo lo que una magnitud supera un umbral (exceso, parte positiva, max(·, 0)).
aliases: [parte positiva, exceso sobre un umbral, integral por encima de un umbral, max(f - u, 0), area por encima de un valor, integral del exceso]
tags: [integrar, trapecio, umbral, parte positiva, cruces, datos]
keywords: [np.maximum(y - u, 0), integral de max, area sobre el umbral, insertar los cruces como nodos, trapecio directo sobreestima, energia por encima del umbral]
functions: [np.maximum, np.trapezoid, np.interp]
needs:
  - "Datos (x_i, y_i), el umbral u y el modelo entre nodos (lineal si no dicen otra cosa)"
conditions:
  - "max(·, 0) es la parte positiva de cada valor: no se busca ningún máximo"
  - "Con variación lineal entre nodos, el resultado es exacto si los cruces se añaden como nodos"
solves:
  - "Exceso acumulado sobre un umbral"
  - "Diferencia frente al trapecio directo sobre max(y − u, 0)"
simpler: [trapecio]
alternatives: [trapecio]
related: [cruces-umbral, interpolacion-lineal]
goals: [integral-parte-positiva, integrar, cruce-umbral]
exams: []
source: T3 (integración numérica de datos)
priority: 1
---
## Cuándo utilizarlo
- Aparece $\int \max(f(x)-u,\,0)\,dx$, `np.maximum(y - u, 0)`, «parte positiva», «exceso sobre el umbral».
- Es una **integral**: $\max(a,0)$ es una operación entre valores, no un máximo de $f$.

## Cuándo NO utilizarlo
- Si piden el valor máximo de $f$ o dónde se alcanza, eso sí es optimización (otras fichas).

## Fórmula
$\max(g,0)$ con $g=f-u$ tiene esquinas en los cruces $g=0$. Con nodos $x_0<\dots<x_n$ **más** los cruces $c_j$, el integrando es lineal en cada subtramo:
$$E=\sum_k \frac{h_k}{2}\big(\max(g_k,0)+\max(g_{k+1},0)\big)$$
El trapecio directo (sin cruces) une $(x_k,0)$ con $(x_{k+1},g_{k+1}>0)$ y **sobreestima** cada tramo con cruce en $\tfrac12\,g_{k+1}\,(c-x_k)$.

## Código mínimo
```python minimo
import numpy as np

x = np.array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], float)              # <- abscisas
y = np.array([30, 38, 49, 60, 67, 70, 65, 57, 46, 38, 33], float)     # <- datos
u = 55.0                                                              # <- umbral
g = y - u
i = np.where(g[:-1] * g[1:] < 0)[0]
xc = x[i] - g[i] * (x[i+1] - x[i]) / (g[i+1] - g[i])       # cruces (interpolación lineal)
xn = np.sort(np.concatenate([x, xc]))                      # cruces añadidos como nodos
E = np.trapezoid(np.maximum(np.interp(xn, x, g), 0), xn)   # exceso positivo, trapecio
E_directo = np.trapezoid(np.maximum(g, 0), x)              # sin insertar los cruces
print(E, E_directo, E_directo - E)
```

## Implementación manual
```python manual
import numpy as np

def integral_parte_positiva(x, y, u):
    """∫ max(y - u, 0) con y lineal entre nodos: exacto (cruces añadidos como nodos)."""
    x, g = np.asarray(x, float), np.asarray(y, float) - u
    E = 0.0
    for k in range(len(x) - 1):
        a, b, h = g[k], g[k + 1], x[k + 1] - x[k]
        if a >= 0 and b >= 0:
            E += h * (a + b) / 2                # tramo entero por encima
        elif a * b < 0:
            c = h * a / (a - b)                 # distancia de x_k al cruce
            E += c * a / 2 if a > 0 else (h - c) * b / 2   # solo el triángulo positivo
    return E
```

## Ejemplo ejecutable
```python ejemplo
t = np.arange(11.0)
T = np.array([30, 38, 49, 60, 67, 70, 65, 57, 46, 38, 33], float)
E = integral_parte_positiva(t, T, 55)
Ed = np.trapezoid(np.maximum(T - 55, 0), t)
print(f"con cruces: {E:.8f}   trapecio directo: {Ed:.8f}   diferencia: {Ed - E:.8f}")
```
```text salida
con cruces: 41.81818182   trapecio directo: 44.00000000   diferencia: 2.18181818
```

## Adaptación
- Por debajo del umbral: $\int\max(u-f,0)$, cambia `g = u - y`.
- Con un spline como modelo: cruces con `CubicSpline(x, y - u).roots()`, y en cada tramo positivo `cs.integrate(a, b)` del spline de $g$.
- Si $f$ es una **fórmula**: raíces de $f-u$ con búsqueda incremental + `brentq`, y `quad(lambda x: f(x) - u, a, b)` solo en los tramos donde $f>u$.
- Si $x$ son tiempos, $E$ tiene unidades de (magnitud × tiempo).

## Alternativas
- Trapecio directo sobre `np.maximum(y - u, 0)`: más corto pero sobreestima en los tramos con cruce (comparación en la receta del exceso).

## Problemas frecuentes
- Tratar $\max(f-u,0)$ como «buscar el máximo» de $f$.
- Aplicar `np.max` (un número) en lugar de `np.maximum` (elemento a elemento).
- Olvidar los cruces: el trapecio directo da un valor mayor.
