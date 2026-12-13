---
id: busqueda-binaria
title: Búsqueda binaria (en listas ordenadas y sobre la respuesta)
tema: 1
bloque: Algoritmos
summary: En una lista ordenada (o una condición monótona) se descarta la mitad en cada paso: O(log n). Con bisect para listas; con un bucle while para «el mayor x que cumple…».
chooseIf: Buscar en una lista ordenada, o encontrar el mayor/menor entero que cumple una condición monótona (raíz entera, umbral).
aliases: [busqueda binaria, binary search, bisect, dicotomica, busqueda sobre la respuesta]
tags: [algoritmos, busqueda, ordenado, logaritmico, monotono]
keywords: [lista ordenada, bisect_left, bisect_right, mayor x tal que, condicion monotona, O(log n), raiz entera, cuantos elementos menores que]
functions: [bisect.bisect_left, bisect.bisect_right, np.searchsorted, math.isqrt]
needs:
  - "Lista ordenada o predicado monótono"
conditions:
  - "Monotonía"
solves:
  - "Posición de inserción / pertenencia"
  - "Mayor entero que cumple una condición"
simpler: []
alternatives: []
related: [biseccion, primos-criba]
goals: [algoritmo]
exams:
  - "Técnica de T1; aplicable p. ej. para localizar √n o primos en una lista ordenada (Primer parcial 22-23 · Ej.1)"
source: T1 Pensamiento algorítmico
priority: 2
---
## Cuándo utilizarlo
- Muchas búsquedas en datos ordenados; umbrales en funciones monótonas de enteros.

## Cuándo NO utilizarlo
- Datos sin ordenar (ordenar cuesta $O(n\log n)$; para una sola búsqueda, recorre).

## Fórmula
Invariante: la respuesta está en $[lo, hi]$; $mid=(lo+hi)//2$.

## Código mínimo
```python minimo
from bisect import bisect_right

primos = [2, 3, 5, 7, 11, 13, 17, 19, 23]        # <- lista ordenada
n = 16                                            # <- valor
i = bisect_right(primos, n)
print("primos <= n:", i, " mayor:", primos[i - 1])
```

## Implementación manual
```python manual
def mayor_que_cumple(pred, lo, hi):
    """Mayor x en [lo, hi] con pred(x) True, si pred es True...True False...False."""
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if pred(mid): lo = mid
        else:         hi = mid - 1
    return lo
```

## Ejemplo ejecutable
```python ejemplo
import math
n = 10**30 + 12345
r = mayor_que_cumple(lambda x: x * x <= n, 0, n)
print(r, r == math.isqrt(n))
```
```text salida
1000000000000000 True
```

## Adaptación
- Cambia el predicado y los límites.

## Alternativas
- `np.searchsorted` para arrays.

## Problemas frecuentes
- Bucle infinito por usar `(lo + hi) // 2` con `lo = mid` (usa `+1`).
