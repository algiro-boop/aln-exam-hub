---
id: runge-chebyshev
title: Fenómeno de Runge y nodos de Chebyshev
tema: 3
bloque: Interpolación
summary: Con muchos nodos equiespaciados el polinomio interpolante oscila en los bordes; los nodos de Chebyshev (más densos en los extremos) lo evitan.
chooseIf: Interpolas con muchos nodos y ves oscilaciones en los bordes, o te piden comparar nodos equiespaciados con Chebyshev.
aliases: [runge, fenomeno de runge, chebyshev, nodos de chebyshev, oscilaciones en los bordes]
tags: [interpolar, polinomio, oscilaciones, nodos, error maximo, convergencia]
keywords: [1/(1+25x^2), oscilaciones del polinomio, error maximo frente a n, nodos cos((2i+1)pi/(2n)), polinomio de grado alto, convergencia del polinomio interpolante]
functions: [np.cos, np.linspace]
needs:
  - "Una función f que puedas evaluar donde quieras (para elegir los nodos)"
conditions:
  - "Puedes elegir los nodos (con datos fijos no aplica)"
solves:
  - "Explicar oscilaciones del interpolante"
  - "Comparar error máximo equiespaciados vs Chebyshev"
simpler: [spline-cubico]
alternatives: [spline-cubico, hermite-a-trozos]
related: [lagrange, vandermonde]
goals: [interpolar, error]
exams:
  - "Parcial 1 25-26 · Ej.2 (f = 1/(1+25x²) con nodos equiespaciados y de Chebyshev)"
  - "Final junio 25-26 · Ej.2b (Hermite a trozos frente a polinomio global)"
source: T3_2 (Convergencia del polinomio interpolante; nodos de Chebyshev)
priority: 2
---
## Cuándo utilizarlo
- Explicar por qué un interpolante de grado alto **oscila** cerca de los extremos.
- Elegir nodos cuando puedes muestrear la función donde quieras.

## Cuándo NO utilizarlo
- Datos dados en nodos fijos: no puedes cambiar los nodos → usa splines o interpolación a trozos.

## Fórmula
Nodos de Chebyshev en $[-1,1]$: $x_i=\cos\!\Big(\dfrac{(2i+1)\pi}{2(n+1)}\Big)$, $i=0..n$. En $[a,b]$: $\tfrac{a+b}{2}+\tfrac{b-a}{2}x_i$.
Minimizan $\max|\prod(x-x_i)|$ del término de error.

## Código mínimo
```python minimo
import numpy as np
from scipy.interpolate import BarycentricInterpolator

f = lambda x: 1 / (1 + 25 * x**2)                    # <- función
n = 10                                               # <- grado (n+1 nodos)
xe = np.linspace(-1, 1, n + 1)
xc = np.cos((2 * np.arange(n + 1) + 1) * np.pi / (2 * (n + 1)))
xx = np.linspace(-1, 1, 1000)
for nombre, nodos in [("equiespaciados", xe), ("Chebyshev", xc)]:
    p = BarycentricInterpolator(nodos, f(nodos))
    print(nombre, np.max(np.abs(p(xx) - f(xx))))
```

## Implementación manual
```python manual
import numpy as np

def eval_pol_lagrange(xd, yd, x):
    p = 0.0
    for i in range(len(xd)):
        l = 1.0
        for j in range(len(xd)):
            if i != j:
                l = l * (x - xd[j]) / (xd[i] - xd[j])
        p = p + yd[i] * l
    return p

def error_maximo(f, nodos):
    xx = np.linspace(-1, 1, 1000)
    return np.max(np.abs(f(xx) - eval_pol_lagrange(nodos, f(nodos), xx)))
```

## Ejemplo ejecutable
```python ejemplo
f = lambda x: 1 / (1 + 25 * x**2)
for n in [5, 10, 15, 20]:
    xe = np.linspace(-1, 1, n + 1)
    xc = np.cos((2 * np.arange(n + 1) + 1) * np.pi / (2 * (n + 1)))
    print(f"n={n:2d}  equiespaciados={error_maximo(f, xe):.2e}  Chebyshev={error_maximo(f, xc):.2e}")
```
```text salida
n= 5  equiespaciados=4.33e-01  Chebyshev=5.56e-01
n=10  equiespaciados=1.92e+00  Chebyshev=1.09e-01
n=15  equiespaciados=2.11e+00  Chebyshev=8.31e-02
n=20  equiespaciados=5.98e+01  Chebyshev=1.53e-02
```
Con nodos equiespaciados el error **crece** con n; con Chebyshev **disminuye**.

## Adaptación
- Cambia `f`, el intervalo (con el cambio de variable) y `n`.

## Alternativas
- Splines cúbicos o Hermite a trozos: grado bajo por tramos, sin Runge.

## Problemas frecuentes
- Atribuir las oscilaciones al redondeo: es un fenómeno de la aproximación (truncamiento).
- Usar la fórmula de Chebyshev con $2n$ en lugar de $2(n+1)$ cuando hay $n+1$ nodos (ambas variantes aparecen; sé coherente con el enunciado).
