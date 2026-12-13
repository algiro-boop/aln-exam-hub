---
id: newton-sin-derivada
title: Newton sin derivada (Steffensen, Marouane, derivada por diferencias)
tema: 5
bloque: Raíces
summary: Sustituye f'(x) por un cociente de diferencias. Steffensen usa h = f(x) (orden 2 sin derivada); la variante de Marouane usa h = f(x)/2. Con h fijo es Newton con diferencias finitas.
chooseIf: No hay derivada analítica, solo se quiere arrastrar UNA estimación (no dos como en la secante) y se busca convergencia rápida.
aliases: [steffensen, marouane, newton sin derivada, newton con diferencias finitas, derivada aproximada, newton discreto]
tags: [raices, sin derivada, diferencias finitas, cuadratica, metodo abierto, un punto]
keywords: [x0* = x0 + f(x0)/2, recta secante entre x y x*, arrastrar una sola estimacion, h = f(x), derivada por diferencias finitas, comprobar que la solucion converge, switch devolver None]
functions: []
needs:
  - "f y un valor inicial x0"
conditions:
  - "x0 cerca de la raíz; |f(x0)| no demasiado grande (h = f(x) debe ser pequeño)"
solves:
  - "Raíz sin derivada con una sola estimación"
  - "Detectar divergencia"
simpler: [secante]
alternatives: [secante, newton-raphson]
related: [raiz-de-datos, criterios-parada, orden-convergencia]
goals: [raiz]
exams:
  - "Final enero 22-23/23-24 · Ej.2 (método de Marouane con mecanismo de convergencia)"
source: T5 Búsqueda de raíces + ejercicios; método de Marouane descrito en el enunciado del examen
priority: 2
---
## Cuándo utilizarlo
- Sin $f'$, con una única estimación arrastrada.
- Piden un mecanismo que **detecte si converge** y devuelva `None` si no.

## Cuándo NO utilizarlo
- $|f(x_0)|$ grande: el paso $h=f(x)$ es enorme y el cociente no aproxima $f'$.

## Fórmula
Steffensen: $x_{n+1}=x_n-\dfrac{f(x_n)^2}{f(x_n+f(x_n))-f(x_n)}$.
Marouane: $x^*=x_n+\frac{f(x_n)}{2}$; $\;x_{n+1}=x_n-f(x_n)\dfrac{x^*-x_n}{f(x^*)-f(x_n)}$.
Newton con DF: $f'(x)\approx\frac{f(x+h)-f(x-h)}{2h}$.

## Código mínimo
```python minimo
import math

f, x = (lambda x: math.cos(x) - x), 1.0      # <- función y valor inicial
for _ in range(50):
    fx = f(x); xs = x + fx / 2               # Marouane (h = f/2)
    x_new = x - fx * (xs - x) / (f(xs) - fx)
    if abs(x_new - x) < 1e-12: break
    x = x_new
print(x_new)
```

## Implementación manual
```python manual
import math

def marouane(f, x0, tol=1e-12, switch=False, max_iter=100, max_empeoras=3):
    """Si switch=True, devuelve None cuando el paso crece max_empeoras veces seguidas."""
    x, paso_ant, empeora = x0, None, 0
    for _ in range(max_iter):
        fx = f(x)
        if fx == 0:
            return x
        xs = x + fx / 2
        den = f(xs) - fx
        if den == 0:
            return None
        x_new = x - fx * (xs - x) / den
        paso = abs(x_new - x)
        if switch and paso_ant is not None:
            empeora = empeora + 1 if paso > paso_ant else 0
            if empeora >= max_empeoras or not math.isfinite(x_new):
                print("No converge: se devuelve None")
                return None
        if paso < tol * max(1.0, abs(x_new)):
            return x_new
        x, paso_ant = x_new, paso
    return None if switch else x

def steffensen(f, x0, tol=1e-12, max_iter=100):
    x = x0
    for _ in range(max_iter):
        fx = f(x); den = f(x + fx) - fx
        if den == 0: return x
        x_new = x - fx**2 / den
        if abs(x_new - x) < tol * max(1.0, abs(x_new)): return x_new
        x = x_new
    return x
```

## Ejemplo ejecutable
```python ejemplo
f = lambda x: math.cos(x) - x
print(f"Marouane:   {marouane(f, 1.0):.12f}")
print(f"Steffensen: {steffensen(f, 1.0):.12f}")
print("con switch y f = x² + 1 (sin raíz):", marouane(lambda x: x**2 + 1, 0.5, switch=True))
```
```text salida
Marouane:   0.739085133215
Steffensen: 0.739085133215
con switch y f = x² + 1 (sin raíz): None
```

## Adaptación
- Cambia el paso auxiliar ($f/2$, $f$, o un $h$ fijo) según el método del enunciado.
- El «switch» puede basarse en el paso o en $|f(x)|$: justifica cuál.

## Alternativas
- Secante (dos estimaciones); Newton con DF centradas (dos evaluaciones extra por paso).

## Problemas frecuentes
- Escala: si $f$ toma valores grandes, $x+f(x)$ salta lejos (multiplica $f$ por una constante pequeña).
- Sin límite de iteraciones el bucle puede no terminar.
