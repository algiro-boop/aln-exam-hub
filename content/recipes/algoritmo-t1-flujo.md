---
id: algoritmo-t1-flujo
title: Flujo para un problema de algoritmia (T1) con límite de tiempo
temas: [1]
summary: Fuerza bruta sencilla → verificar con los ejemplos del enunciado → medir y extrapolar → aplicar podas/estructuras (prefijos, criba, cuadrados) → validar contra la fuerza bruta → resolver el caso grande.
chooseIf: Ejercicio de T1 con varios tamaños de prueba (10⁴, 10⁹, 10¹⁶) y límite de tiempo.
aliases: [flujo t1, problema de algoritmia, pensamiento algoritmico, optimizar paso a paso]
tags: [algoritmos, fuerza bruta, verificacion, eficiencia, poda, tiempo]
keywords: [explica las decisiones de diseño, tests por orden de magnitud, tiempo razonable, primero fuerza bruta, comprobar con los ejemplos, optimizar]
exams:
  - "Todos los Ej.1 de los primeros parciales (22-23 a 25-26) y el simulacro 26-27"
goals: [algoritmo]
pipeline: fuerza bruta → ejemplos → tiempo → poda/estructura → validar → caso grande
---
Ejemplo inventado: contar pares $(i<j)$ de una lista cuya suma es múltiplo de $m$.

### Fuerza bruta y ejemplos → ficha:reducir-espacio-busqueda
```python
import random, time
def bruta(a, m):
    return sum((a[i] + a[j]) % m == 0 for i in range(len(a)) for j in range(i + 1, len(a)))
assert bruta([1, 2, 3, 4, 5], 3) == 4                 # <- ejemplo del enunciado (aquí, uno propio)
```

### Medir y extrapolar → ficha:medir-tiempo-complejidad
```python
random.seed(0)
a = [random.randint(0, 10**9) for _ in range(1000)]
t0 = time.perf_counter(); bruta(a, 7); t1 = time.perf_counter() - t0
print("n=10^6 con fuerza bruta tardaría ~", "horas" if t1 * 1e6 > 3600 else "poco")
```

### Idea eficiente (contar por restos) → ficha:sumas-prefijas
```python
from collections import Counter
def rapido(a, m):
    c = Counter(x % m for x in a); total = 0
    for r in range(m):
        s = (m - r) % m
        if r < s: total += c[r] * c[s]
        elif r == s: total += c[r] * (c[r] - 1) // 2
    return total
assert all(bruta(b, m) == rapido(b, m) for m in (2, 3, 7) for b in [[random.randint(0, 50) for _ in range(60)] for _ in range(20)])
grande = [random.randint(0, 10**9) for _ in range(10**6)]
t0 = time.perf_counter(); r = rapido(grande, 7)
print("n=10^6:", r, " en <5 s:", time.perf_counter() - t0 < 5)
```
```text salida
n=10^6 con fuerza bruta tardaría ~ horas
n=10^6: 71428628183  en <5 s: True
```

## Notas
- Justifica por escrito cada decisión (los exámenes puntúan la explicación).
