---
id: derivar-interpolante
title: Derivar el interpolante (derivada fuera de los nodos)
tema: 3
bloque: Derivación
summary: Construye un polinomio o spline que pase por los datos y derívalo analíticamente; da f' y f'' en cualquier punto, también con nodos no equiespaciados.
chooseIf: Piden la derivada en un punto que NO es nodo (t = 1.25) o los nodos no son equiespaciados.
aliases: [derivar el interpolante, derivada del spline, derivada del polinomio interpolante, derivada entre nodos]
tags: [derivar, derivada, interpolacion, spline, polinomio, no equiespaciado, punto intermedio, velocidad, aceleracion]
keywords: [velocidad y aceleracion en un instante intermedio, derivada en t=1.25, derivada entre nodos, nodos no equiespaciados, derivada de la spline, polyder, tasa de cambio en un instante]
functions: [scipy.interpolate.CubicSpline, np.polyfit, np.polyder, np.polyval]
needs:
  - "Tabla (x_i, y_i) con pocos datos fiables"
conditions:
  - "Datos sin ruido apreciable"
  - "Pocos nodos si usas un polinomio global (si no, spline)"
solves:
  - "Velocidad y aceleración en un instante que no es nodo"
  - "Derivadas con nodos no equiespaciados"
  - "dK/dt = m v a por regla de la cadena tras obtener v y a"
simpler: [df-centradas]
alternatives: [spline-cubico, lagrange, newton-diferencias-divididas]
related: [derivar-tabla, derivar-datos-ruido]
goals: [derivar, interpolar]
exams:
  - "Parcial 2 24-25 · Ej.1a-b (v y a en t = 1.25 s y dK/dt)"
  - "Parcial 3 24-25 · Ej.1d (aceleración en t = 1.1 s con polinomio de Newton)"
  - "Parcial 2 23-24 · Ej.1d (derivada con interpolante de 3 puntos en puntos medios)"
source: T3_6 §3 (DF a partir del polinomio interpolante) y §4 (nodos no equiespaciados); T3_4 (splines)
priority: 1
---
## Cuándo utilizarlo
- Derivada en un **instante intermedio** (no está en la tabla).
- Nodos **no equiespaciados**.
- Necesitas $v$ y $a$ en el mismo punto y luego combinarlos (energía, potencia…).

## Cuándo NO utilizarlo
- Datos con ruido: el interpolante sigue el ruido → ajusta.
- Polinomio global con muchos nodos equiespaciados: Runge; usa spline o un polinomio local de 3-4 puntos.

## Fórmula
Con un polinomio local por 3 puntos $(x_0,x_1,x_2)$ (Newton):
$p(x)=y_0+f[x_0,x_1](x-x_0)+f[x_0,x_1,x_2](x-x_0)(x-x_1)$ ⇒ $p'(x)=f[x_0,x_1]+f[x_0,x_1,x_2](2x-x_0-x_1)$, $\;p''=2f[x_0,x_1,x_2]$.

## Código mínimo
```python minimo
import numpy as np
from scipy.interpolate import CubicSpline

t = np.array([0.0, 0.5, 1.0, 1.5, 2.0, 2.5])             # <- tiempos
x = 0.5*t**3 - 2*t**2 + 3*t + 10                          # <- posiciones
s = CubicSpline(t, x)                                     # por defecto bc_type='not-a-knot'
t0 = 1.25                                                 # <- instante pedido
print("v =", s(t0, 1), " a =", s(t0, 2))                 # 1ª y 2ª derivada
```

## Implementación manual
```python manual
import numpy as np

def derivadas_polinomio_local(x, y, x0, k=4):
    """v y a en x0 con el polinomio interpolante de los k nodos más cercanos."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    idx = np.sort(np.argsort(np.abs(x - x0))[:k])
    coef = np.polyfit(x[idx], y[idx], k - 1)        # interpolante: grado k-1 con k puntos
    d1, d2 = np.polyder(coef, 1), np.polyder(coef, 2)
    return np.polyval(d1, x0), np.polyval(d2, x0)
```

## Ejemplo ejecutable
```python ejemplo
from scipy.interpolate import CubicSpline
t = np.array([0.0, 0.5, 1.0, 1.5, 2.0, 2.5])
x = 0.5*t**3 - 2*t**2 + 3*t + 10
t0 = 1.25
v_ex, a_ex = 1.5*t0**2 - 4*t0 + 3, 3*t0 - 4
v4, a4 = derivadas_polinomio_local(t, x, t0, k=4)
s = CubicSpline(t, x)
print(f"exacta     : v={v_ex:.5f}  a={a_ex:.5f}")
print(f"polinomio 4: v={v4:.5f}  a={a4:.5f}")
print(f"spline     : v={float(s(t0, 1)):.5f}  a={float(s(t0, 2)):.5f}")
m = 2.0
print(f"dK/dt = m·v·a ≈ {m * v4 * a4:.5f}")
```
```text salida
exacta     : v=0.34375  a=-0.25000
polinomio 4: v=0.34375  a=-0.25000
spline     : v=0.34375  a=-0.25000
dK/dt = m·v·a ≈ -0.17188
```
Con datos que vienen de una cúbica ambos métodos son exactos (el spline *not-a-knot* reproduce cúbicas). Con datos reales los resultados diferirán: justifica la elección (pocos nodos locales frente a spline global).

## Adaptación
- Cambia `t`, `x`, `t0`. `k` = nº de nodos del polinomio local (3 o 4 suele bastar).
- Para el spline, `bc_type='natural'` si el enunciado lo pide.
- Regla de la cadena: $\frac{dK}{dt}=m\,v\,\frac{dv}{dt}=m\,v\,a$.

## Alternativas
- DF sobre los nodos e interpolar las derivadas (menos preciso).
- `scipy.interpolate.lagrange(xs, ys).deriv()`.

## Problemas frecuentes
- Usar todos los nodos en un polinomio de grado alto (oscila).
- Confundir el grado: con k puntos el interpolante tiene grado k-1.
- `s(t0, 1)` devuelve un array 0-d: usa `float(...)` al imprimir con formato.
