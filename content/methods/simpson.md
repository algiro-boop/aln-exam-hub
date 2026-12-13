---
id: simpson
title: Regla de Simpson 1/3 compuesta (y 3/8)
tema: 3
bloque: Integración
summary: Aproxima la integral con parábolas cada dos subintervalos; error de orden h⁴ y exacta hasta cúbicas. Requiere número PAR de subintervalos equiespaciados.
chooseIf: Función suave o tabla equiespaciada con n par y quieres más precisión que el trapecio con los mismos puntos.
aliases: [simpson, simpson 1/3, simpson 3/8, regla de simpson, simpson compuesto]
tags: [integrar, integral, area, cuadratura, newton-cotes, equiespaciado, parabola]
keywords: [area bajo la curva, integral definida, integral con alta precision, integrar funcion suave, subintervalos pares]
functions: [scipy.integrate.simpson]
needs:
  - "Nodos equiespaciados x_0..x_n con n PAR (o una función evaluable)"
conditions:
  - "n par para Simpson 1/3 (si n es impar: 3/8 en los 3 últimos subintervalos)"
  - "Función suave (sin saltos ni picos)"
solves:
  - "Integral de una función con n subintervalos"
  - "Integral de una tabla equiespaciada"
  - "Comparar precisión con el trapecio o con Gauss al mismo nº de evaluaciones"
simpler: [trapecio]
alternatives: [trapecio, gauss-legendre, romberg]
related: [gauss-legendre]
goals: [integrar]
exams:
  - "Final junio 25-26 · Ej.3b (comparar Gauss-Legendre con Simpson al mismo nº de evaluaciones)"
source: T3_7 §1.3 (Regla de Simpson) y Ejercicio 2 (deducción de Simpson 1/3)
priority: 1
---
## Cuándo utilizarlo
- Integral de una función suave o de una tabla **equiespaciada** con número **par** de subintervalos.
- Quieres más precisión que el trapecio sin evaluar más puntos.
- Te piden comparar Newton-Cotes con Gauss.

## Cuándo NO utilizarlo
- Nodos no equiespaciados: usa trapecio o integra un spline.
- Número impar de subintervalos sin corregir (1/3 en todos menos los 3 últimos y 3/8 en esos 3).
- Datos con ruido: la parábola amplifica el ruido local igual que el trapecio; mejor ajustar.

## Fórmula
$$\int_a^b f\,dx \approx \frac{h}{3}\Big[f_0+4(f_1+f_3+\dots+f_{n-1})+2(f_2+f_4+\dots+f_{n-2})+f_n\Big]$$
Error: $E=-\dfrac{(b-a)h^4}{180}f^{(4)}(\xi)$, es decir, **orden $h^4$**, exacta para polinomios de grado ≤ 3.
Simpson 3/8 (3 subintervalos): $\tfrac{3h}{8}\,[f_0+3f_1+3f_2+f_3]$.

## Código mínimo
```python minimo
import numpy as np
from scipy.integrate import simpson

x = np.linspace(0, 1, 9)        # <- 8 subintervalos (n par)
y = np.exp(-x**2)               # <- o los valores de tu tabla
print(simpson(y, x=x))
```

## Implementación manual
```python manual
import numpy as np

def simpson_compuesto(f, a, b, n):
    """Simpson 1/3 compuesto; n debe ser par."""
    if n % 2:
        raise ValueError("n debe ser par")
    x = np.linspace(a, b, n + 1)
    y = f(x)
    h = (b - a) / n
    return h / 3 * (y[0] + 4 * np.sum(y[1:-1:2]) + 2 * np.sum(y[2:-1:2]) + y[-1])

def simpson_datos(y, h):
    """Simpson para una tabla equiespaciada; si n es impar usa 3/8 al final."""
    y = np.asarray(y, dtype=float)
    n = len(y) - 1
    if n % 2 == 0:
        return h / 3 * (y[0] + 4 * np.sum(y[1:-1:2]) + 2 * np.sum(y[2:-1:2]) + y[-1])
    # n impar: Simpson 1/3 hasta n-3 y 3/8 en los 3 últimos subintervalos
    I13 = simpson_datos(y[:-3], h) if n > 3 else 0.0
    I38 = 3 * h / 8 * (y[-4] + 3 * y[-3] + 3 * y[-2] + y[-1])
    return I13 + I38
```

## Ejemplo ejecutable
```python ejemplo
exacto = 0.7468241328124271       # ∫_0^1 exp(-x^2) dx
f = lambda x: np.exp(-x**2)
for n in [4, 8, 16]:
    I = simpson_compuesto(f, 0, 1, n)
    print(f"n={n:2d}  I={I:.10f}  error={abs(I - exacto):.2e}")

x7 = np.linspace(0, 1, 8)          # 7 subintervalos (impar)
print(f"n=7 (1/3 + 3/8): {simpson_datos(f(x7), x7[1] - x7[0]):.10f}")
```
```text salida
n= 4  I=0.7468553798  error=3.12e-05
n= 8  I=0.7468261205  error=1.99e-06
n=16  I=0.7468242574  error=1.25e-07
n=7 (1/3 + 3/8): 0.7468198930
```
Al duplicar $n$ el error se divide por ≈16 (orden $h^4$).

## Adaptación
- Cambia `f`, `a`, `b`, `n` (par). Con tabla: `simpson(y, x=x)` o `simpson_datos(y, h)`.
- Para «mismo número de evaluaciones que Gauss con m nodos»: Simpson con $N=m-1$ subintervalos (y $N$ par).

## Alternativas
- `scipy.integrate.simpson(y, x=x)` (admite nodos no equiespaciados con una variante; con `n` impar aplica su propia corrección).
- Gauss-Legendre: más precisa con menos evaluaciones si puedes evaluar $f$ donde quieras.

## Problemas frecuentes
- Usar n impar con la fórmula 1/3 (los pesos 4-2-4 quedan desalineados).
- Confundir `y[1:-1:2]` (índices impares → peso 4) con `y[2:-1:2]` (pares interiores → peso 2).
- En SciPy ≥ 1.11 el argumento es `x=` por palabra clave: `simpson(y, x=x)`.
