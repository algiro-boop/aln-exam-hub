---
id: memoizacion-dp
title: Memoización y programación dinámica
tema: 1
bloque: Algoritmos
summary: Guarda resultados de subproblemas repetidos (functools.lru_cache o un dict) para pasar de coste exponencial a polinómico; o rellena una tabla de abajo arriba.
chooseIf: Una recursión recalcula los mismos subproblemas (Fibonacci, caminos, cambio de monedas, particiones).
aliases: [memoizacion, programacion dinamica, lru_cache, cache, dp, tabla de subproblemas]
tags: [algoritmos, recursion, memoizacion, programacion dinamica, eficiencia]
keywords: [subproblemas repetidos, recursion exponencial, functools.lru_cache, tabla dp, minimo numero de operaciones, numero de formas]
functions: [functools.lru_cache, functools.cache]
needs:
  - "Una formulación recursiva del problema"
conditions:
  - "Subproblemas solapados y argumentos hashables"
solves:
  - "Acelerar recursiones"
  - "Mínimo nº de operaciones / nº de formas"
simpler: []
alternatives: [reducir-espacio-busqueda]
related: [digitos-y-particiones, medir-tiempo-complejidad]
goals: [algoritmo]
exams:
  - "Técnica de T1 (Pensamiento algorítmico); aplicable a recursiones de particiones como Primer parcial 25-26 · Ej.1"
source: T1 Pensamiento algorítmico
priority: 2
---
## Cuándo utilizarlo
- Recursión con estados repetidos; «número mínimo de pasos», «cuántas formas».

## Cuándo NO utilizarlo
- Estados que no se repiten (la caché solo gasta memoria).

## Fórmula
$T(\text{exponencial})\to T(\#\text{estados}\times\text{coste por estado})$.

## Código mínimo
```python minimo
from functools import lru_cache

@lru_cache(maxsize=None)
def pasos_min(n):                       # <- recursión: n-1, n/2, n/3 hasta 1
    if n == 1: return 0
    r = 1 + pasos_min(n - 1)
    if n % 2 == 0: r = min(r, 1 + pasos_min(n // 2))
    if n % 3 == 0: r = min(r, 1 + pasos_min(n // 3))
    return r

print(pasos_min(100))
```

## Implementación manual
```python manual
def pasos_min_tabla(N):
    """Misma recurrencia, de abajo arriba (sin límite de recursión)."""
    dp = [0] * (N + 1)
    for n in range(2, N + 1):
        dp[n] = 1 + dp[n - 1]
        if n % 2 == 0: dp[n] = min(dp[n], 1 + dp[n // 2])
        if n % 3 == 0: dp[n] = min(dp[n], 1 + dp[n // 3])
    return dp[N]

def formas_monedas(total, monedas):
    dp = [1] + [0] * total
    for m in monedas:
        for t in range(m, total + 1):
            dp[t] += dp[t - m]
    return dp[total]
```

## Ejemplo ejecutable
```python ejemplo
print(pasos_min(100), pasos_min_tabla(100), pasos_min_tabla(10**6))
print("formas de pagar 100 con [1, 2, 5, 10, 20, 50]:", formas_monedas(100, [1, 2, 5, 10, 20, 50]))
```
```text salida
7 7 19
formas de pagar 100 con [1, 2, 5, 10, 20, 50]: 4562
```

## Adaptación
- Define el estado (los argumentos) y la recurrencia; añade `@lru_cache`.
- Profundidad grande → versión tabla (evita `RecursionError`).

## Alternativas
- Diccionario manual `memo = {}`.

## Problemas frecuentes
- Argumentos no hashables (listas) en funciones con `lru_cache`: usa tuplas.
