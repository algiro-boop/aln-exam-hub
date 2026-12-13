---
id: primos-criba
title: Números primos (criba de Eratóstenes y test por divisores)
tema: 1
bloque: Algoritmos
summary: Criba de Eratóstenes para TODOS los primos ≤ N (O(N log log N)); test por divisores hasta √n con 6k±1 para comprobar números sueltos grandes. Para n ~ 10¹⁶ basta trabajar cerca de √n ~ 10⁸.
chooseIf: El problema involucra primos: listar, contar, comprobar primalidad, primos consecutivos o fórmulas que generan primos.
aliases: [primos, criba de eratostenes, es primo, is_prime, test de primalidad, primos consecutivos, sieve]
tags: [algoritmos, primos, criba, eficiencia, teoria de numeros]
keywords: [lista de primos hasta n, comprobar si es primo, divisores hasta raiz de n, 6k+-1, primos consecutivos, producto de primos, formula que genera primos, n hasta 1e16, tiempo razonable]
functions: [math.isqrt, numpy (criba vectorizada)]
needs:
  - "Cota superior N (para la criba) o el número a comprobar"
conditions:
  - "Criba: N hasta ~10⁸ con NumPy (memoria)"
solves:
  - "Listar/contar primos"
  - "Comprobar primalidad de números grandes"
  - "Primo anterior/siguiente a n"
simpler: []
alternatives: [reducir-espacio-busqueda]
related: [medir-tiempo-complejidad, busqueda-binaria]
goals: [algoritmo]
exams:
  - "Primer parcial 22-23 · Ej.1 (producto de primos consecutivos ≤ n, hasta 10¹⁶)"
  - "Primer parcial 24-25 · Prob.1 (fórmula cuadrática que genera primos)"
source: T1 Pensamiento algorítmico
priority: 1
---
## Cuándo utilizarlo
- Muchas consultas de primalidad en un rango → **criba** una vez.
- Pocos números grandes → **test por divisores** hasta $\sqrt n$.

## Cuándo NO utilizarlo
- Criba hasta $10^{16}$: imposible (memoria/tiempo). Reduce primero el rango (p. ej. a $\sqrt n$).

## Fórmula
Criba: para cada $p\le\sqrt N$ primo, tacha $p^2, p^2+p, \dots$. Test: $n$ es primo si ningún $d\le\sqrt n$ lo divide; basta probar 2, 3 y $6k\pm1$.

## Código mínimo
```python minimo
import numpy as np

def criba(N):
    es = np.ones(N + 1, dtype=bool); es[:2] = False
    for p in range(2, int(N**0.5) + 1):
        if es[p]:
            es[p*p::p] = False
    return np.nonzero(es)[0]

print(criba(50))                       # <- cota
```

## Implementación manual
```python manual
import math

def es_primo(n):
    if n < 2: return False
    if n < 4: return True
    if n % 2 == 0 or n % 3 == 0: return False
    for d in range(5, math.isqrt(n) + 1, 6):
        if n % d == 0 or n % (d + 2) == 0:
            return False
    return True

def primo_anterior(n):
    """Mayor primo <= n (n >= 2)."""
    while not es_primo(n):
        n -= 1
    return n

def primo_siguiente(n):
    n += 1
    while not es_primo(n):
        n += 1
    return n
```

## Ejemplo ejecutable
```python ejemplo
import time
print("primos ≤ 10^7:", len(criba(10**7)))
t = time.perf_counter()
p = primo_anterior(10**8)
print(f"mayor primo ≤ 10^8: {p} (siguiente: {primo_siguiente(p)})  {time.perf_counter() - t < 1}")
print("¿10^12+39 es primo?", es_primo(10**12 + 39))
```
```text salida
primos ≤ 10^7: 664579
mayor primo ≤ 10^8: 99999989 (siguiente: 100000007)  True
¿10^12+39 es primo? True
```

## Adaptación
- Si el problema pregunta por productos/sumas de primos ≤ n, piensa qué tamaño de primos interesa (p. ej. cerca de $\sqrt n$) y busca solo ahí.
- Para fórmulas $n^2+an+b$: con $n=0$ el valor es $b$ ⇒ $b$ debe ser primo (filtra con la criba).

## Alternativas
- `sympy.isprime`, `sympy.prevprime` para verificar (no siempre permitido).

## Problemas frecuentes
- `range(2, n)` en el test (O(n) en lugar de O(√n)).
- Usar `int(n**0.5)` con $n$ enorme (error de redondeo): usa `math.isqrt`.
