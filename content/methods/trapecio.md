---
id: trapecio
title: Regla del trapecio compuesta
tema: 3
bloque: Integración
summary: Aproxima ∫f(x)dx uniendo puntos consecutivos con rectas; sirve para una función o para datos tabulados, equiespaciados o no.
chooseIf: Tienes datos discretos (tabla) o quieres el método más simple y robusto; admite nodos no equiespaciados.
aliases: [trapecio, regla del trapecio, trapecio compuesto, trapezoidal, trapezoid]
tags: [integrar, integral, area, cuadratura, datos, tabla, funcion, newton-cotes, no equiespaciado]
keywords: [area bajo la curva, integral definida, distancia a partir de velocidad, espacio recorrido, trabajo, energia acumulada, integrar datos experimentales, integral numerica]
functions: [np.trapezoid, scipy.integrate.trapezoid]
needs:
  - "Valores y_i en los nodos x_i (tabla) o una función f evaluable en [a,b]"
conditions:
  - "Nodos ordenados; si son datos con mucho ruido"
  - "mejor ajustar primero"
solves:
  - "Calcular el área o la integral de datos tabulados"
  - "Integral de una función con n subintervalos"
  - "Base para Richardson/Romberg"
simpler: []
alternatives: [simpson, gauss-legendre, romberg, integral-acumulada]
related: [integral-acumulada, romberg, integrar-datos-ruido]
goals: [integrar]
exams:
  - "Parcial 2 24-25 · Ej.2a (trapecio compuesto antes de Richardson)"
  - "Simulacro parcial 2 2026 · Ej.2a"
  - "Parcial 3 24-25 · Ej.1a (posición desde velocidad)"
  - "Parcial 3 25-26 · Ej.1c (comparar con el trapecio en bruto)"
  - "Parcial 3 22-23 · Ej.3 (integral auxiliar)"
source: T3_7 §1.1–1.2 (Regla del trapecio y trapecio compuesta)
priority: 1
---
## Cuándo utilizarlo
- Te dan una **tabla de datos** (tiempo–velocidad, x–y…) y piden un área, una distancia, un trabajo o «la integral».
- Necesitas un método que funcione con **nodos no equiespaciados**.
- El enunciado pide expresamente «trapecio compuesto con n subintervalos» o una base para **Richardson/Romberg**.

## Cuándo NO utilizarlo
- Si la función es suave y puedes evaluarla donde quieras y buscas mucha precisión con pocas evaluaciones: Simpson o Gauss.
- Si los datos tienen mucho ruido y el enunciado pide un modelo: ajusta primero y luego integra el modelo.
- Si hay **saltos o discontinuidades**: integra por tramos, sin unir el salto con una recta.

## Fórmula
Con $n$ subintervalos de ancho $h=(b-a)/n$:
$$\int_a^b f(x)\,dx \approx \frac{h}{2}\Big[f(x_0)+2\sum_{i=1}^{n-1} f(x_i)+f(x_n)\Big]$$
Error: $E=-\dfrac{(b-a)h^2}{12}f''(\xi)$, es decir, **orden $h^2$**; es exacto para rectas.
Con nodos no equiespaciados: $\sum_i \tfrac{(x_{i+1}-x_i)(y_i+y_{i+1})}{2}$.

## Código mínimo
```python minimo
import numpy as np

x = np.array([0.0, 0.5, 1.0, 1.5, 2.0])   # <- tus nodos (tiempo, etc.)
y = np.array([0.0, 1.2, 1.9, 2.3, 2.5])   # <- tus valores (velocidad, etc.)

I = np.trapezoid(y, x)   # NumPy >= 2.0; en versiones antiguas: np.trapz(y, x)
print(I)
```

## Implementación manual
```python manual
import numpy as np

def trapecio(f, a, b, n):
    """Trapecio compuesto para una función f en [a, b] con n subintervalos."""
    h = (b - a) / n
    x = np.linspace(a, b, n + 1)
    y = f(x)
    return h / 2 * (y[0] + 2 * np.sum(y[1:-1]) + y[-1])

def trapecio_datos(x, y):
    """Trapecio para datos tabulados (sirve con nodos no equiespaciados)."""
    I = 0.0
    for i in range(len(x) - 1):
        I += (x[i + 1] - x[i]) * (y[i] + y[i + 1]) / 2
    return I
```

## Ejemplo ejecutable
```python ejemplo
exacto = 1 - np.cos(1.0)              # ∫_0^1 sin(x) dx
for n in [4, 8, 16]:
    I = trapecio(np.sin, 0, 1, n)
    print(f"n={n:2d}  I={I:.8f}  error={abs(I - exacto):.2e}")

# datos no equiespaciados
xd = [0.0, 0.3, 0.5, 1.0]
yd = [0.0, 0.3, 0.5, 1.0]             # y = x  → área exacta 0.5
print("datos:", trapecio_datos(xd, yd))
```
```text salida
n= 4  I=0.45730094  error=2.40e-03
n= 8  I=0.45909897  error=5.99e-04
n=16  I=0.45954804  error=1.50e-04
datos: 0.5
```
Al duplicar $n$ el error se divide por ≈4: es la firma del orden $h^2$.

## Adaptación
- **Función**: cambia `f`, `a`, `b` y `n`. Si `f` usa `math.sin`, no acepta arrays: usa `np.sin`.
- **Datos**: pasa directamente `x` e `y` de la tabla a `np.trapezoid(y, x)`. ¡Ojo al orden (y, x)!
- **Integral acumulada** (posición en cada instante): usa la ficha *Integral acumulada*.

## Alternativas
- `scipy.integrate.trapezoid(y, x)` hace lo mismo.
- Más precisión con la misma tabla equiespaciada y $n$ par: Simpson.
- Mejorar un trapecio sin nuevos datos: extrapolación de Richardson (Romberg).

## Problemas frecuentes
- Escribir `np.trapezoid(x, y)` (orden invertido) da un resultado sin sentido.
- `np.trapz` desaparece en NumPy 2.x: usa `np.trapezoid` o `scipy.integrate.trapezoid`.
- Confundir $n$ (subintervalos) con $n+1$ (nodos) al construir la malla con `linspace`.
- Integrar a través de una discontinuidad (señal en serrucho): divide en tramos.
