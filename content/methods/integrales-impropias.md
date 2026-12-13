---
id: integrales-impropias
title: Integrales impropias (cambio de variable)
tema: 3
bloque: Integración
summary: Para ∫ hasta infinito o con singularidad en un extremo, cambia de variable (x = 1/t) y aplica una regla cerrada o Gauss.
chooseIf: El intervalo es infinito o el integrando no está definido en un extremo.
aliases: [integral impropia, intervalo infinito, cambio de variable, singularidad en el extremo]
tags: [integrar, infinito, cambio de variable, singularidad]
keywords: [integral hasta infinito, x = 1/t, integral impropia, integrando singular en el extremo]
functions: [scipy.integrate.quad]
needs:
  - "La expresión de f"
conditions:
  - "Tras el cambio, el nuevo integrando es finito en el intervalo (o se evita el extremo)"
solves:
  - "∫_a^∞ f(x) dx con a > 0"
simpler: []
alternatives: [gauss-legendre, simpson]
related: []
goals: [integrar]
exams: []
source: T3 Ejercicios (Ej. 50, cambio x = 1/t con Simpson)
priority: 3
---
## Cuándo utilizarlo
- $\int_a^\infty f(x)\,dx$ con $a>0$: cambio $x=1/t$, $dx=-dt/t^2$ → $\int_0^{1/a} f(1/t)\,t^{-2}\,dt$.
- Singularidad en un extremo: Gauss no evalúa los extremos, así que suele funcionar.

## Cuándo NO utilizarlo
- Si el nuevo integrando sigue siendo singular en $t=0$: usa Gauss (no evalúa $t=0$) o empieza en $t=\varepsilon$.

## Fórmula
$$\int_a^{\infty} f(x)\,dx=\int_0^{1/a}\frac{f(1/t)}{t^2}\,dt$$

## Código mínimo
```python minimo
import numpy as np
from scipy.integrate import quad

f = lambda x: 1 / (x**2 + 9)                   # <- tu integrando
print(quad(f, 1, np.inf)[0])                   # referencia
```

## Implementación manual
```python manual
import numpy as np

def impropia_gauss(f, a, n=6):
    """∫_a^∞ f(x) dx con x = 1/t; Gauss-Legendre en (0, 1/a] (no evalúa t = 0)."""
    g = lambda t: f(1 / t) / t**2
    xi, A = np.polynomial.legendre.leggauss(n)
    t = (1 / a) / 2 * (xi + 1)                 # [-1, 1] -> [0, 1/a]
    return (1 / a) / 2 * np.sum(A * g(t))

def impropia_simpson(f, a, n, g0):
    """Igual pero con Simpson; g0 = límite de f(1/t)/t^2 cuando t -> 0 (calcúlalo a mano)."""
    t = np.linspace(0, 1 / a, n + 1)
    y = np.empty_like(t); y[0] = g0; y[1:] = f(1 / t[1:]) / t[1:]**2
    h = t[1] - t[0]
    return h / 3 * (y[0] + 4 * y[1:-1:2].sum() + 2 * y[2:-1:2].sum() + y[-1])
```

## Ejemplo ejecutable
```python ejemplo
f = lambda x: 1 / (x**2 + 9)                  # f(1/t)/t^2 = 1/(1 + 9 t^2) -> g0 = 1
exacto = (np.pi / 2 - np.arctan(1 / 3)) / 3
print(f"Gauss n=6  : {impropia_gauss(f, 1, 6):.6f}")
print(f"Simpson n=6: {impropia_simpson(f, 1, 6, g0=1.0):.6f}")
print(f"exacto     : {exacto:.6f}")
```
```text salida
Gauss n=6  : 0.416364
Simpson n=6: 0.415694
exacto     : 0.416349
```

## Adaptación
- Cambia `f`, `a` y `n`. Comprueba que $f(1/t)/t^2\to$ finito cuando $t\to0$.

## Alternativas
- `scipy.integrate.quad(f, a, np.inf)` como referencia.
- Simpson/trapecio necesitan el valor límite en $t=0$; Gauss no lo evalúa.

## Problemas frecuentes
- Evaluar $1/t$ en $t=0$: división por cero. Toma el límite **correcto** (no siempre es 0) o usa Gauss.
