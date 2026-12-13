---
id: cruces-umbral
title: Todos los cruces de un umbral en datos tabulados
tema: 3
bloque: Raíces
summary: Recorre todos los tramos entre nodos, detecta los cambios de signo de y − u, interpola linealmente en cada uno y devuelve TODAS las soluciones (incluidos nodos exactos y tramos constantes en el umbral).
chooseIf: Datos (x_i, y_i) y piden todos los x donde y alcanza o cruza un valor u; los datos pueden subir y bajar (no monótonos).
aliases: [todos los cruces, cruces de un umbral, todos los instantes en que, cada vez que alcanza, cruce por un valor, raices de datos tabulados, todas las soluciones de datos]
tags: [raices, datos, umbral, cruces, interpolacion lineal, todas las soluciones, no monotono]
keywords: [cambio de signo en cada tramo, g = y - u, np.where(g[:-1]*g[1:] < 0), nodo exactamente igual al umbral, tramo constante en el umbral, sin duplicados, varia linealmente entre mediciones]
functions: [np.where, np.sign, np.interp]
needs:
  - "Datos (x_i, y_i) ordenados por x y el umbral u"
conditions:
  - "Entre nodos se supone variación lineal (si el enunciado da otro modelo, aplica ese modelo en cada tramo)"
solves:
  - "Todos los x con y(x) = u, no solo el primero"
  - "Intervalos en los que y está por encima o por debajo de u"
simpler: []
alternatives: [raiz-de-datos, interpolacion-inversa, busqueda-incremental]
related: [integral-parte-positiva, interpolacion-lineal]
goals: [cruce-umbral, todas-las-soluciones, raiz]
exams: []
source: T3 (interpolación lineal) y T5 (cambio de signo, búsqueda incremental)
priority: 1
---
## Cuándo utilizarlo
- Piden **todos** los instantes en que una magnitud medida alcanza un valor: puede cruzarlo varias veces (sube y baja).
- El enunciado dice que la magnitud **varía linealmente** entre mediciones: el cruce de cada tramo es exacto con interpolación lineal.

## Cuándo NO utilizarlo
- No uses **interpolación inversa global** $x(y)$ si los datos no son monótonos: $x(y)$ no es una función (a un mismo $y$ le corresponden varios $x$).
- Si te dan $f(x)$ como fórmula, usa una búsqueda incremental más bisección o Brent en cada tramo.

## Fórmula
En cada tramo con $g_k=y_k-u$ y $g_k\,g_{k+1}<0$:
$$x^*=x_k-g_k\,\frac{x_{k+1}-x_k}{g_{k+1}-g_k}$$
Si $g_k=0$, el propio nodo es solución. Si $g_k=g_{k+1}=0$, todo el tramo está en el umbral.

## Código mínimo
```python minimo
import numpy as np

x = np.array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], float)              # <- abscisas
y = np.array([30, 38, 49, 60, 67, 70, 65, 57, 46, 38, 33], float)     # <- datos
u = 55.0                                                              # <- umbral
g = y - u
i = np.where(g[:-1] * g[1:] < 0)[0]                         # TODOS los tramos con cambio de signo
cruces = x[i] - g[i] * (x[i+1] - x[i]) / (g[i+1] - g[i])    # interpolación lineal en cada tramo
cruces = np.sort(np.concatenate([cruces, x[g == 0]]))       # + nodos que valen exactamente u
print(cruces)
```

## Implementación manual
```python manual
import numpy as np

def cruces_umbral(x, y, u):
    """Todos los x donde el interpolante lineal de (x, y) vale u.
    Devuelve (puntos, tramos): tramos = intervalos [a, b] con y == u en todo el tramo."""
    x, g = np.asarray(x, float), np.asarray(y, float) - u
    puntos, tramos = [], []
    for k in range(len(x) - 1):
        a, b = g[k], g[k + 1]
        if a == 0 and b == 0:
            tramos.append((float(x[k]), float(x[k + 1])))   # tramo entero en el umbral
        elif a == 0:
            puntos.append(x[k])                             # nodo exacto
        elif a * b < 0:
            puntos.append(x[k] - a * (x[k + 1] - x[k]) / (b - a))
    if g[-1] == 0:
        puntos.append(x[-1])
    unidos = []                                             # une tramos consecutivos
    for a, b in tramos:
        if unidos and unidos[-1][1] == a:
            unidos[-1] = (unidos[-1][0], b)
        else:
            unidos.append((a, b))
    # sin duplicados ni puntos que ya están dentro de un tramo
    puntos = sorted({float(p) for p in puntos if not any(a <= p <= b for a, b in unidos)})
    return puntos, unidos
```

## Ejemplo ejecutable
```python ejemplo
t = np.arange(11.0)
T = np.array([30, 38, 49, 60, 67, 70, 65, 57, 46, 38, 33], float)
p, _ = cruces_umbral(t, T, 55)
print("cruces:", np.round(p, 8))
print("nodos exactos:", cruces_umbral([0, 1, 2, 3, 4], [50, 55, 60, 55, 50], 55))
print("tramo constante:", cruces_umbral([0, 1, 2, 3, 4, 5], [50, 55, 55, 55, 50, 55], 55))
```
```text salida
cruces: [2.54545455 7.18181818]
nodos exactos: ([1.0, 3.0], [])
tramo constante: ([5.0], [(1.0, 3.0)])
```

## Adaptación
- Si solo cuentan los cruces **estrictos** (y pasa de un lado a otro), quita los nodos en los que $y$ toca $u$ sin cambiar de lado.
- Para saber **dónde está por encima**: entre dos cruces consecutivos, mira el signo de $g$ en un nodo intermedio.
- Con otro modelo entre nodos (spline): `CubicSpline(x, y - u).roots()` devuelve todas las raíces del spline.

## Alternativas
- Primer cruce solamente: receta «¿Cuándo alcanza un valor?».
- Función conocida (fórmula): búsqueda incremental + `brentq` en cada tramo.

## Problemas frecuentes
- Quedarse con `np.where(...)[0][0]`: solo da el **primer** cruce.
- Contar dos veces un nodo que vale exactamente $u$ (cierra un tramo y abre el siguiente).
- Usar interpolación inversa $x(y)$ con datos que suben y bajan.
