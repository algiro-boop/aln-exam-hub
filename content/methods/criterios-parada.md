---
id: criterios-parada
title: Criterios de parada y salvaguardas de los métodos iterativos
tema: 5
bloque: Raíces
summary: Paso absoluto |x_{n+1}−x_n|, paso relativo (÷|x_{n+1}|), residuo |f(x)|, máximo de iteraciones y detección de divergencia. Cada uno falla en casos distintos.
chooseIf: Piden justificar o implementar la condición de parada, limitar iteraciones o añadir un mecanismo que detecte que no converge.
aliases: [criterio de parada, tolerancia, max_iter, condicion de parada, deteccion de divergencia, switch]
tags: [raices, parada, tolerancia, salvaguarda, divergencia, iteraciones]
keywords: [tolerancia relativa, tolerancia absoluta, numero maximo de iteraciones, iterar infinitamente, comprobar que converge, devolver None, residuo f(x), paso relativo]
functions: []
needs:
  - "Un método iterativo"
conditions:
  - "Elegir el criterio según la escala de x y de f"
solves:
  - "Justificar la condición de parada"
  - "Evitar bucles infinitos"
  - "Detectar divergencia"
simpler: []
alternatives: []
related: [newton-raphson, newton-seguro, newton-sin-derivada, orden-convergencia]
goals: [raiz, convergencia]
exams:
  - "Final junio 22-23 · Ej.1 (limitar el nº máximo de iteraciones)"
  - "Final enero 22-23/23-24 · Ej.2 y Tercer parcial 22-23 · Ej.2 (switch que comprueba la convergencia)"
source: T5 Búsqueda de raíces
priority: 2
---
## Cuándo utilizarlo
- Al programar cualquier método iterativo; al justificar «por qué se detiene».

## Cuándo NO utilizarlo
- No hay un criterio universal: elige y justifica.

## Fórmula
- Paso absoluto: $|x_{n+1}-x_n|<\text{tol}$ (malo si $|x|$ es muy grande o muy pequeño).
- Paso relativo: $|x_{n+1}-x_n|<\text{tol}\,|x_{n+1}|$ (malo si la raíz es 0 → usa $\max(1,|x|)$).
- Residuo: $|f(x_n)|<\text{tol}$ (engaña con $f$ muy plana o muy empinada).
- Siempre: `max_iter`. Divergencia: el paso crece $k$ veces seguidas o $x$ no es finito.

## Código mínimo
```python minimo
def iterar(paso, x0, tol=1e-10, max_iter=100, k_div=3):    # <- paso(x) del método
    x, d_ant, crece = x0, None, 0
    for n in range(max_iter):
        x_new = paso(x); d = abs(x_new - x)
        if d < tol * max(1.0, abs(x_new)): return x_new, n + 1
        crece = crece + 1 if (d_ant is not None and d > d_ant) else 0
        if crece >= k_div: return None, n + 1
        x, d_ant = x_new, d
    return None, max_iter
print(iterar(lambda x: x - (x**2 - 2) / (2*x), 1.0))
```

## Implementación manual
```python manual
import math

def iterar_con_info(paso, x0, tol=1e-10, max_iter=100, k_div=3):
    """Devuelve (x, n, motivo) con motivo en {'tol', 'max_iter', 'diverge'}."""
    x, d_ant, crece = x0, None, 0
    for n in range(1, max_iter + 1):
        x_new = paso(x)
        if not math.isfinite(x_new):
            return None, n, "diverge"
        d = abs(x_new - x)
        if d < tol * max(1.0, abs(x_new)):
            return x_new, n, "tol"
        crece = crece + 1 if (d_ant is not None and d > d_ant) else 0
        if crece >= k_div:
            return None, n, "diverge"
        x, d_ant = x_new, d
    return x, max_iter, "max_iter"
```

## Ejemplo ejecutable
```python ejemplo
newton_atan = lambda x: x - math.atan(x) * (1 + x**2)
print(iterar_con_info(newton_atan, 0.5))
print(iterar_con_info(newton_atan, 1.5))
print(iterar_con_info(lambda x: math.cos(x), 1.0, max_iter=20))   # punto fijo lento
```
```text salida
(0.0, 4, 'tol')
(None, 4, 'diverge')
(0.7391843997714936, 20, 'max_iter')
```

## Adaptación
- Usa el criterio exacto del enunciado (a menudo el paso relativo) y devuelve el motivo de parada si ayuda a justificar.

## Alternativas
- Combinar paso y residuo (ambos pequeños).

## Problemas frecuentes
- Olvidar `max_iter` (bucle infinito si no converge).
- Usar `==` para comparar flotantes.
