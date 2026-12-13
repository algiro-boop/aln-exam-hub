---
id: romberg
title: Extrapolación de Richardson para integrales (Romberg)
tema: 3
bloque: Integración
summary: Combina trapecios con h y h/2 para cancelar el error h², h⁴…; la tabla R[i][j] (extrapolación recursiva) da integrales muy precisas.
chooseIf: Te piden mejorar el trapecio sin cambiar de método, o aparece la tabla R_{i,j} / «extrapolación recursiva».
aliases: [romberg, richardson integral, extrapolacion recursiva, extrapolacion de richardson, tabla de romberg]
tags: [integrar, integral, richardson, extrapolacion, alta precision, trapecio, h y h/2]
keywords: [mejorar el trapecio, eliminar el termino de error h^2, tabla R i j, 4^j, metodo de extrapolacion recursiva, integral con alta precision]
functions: [scipy.integrate.romb]
needs:
  - "Una función f evaluable (para calcular trapecios con n, 2n, 4n… subintervalos)"
  - "o trapecios ya calculados con h y h/2"
conditions:
  - "El error del método base tiene la forma c·h^p (trapecio: p = 2, 4, 6…)"
  - "f suficientemente suave"
solves:
  - "Deducir G = (2^p g(h/2) - g(h))/(2^p - 1)"
  - "Aplicar Richardson a T(h) y T(h/2)"
  - "Construir la tabla R_{i,j} y comparar errores"
simpler: [trapecio]
alternatives: [simpson, gauss-legendre]
related: [richardson, trapecio]
goals: [integrar]
exams:
  - "Parcial 2 24-25 · Ej.2 (trapecio → Richardson → extrapolación recursiva)"
  - "Simulacro parcial 2 2026 · Ej.2 (el mismo esquema)"
source: T3_6 §5.1 (Extrapolación de Richardson) aplicado a T3_7 (trapecio)
priority: 1
---
## Cuándo utilizarlo
- El enunciado habla de **Richardson**, $T(h)$ y $T(h/2)$, o de una tabla $R_{i,j}$.
- Quieres mucha precisión partiendo del trapecio.

## Cuándo NO utilizarlo
- Datos tabulados con ruido o con pocos puntos que no permiten h y h/2 (necesitas nodos que se puedan dividir a la mitad).
- f con discontinuidades: la expansión del error no es $c\,h^2+\dots$ y la extrapolación no mejora.

## Fórmula
General: si $G=g(h)+c\,h^p$, entonces $G\approx\dfrac{2^p g(h/2)-g(h)}{2^p-1}$.
Trapecio ($p=2$): $\;I\approx \dfrac{4\,T(h/2)-T(h)}{3}$ (coincide con Simpson).
Tabla de Romberg (con $R_{i,0}=T(h/2^i)$):
$$R_{i,j}=\frac{4^{j}R_{i,j-1}-R_{i-1,j-1}}{4^{j}-1}$$

## Código mínimo
```python minimo
import numpy as np

def trapecio(f, a, b, n):
    x = np.linspace(a, b, n + 1); y = f(x)
    return (b - a) / n / 2 * (y[0] + 2 * y[1:-1].sum() + y[-1])

f = lambda x: np.exp(-x**2)                 # <- tu función
a, b = 0, 1                                  # <- intervalo
T4, T8 = trapecio(f, a, b, 4), trapecio(f, a, b, 8)
I_rich = (4 * T8 - T4) / 3                   # Richardson con p = 2
print(T4, T8, I_rich)
```

## Implementación manual
```python manual
import numpy as np

def trapecio(f, a, b, n):
    x = np.linspace(a, b, n + 1); y = f(x)
    return (b - a) / n / 2 * (y[0] + 2 * np.sum(y[1:-1]) + y[-1])

def romberg(f, a, b, k, n0=4):
    """Tabla R (k x k): columna 0 = trapecios con n0, 2n0, 4n0... subintervalos."""
    R = np.zeros((k, k))
    for i in range(k):
        R[i, 0] = trapecio(f, a, b, n0 * 2**i)
        for j in range(1, i + 1):
            R[i, j] = (4**j * R[i, j - 1] - R[i - 1, j - 1]) / (4**j - 1)
    return R
```

## Ejemplo ejecutable
```python ejemplo
I = 0.7468241328124271
f = lambda x: np.exp(-x**2)
R = romberg(f, 0, 1, 4)
for i in range(4):
    fila = "  ".join(f"{R[i, j]:.10f}" for j in range(i + 1))
    print(f"i={i}: {fila}")
print(f"error R00={abs(R[0,0]-I):.1e}  R11={abs(R[1,1]-I):.1e}  R33={abs(R[3,3]-I):.1e}")
```
```text salida
i=0: 0.7429840978
i=1: 0.7458656148  0.7468261205
i=2: 0.7465845968  0.7468242574  0.7468241332
i=3: 0.7467642547  0.7468241406  0.7468241328  0.7468241328
error R00=3.8e-03  R11=2.0e-06  R33=5.5e-13
```

## Adaptación
- Cambia `f`, `a`, `b`, el nº de filas `k` y el nº inicial de subintervalos `n0` (el examen usa 4).
- Si el método base es de orden $p$ distinto de 2 (p. ej. DF de orden 1), usa $2^p$ en lugar de 4 en la primera columna de extrapolación.

## Alternativas
- `scipy.integrate.romb(y, dx)` con $2^k+1$ muestras equiespaciadas.
- Comprobación: `scipy.integrate.quad(f, a, b)`.

## Problemas frecuentes
- Usar $2^p$ con $p=1$ para el trapecio: su error es de orden $h^2$, así que el factor es 4.
- Confundir $R_{i,j-1}$ con $R_{i-1,j-1}$: el más fino lleva el peso $4^j$.
- Recalcular todo desde cero es correcto pero lento; para el examen basta.
