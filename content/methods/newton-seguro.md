---
id: newton-seguro
title: Newton seguro (híbrido Newton-bisección)
tema: 5
bloque: Raíces
summary: Mantiene un intervalo con cambio de signo; da el paso de Newton si cae dentro y, si no, hace bisección. Rápido como Newton y robusto como bisección.
chooseIf: Tienes f' y un intervalo con cambio de signo, pero Newton puro podría salirse o diverger (f' pequeña).
aliases: [newton seguro, safe newton, safe_newton_raphson, rtsafe, newton biseccion, hibrido]
tags: [raices, hibrido, metodo cerrado, derivada, robusto, biseccion]
keywords: [si el nuevo valor no se mantiene dentro de las cotas, se sustituye por la biseccion, actualizar cotas en cada iteracion, punto medio como estimacion inicial, switch comprobar que converge]
functions: [scipy.optimize.brentq]
needs:
  - "f, f' y [a, b] con cambio de signo"
conditions:
  - "Cambio de signo"
solves:
  - "Raíz robusta con convergencia cuadrática final"
simpler: [biseccion]
alternatives: [newton-raphson, biseccion, scipy-raices]
related: [criterios-parada]
goals: [raiz]
exams:
  - "Tercer parcial 22-23 · Ej.2 (safe_newton_raphson con cotas y bisección)"
source: T5 Búsqueda de raíces; patrón de examen Parte 2
priority: 1
---
## Cuándo utilizarlo
- Newton puro diverge o se sale del dominio, pero tienes un intervalo con cambio de signo.

## Cuándo NO utilizarlo
- Sin intervalo con cambio de signo (usa Newton con salvaguardas o la secante).

## Fórmula
$x_{\text{N}}=x-\frac{f(x)}{f'(x)}$; si $x_{\text{N}}\notin(a,b)$ ⇒ $x=\frac{a+b}{2}$. Después: si $f(a)f(x)<0$ → $b=x$, si no → $a=x$.

## Código mínimo
```python minimo
from scipy.optimize import brentq
import numpy as np

print(brentq(np.arctan, -2.0, 10.0))     # <- método cerrado rápido equivalente
```

## Implementación manual
```python manual
def safe_newton_raphson(f, df, a, b, tol=1e-12, n_max=100):
    """Devuelve (raiz, iteraciones, nº de pasos de bisección)."""
    fa = f(a)
    if fa * f(b) > 0:
        raise ValueError("Sin cambio de signo")
    x, n_bis = 0.5 * (a + b), 0
    for n in range(1, n_max + 1):
        fx, d = f(x), df(x)
        if fx == 0:
            return x, n, n_bis
        if fa * fx < 0: b = x            # actualizar cotas
        else:           a, fa = x, fx
        x_new = x - fx / d if d != 0 else a - 1     # fuerza bisección si d == 0
        if not (a < x_new < b):
            x_new = 0.5 * (a + b); n_bis += 1
        if abs(x_new - x) < tol * max(1.0, abs(x_new)):
            return x_new, n, n_bis
        x = x_new
    return x, n_max, n_bis
```

## Ejemplo ejecutable
```python ejemplo
import numpy as np
f, df = np.arctan, lambda x: 1 / (1 + x**2)
r, n, nb = safe_newton_raphson(f, df, -2.0, 10.0)
print(f"raíz ≈ {r:.3e} en {n} iteraciones ({nb} de bisección)")
x = 4.0                                    # Newton puro desde el punto medio
for _ in range(3):
    x = x - f(x) / df(x)
print(f"Newton puro desde 4: x = {x:.3e} (diverge)")
```
```text salida
raíz ≈ 0.000e+00 en 7 iteraciones (1 de bisección)
Newton puro desde 4: x = -3.985e+05 (diverge)
```

## Adaptación
- Cambia `f`, `df`, `a`, `b`, la tolerancia y el criterio pedido.
- «switch» de convergencia: cuenta cuántas veces seguidas crece $|x_{n+1}-x_n|$ y devuelve `None` (avisando) si supera un umbral.

## Alternativas
- `scipy.optimize.brentq` (sin derivada, también híbrido).

## Problemas frecuentes
- No actualizar las cotas tras cada iteración.
- Comprobar «dentro de las cotas» con las cotas antiguas.
