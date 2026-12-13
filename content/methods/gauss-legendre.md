---
id: gauss-legendre
title: Cuadratura de Gauss-Legendre
tema: 3
bloque: Integración
summary: Elige nodos y pesos óptimos; con n+1 nodos integra exactamente polinomios de grado ≤ 2n+1. Requiere poder evaluar f en los nodos de Gauss.
chooseIf: Puedes evaluar f en cualquier punto (no solo en una tabla) y quieres máxima precisión con pocas evaluaciones.
aliases: [gauss, gauss-legendre, cuadratura de gauss, integracion gaussiana, leggauss]
tags: [integrar, integral, cuadratura, nodos optimos, pesos, funcion, cambio de variable]
keywords: [pocas evaluaciones, funcion costosa de evaluar, exacta para polinomios de grado 2n+1, nodos de legendre, derivar la regla de dos nodos, momentos]
functions: [np.polynomial.legendre.leggauss, scipy.integrate.fixed_quad, scipy.integrate.quad]
needs:
  - "Una función f evaluable en cualquier punto de [a, b]"
conditions:
  - "f suave en [a, b] (sin singularidades interiores)"
  - "Cambio de variable de [-1, 1] a [a, b]"
solves:
  - "Integral precisa con pocas evaluaciones"
  - "Deducir la regla de 2 nodos (sistema de momentos)"
  - "Comparar eficiencia con Simpson o trapecio"
  - "Integrar entre 3 datos usando el interpolante (Gauss de 2 puntos por tramos)"
simpler: [simpson, trapecio]
alternatives: [simpson, romberg, clenshaw-curtis]
related: [neville]
goals: [integrar]
exams:
  - "Final junio 25-26 · Ej.3 (deducción por momentos y comparación con Simpson)"
  - "Parcial 2 23-24 · Ej.1e (Gauss de 2 puntos sobre interpolante por tramos)"
  - "Parcial 2 25-26 · Ej.1 (comparada con Clenshaw-Curtis)"
source: T3_7 §2 (Integración gaussiana) y §2.1 (cálculo efectivo)
priority: 1
---
## Cuándo utilizarlo
- Tienes la **expresión de f** (o un interpolante que puedes evaluar donde quieras) y la evaluación es cara.
- Te piden **deducir** la regla de 2 nodos o comprobar su **grado de exactitud**.
- Comparar con Newton-Cotes «al mismo número de evaluaciones».

## Cuándo NO utilizarlo
- Solo tienes una **tabla** de datos en nodos fijos: los nodos de Gauss no coinciden con tus datos (tendrías que interpolar primero).
- f con singularidad o salto en [a, b]: divide el intervalo.
- Si necesitas refinar reutilizando evaluaciones previas: los nodos cambian al cambiar n (Clenshaw-Curtis o Romberg sí reutilizan).

## Fórmula
$$\int_a^b f(x)\,dx \approx \frac{b-a}{2}\sum_{i=0}^{n} A_i\, f\!\Big(\frac{a+b}{2}+\frac{b-a}{2}\,\xi_i\Big)$$
con $(\xi_i, A_i)$ de Legendre en $[-1,1]$. **2 nodos:** $\xi=\pm 1/\sqrt3$, $A_0=A_1=1$.
Deducción por momentos: exigir exactitud para $1, x, x^2, x^3$:
$A_0+A_1=2,\; A_0x_0+A_1x_1=0,\; A_0x_0^2+A_1x_1^2=\tfrac23,\; A_0x_0^3+A_1x_1^3=0$.

## Código mínimo
```python minimo
import numpy as np

def gauss_legendre(f, a, b, n):
    xi, A = np.polynomial.legendre.leggauss(n)     # n nodos en [-1, 1]
    x = (a + b) / 2 + (b - a) / 2 * xi              # cambio de variable
    return (b - a) / 2 * np.sum(A * f(x))

print(gauss_legendre(np.exp, 0, 1, 4), np.e - 1)    # <- f, a, b, nº de nodos
```

## Implementación manual
```python manual
import numpy as np
import sympy as sp

# Deducción de la regla de 2 nodos resolviendo el sistema de momentos
x0, x1, A0, A1 = sp.symbols("x0 x1 A0 A1", real=True)
ecs = [sp.Eq(A0 * x0**k + A1 * x1**k, sp.integrate(sp.Symbol("t")**k, (sp.Symbol("t"), -1, 1)))
       for k in range(4)]
sols = sp.solve(ecs, [x0, x1, A0, A1], dict=True)
sol = [s for s in sols if s[x0] < s[x1]][0]
print("nodos:", sol[x0], sol[x1], " pesos:", sol[A0], sol[A1])

def gauss2(f, a, b):
    """Gauss-Legendre de 2 nodos en [a, b] (sin tablas)."""
    c, r = (a + b) / 2, (b - a) / 2
    xi = 1 / np.sqrt(3)
    return r * (f(c - r * xi) + f(c + r * xi))
```

## Ejemplo ejecutable
```python ejemplo
from scipy.integrate import simpson

def gauss_legendre(f, a, b, n):
    xi, A = np.polynomial.legendre.leggauss(n)
    x = (a + b) / 2 + (b - a) / 2 * xi
    return (b - a) / 2 * np.sum(A * f(x))

exacto = np.e - 1
print("Gauss 2 nodos (manual):", f"{gauss2(np.exp, 0, 1):.10f}")
for m in [3, 5, 7]:                           # m evaluaciones de f en ambos métodos
    xs = np.linspace(0, 1, m)                 # Simpson con m-1 subintervalos (par)
    eg = abs(gauss_legendre(np.exp, 0, 1, m) - exacto)
    es = abs(simpson(np.exp(xs), x=xs) - exacto)
    print(f"{m} evaluaciones: error Gauss={eg:.1e}  error Simpson={es:.1e}")

# exactitud: con 3 nodos integra x^5 exacto pero no x^6
for d in [5, 6]:
    ex = 2 / (d + 1) if d % 2 == 0 else 0.0
    print(f"x^{d}: error={abs(gauss_legendre(lambda t: t**d, -1, 1, 3) - ex):.1e}")
```
```text salida
Gauss 2 nodos (manual): 1.7178963780
3 evaluaciones: error Gauss=8.2e-07  error Simpson=5.8e-04
5 evaluaciones: error Gauss=6.5e-13  error Simpson=3.7e-05
7 evaluaciones: error Gauss=4.4e-16  error Simpson=7.3e-06
x^5: error=0.0e+00
x^6: error=4.6e-02
```

## Adaptación
- `f` debe aceptar arrays NumPy (usa `np.sin`, no `math.sin`).
- Cambia `a`, `b` y `n` (nº de nodos). Exacta hasta grado $2n-1$ con $n$ nodos.
- Para integrar **datos**: interpola por tramos (p. ej. 3 puntos → parábola) y aplica `gauss2` en cada tramo evaluando el interpolante.

## Alternativas
- `scipy.integrate.fixed_quad(f, a, b, n=5)` hace lo mismo.
- `scipy.integrate.quad(f, a, b)` (adaptativa) para comprobar el resultado exacto.

## Problemas frecuentes
- Olvidar el factor $(b-a)/2$ del cambio de variable.
- Confundir «n nodos» con «grado n»: con n+1 nodos la exactitud es 2n+1.
- Pasar una función que no vectoriza (`math.exp`) a `f(x)` con un array.
