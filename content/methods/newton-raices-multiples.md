---
id: newton-raices-multiples
title: Raíces múltiples (Newton modificado y Newton sobre f/f')
tema: 5
bloque: Raíces
summary: En una raíz de multiplicidad m, Newton converge solo linealmente con razón (m−1)/m. Se recupera la cuadrática con x − m·f/f' (m conocida) o aplicando Newton a u = f/f'. La razón observada estima m ≈ 1/(1−ρ).
chooseIf: Newton converge despacio (lineal), f y f' se anulan a la vez, o piden estimar la multiplicidad / acelerar Newton.
aliases: [raices multiples, raiz doble, raiz triple, multiplicidad, newton modificado, newton acelerado, u = f/f']
tags: [raices, newton, multiplicidad, convergencia lineal, aceleracion, raiz doble]
keywords: [convergencia lineal de newton, razon (m-1)/m, estimar la multiplicidad, newton sobre u = f / f', f y f' se anulan, minimo degenerado, aceleracion de newton, rho = |e_n+1|/|e_n|]
functions: []
needs:
  - "f, f' (y f'' para Newton sobre f/f')"
conditions:
  - "Raíz con f(r) = f'(r) = 0"
solves:
  - "Diagnosticar convergencia lineal"
  - "Estimar la multiplicidad m"
  - "Recuperar convergencia cuadrática"
simpler: [newton-raphson]
alternatives: [newton-raphson, biseccion]
related: [orden-convergencia, busqueda-incremental]
goals: [raiz, convergencia]
exams:
  - "Final junio 25-26 · Ej.4 (raíz triple, razón ρ, Newton sobre f/f' y estimación de m)"
source: T5 Búsqueda de raíces (convergencia de Newton); examen Final junio 25-26
priority: 2
---
## Cuándo utilizarlo
- Errores que bajan en **recta** en escala semilogarítmica con Newton (convergencia lineal).
- La raíz es también un extremo de $f$ (raíz doble) o el enunciado habla de multiplicidad.

## Cuándo NO utilizarlo
- Raíz simple: Newton normal ya es cuadrático.

## Fórmula
Newton en raíz de multiplicidad $m$: $\;e_{n+1}\approx\frac{m-1}{m}e_n$ ⇒ $\rho=\frac{m-1}{m}$, $\;m\approx\frac{1}{1-\rho}$.
Modificado: $x_{n+1}=x_n-m\frac{f}{f'}$. Sobre $u=f/f'$ (raíz simple de $u$):
$$x_{n+1}=x_n-\frac{f\,f'}{f'^2-f\,f''}$$

## Código mínimo
```python minimo
f   = lambda x: (x - 1)**2 * (x + 3)      # <- función (raíz doble en 1)
df  = lambda x: (x - 1) * (3*x + 5)       # <- f'
m, x = 2, 2.0                             # <- multiplicidad conocida y x0
for _ in range(6):
    if df(x) == 0: break
    x = x - m * f(x) / df(x)
print(x)
```

## Implementación manual
```python manual
import numpy as np

def newton_hist(paso, x0, n):
    h = [x0]
    for _ in range(n):
        try:
            x = paso(h[-1])
        except ZeroDivisionError:
            break
        if not np.isfinite(x) or x == h[-1]:
            break
        h.append(x)
    return np.array(h)

def paso_newton(f, df):          return lambda x: x - f(x) / df(x)
def paso_modificado(f, df, m):   return lambda x: x - m * f(x) / df(x)
def paso_u(f, df, d2f):          return lambda x: x - f(x) * df(x) / (df(x)**2 - f(x) * d2f(x))
```

## Ejemplo ejecutable
```python ejemplo
f   = lambda x: (x - 1)**2 * (x + 3)
df  = lambda x: (x - 1) * (3*x + 5)
d2f = lambda x: 6*x + 2
h = newton_hist(paso_newton(f, df), 2.0, 40)
e = np.abs(h - 1)
rho = e[12] / e[11]
print(f"Newton: ρ ≈ {rho:.4f} → m ≈ {1 / (1 - rho):.2f}")
for nombre, paso in [("modificado m=2", paso_modificado(f, df, 2)), ("Newton sobre f/f'", paso_u(f, df, d2f))]:
    hh = newton_hist(paso, 2.0, 8)
    print(nombre, [f"{abs(x - 1):.1e}" for x in hh[:5]])
```
```text salida
Newton: ρ ≈ 0.5000 → m ≈ 2.00
modificado m=2 ['1.0e+00', '9.1e-02', '1.0e-03', '1.2e-07', '2.0e-15']
Newton sobre f/f' ['1.0e+00', '7.8e-02', '8.0e-04', '8.0e-08', '7.8e-16']
```

## Adaptación
- Calcula $\rho$ con errores de iteraciones intermedias (ni las primeras ni las afectadas por redondeo).
- Si no conoces $m$, usa Newton sobre $u=f/f'$ o estima $m$ con $\rho$ y aplica el modificado.

## Alternativas
- Si $m$ es par no hay cambio de signo: los métodos cerrados no sirven.

## Problemas frecuentes
- Cerca de la raíz, $f$ y $f'$ son ambos ≈0: el cociente pierde precisión (cancelación); se nota en las últimas iteraciones.
- Detener solo con $|f(x)|<$tol: en raíces múltiples $f$ es muy plana y $x$ puede estar lejos aún.
