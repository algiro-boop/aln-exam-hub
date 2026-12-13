---
id: propagacion-errores
title: Propagación de errores en magnitudes derivadas
tema: 2
bloque: Errores
summary: Para z = f(x, y) con errores E_x, E_y: E_z ≈ |∂f/∂x|E_x + |∂f/∂y|E_y (cota). En sumas y restas se SUMAN los errores absolutos; en productos y cocientes, los relativos.
chooseIf: Piden el error de una magnitud calculada a partir de medidas con error, o la cota de error por redondeo de una fórmula.
aliases: [propagacion de errores, error de magnitudes derivadas, cota de error, errores de medida, diferencial total]
tags: [errores, propagacion, derivadas parciales, medidas, cota, incertidumbre]
keywords: [z = x - y como se evalua el error, se restan los errores, se suman los errores absolutos, error relativo de un producto, diferencial total, error de redondeo de una formula, epsilon |f(x)|]
functions: []
needs:
  - "La fórmula z = f(x, y, …) y los errores de las entradas"
conditions:
  - "Errores pequeños (aproximación lineal)"
solves:
  - "Cota del error de una magnitud derivada"
  - "Error de redondeo de una fórmula (p. ej. diferencias finitas)"
simpler: []
alternatives: [condicionamiento-funcion]
related: [error-absoluto-relativo, truncamiento-redondeo, cancelacion-catastrofica]
goals: [error, incertidumbre]
exams:
  - "Primer parcial 24-25 · Ej.2a (error de z = x − y) y 2c (error de redondeo de una fórmula de DF)"
source: T2_1 Medida del error; T2_3 Estabilidad y condicionamiento
priority: 1
---
## Cuándo utilizarlo
- «¿Cómo se evalúa el error de $z=x-y$?» (respuesta: se suman los errores absolutos, nunca se restan).
- Cota de error de redondeo de una fórmula: cada $f(x_i)$ lleva error $\le\varepsilon|f(x_i)|$.

## Cuándo NO utilizarlo
- Errores grandes (no lineales): usa simulación (Monte Carlo) o intervalos.

## Fórmula
$$E_z\le\sum_i\left|\frac{\partial f}{\partial x_i}\right|E_{x_i}$$
$z=x\pm y$: $E_z=E_x+E_y$. $\;z=xy$ o $x/y$: $\frac{E_z}{|z|}=\frac{E_x}{|x|}+\frac{E_y}{|y|}$.
DF atrasada de orden 2, $\frac{3f_0-4f_{-1}+f_{-2}}{2h}$: error de redondeo $\le\frac{\varepsilon(3|f_0|+4|f_{-1}|+|f_{-2}|)}{2h}$.

## Código mínimo
```python minimo
x, Ex = 10.0, 0.1          # <- medidas y errores
y, Ey = 9.5, 0.1
z = x - y
print("z =", z, "±", Ex + Ey, " (error relativo", (Ex + Ey) / abs(z), ")")
```

## Implementación manual
```python manual
import numpy as np

def propagar(f, valores, errores, h=1e-7):
    """Cota lineal: sum |df/dx_i| * E_i con derivadas parciales numéricas."""
    v = np.asarray(valores, float); E = np.asarray(errores, float)
    grad = np.array([(f(*(v + h*e)) - f(*(v - h*e))) / (2*h) for e in np.eye(v.size)])
    return f(*v), float(np.sum(np.abs(grad) * E))

def monte_carlo(f, valores, errores, n=100_000, seed=0):
    rng = np.random.default_rng(seed)
    muestras = [rng.uniform(v - e, v + e, n) for v, e in zip(valores, errores)]
    z = f(*muestras)
    return float(np.mean(z)), float(np.max(np.abs(z - f(*valores))))
```

## Ejemplo ejecutable
```python ejemplo
f = lambda x, y: x - y
z, Ez = propagar(f, [10.0, 9.5], [0.1, 0.1])
print(f"resta: z = {z:.2f} ± {Ez:.2f}  (relativo {Ez/abs(z):.0%})")
g = lambda m, v: 0.5 * m * v**2                 # energía cinética
z, Ez = propagar(g, [2.0, 3.0], [0.02, 0.03])
print(f"E = {z:.3f} ± {Ez:.3f}  (relativo {Ez/z:.1%} = 1% + 2·1%)")
print("Monte Carlo (peor caso observado):", round(monte_carlo(g, [2.0, 3.0], [0.02, 0.03])[1], 3))
```
```text salida
resta: z = 0.50 ± 0.20  (relativo 40%)
E = 9.000 ± 0.270  (relativo 3.0% = 1% + 2·1%)
Monte Carlo (peor caso observado): 0.271
```

## Adaptación
- Escribe tu fórmula como función de las magnitudes medidas y pasa sus errores.

## Alternativas
- Monte Carlo (incluido) cuando la fórmula es muy no lineal.

## Problemas frecuentes
- Restar errores en una resta (los errores pueden ir en cualquier sentido: se suman).
- Olvidar el factor de las potencias: $z=v^2$ ⇒ error relativo doble.
