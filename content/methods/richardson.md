---
id: richardson
title: Extrapolación de Richardson (derivadas)
tema: 3
bloque: Derivación
summary: Combina g(h) y g(h/2) para cancelar el término de error c·hᵖ: G ≈ (2ᵖ g(h/2) − g(h))/(2ᵖ − 1). Sube el orden sin fórmulas nuevas.
chooseIf: Tienes una aproximación con error conocido c·hᵖ y te piden mejorarla usando h y h/2.
aliases: [richardson, extrapolacion de richardson, h y h/2, eliminar el termino de error]
tags: [derivar, extrapolacion, orden, precision, h/2, diferencias finitas]
keywords: [mejorar la aproximacion, eliminar el termino de orden h^2, 2^p g(h/2) - g(h), combinacion de dos pasos, derivada mas precisa]
functions: []
needs:
  - "Un método g(h) con error c·h^p (p conocido)"
  - "Poder calcular g(h) y g(h/2)"
conditions:
  - "Error dominado por un único término c·h^p (h no demasiado pequeño)"
solves:
  - "Mejorar una derivada por diferencias finitas"
  - "Deducir la fórmula general de Richardson"
simpler: [df-centradas]
alternatives: [romberg]
related: [romberg, df-adelantadas-atrasadas, truncamiento-redondeo]
goals: [error, integrar, derivar]
exams:
  - "Parcial 1 24-25 · Ej.2g (Richardson sobre DF atrasada de orden 2)"
  - "Parcial 2 24-25 · Ej.2 (versión para integrales)"
source: T3_6 §5.1 (Extrapolación de Richardson)
priority: 1
---
## Cuándo utilizarlo
- Te dan o piden la fórmula $G=\frac{(h_1/h_2)^p g(h_2)-g(h_1)}{(h_1/h_2)^p-1}$.
- Quieres el orden 4 a partir de la centrada (p=2) o de la atrasada de orden 2.

## Cuándo NO utilizarlo
- Con $h$ tan pequeño que domina el redondeo: Richardson no corrige el redondeo (lo amplifica algo).
- Si no conoces el orden $p$ del método base.

## Fórmula
Si $G=g(h)+c h^p$ y $G=g(h/2)+c(h/2)^p$:
$$G\approx\frac{2^p\,g(h/2)-g(h)}{2^p-1}$$
Centrada ($p=2$): $R(h)=\dfrac{4D(h/2)-D(h)}{3}$, de orden 4.

## Código mínimo
```python minimo
import numpy as np

f, x0, h, p = np.arctan, 1.0, 0.1, 2             # <- función, punto, paso, orden del método
D = lambda h: (f(x0 + h) - f(x0 - h)) / (2 * h)  # <- método base g(h)
R = (2**p * D(h / 2) - D(h)) / (2**p - 1)
print(D(h), R, 1 / (1 + x0**2))
```

## Implementación manual
```python manual
def richardson(g, h, p):
    """Mejora g(h), cuyo error es c*h^p, usando h y h/2."""
    return (2**p * g(h / 2) - g(h)) / (2**p - 1)
```

## Ejemplo ejecutable
```python ejemplo
import numpy as np
x0 = np.pi / 4
atr2 = lambda h: (3*np.sin(x0) - 4*np.sin(x0 - h) + np.sin(x0 - 2*h)) / (2*h)
for h in [1e-1, 1e-2, 1e-3]:
    e_base = abs(atr2(h) - np.cos(x0))
    e_rich = abs(richardson(atr2, h, 2) - np.cos(x0))
    print(f"h={h:.0e}  error base={e_base:.2e}  error Richardson={e_rich:.2e}")
```
```text salida
h=1e-01  error base=2.53e-03  error Richardson=2.73e-05
h=1e-02  error base=2.37e-05  error Richardson=2.93e-08
h=1e-03  error base=2.36e-07  error Richardson=2.99e-11
```

## Adaptación
- `g`: cualquier aproximación (derivada, integral…). `p`: orden de su error (centrada y atrasada-2 → 2; adelantada-1 → 1; trapecio → 2).
- Para $h_2\neq h_1/2$ usa la fórmula general con $(h_1/h_2)^p$.

## Alternativas
- Fórmulas de diferencias de orden 4 directamente (más puntos).

## Problemas frecuentes
- Usar $p$ equivocado (p. ej. 1 para la centrada).
- Esperar mejora con $h\sim 10^{-6}$: ahí el error es de redondeo, no $c h^p$.
