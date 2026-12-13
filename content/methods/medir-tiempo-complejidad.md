---
id: medir-tiempo-complejidad
title: Medir tiempos y estimar la complejidad
tema: 1
bloque: Algoritmos
summary: time.perf_counter para medir; dobla n y mira cómo crece el tiempo (×2 lineal, ×4 cuadrático) para extrapolar si cabe en el límite (~20 s) y decidir si hay que cambiar de algoritmo.
chooseIf: El enunciado impone un tiempo máximo o pide comparar la eficiencia de dos versiones.
aliases: [medir tiempo, complejidad, perf_counter, timeit, coste computacional, notacion o grande, eficiencia]
tags: [algoritmos, tiempo, complejidad, eficiencia, extrapolar]
keywords: [tiempo razonable menos de 20 s, comparar versiones, O(n) O(n^2) O(log n), extrapolar el tiempo, time.time, cuello de botella]
functions: [time.perf_counter, timeit.timeit]
needs:
  - "Una función y tamaños de prueba crecientes"
conditions:
  - "Tamaños suficientemente grandes para que el tiempo sea medible"
solves:
  - "Medir y comparar versiones"
  - "Estimar el orden empírico y extrapolar"
simpler: []
alternatives: []
related: [reducir-espacio-busqueda, sumas-prefijas]
goals: [algoritmo]
exams:
  - "Todos los ejercicios T1 de Parte 2 (tests con límite de ~20-25 s)"
source: T1 Pensamiento algorítmico
priority: 2
---
## Cuándo utilizarlo
- Antes de lanzar el caso grande: mide con $n$ pequeños y extrapola.

## Cuándo NO utilizarlo
- Tiempos de milisegundos con una sola medida (ruido): repite o usa `timeit`.

## Fórmula
Orden empírico: $p\approx\log_2\frac{T(2n)}{T(n)}$; $T(N)\approx T(n)(N/n)^p$.

## Código mínimo
```python minimo
import time

def f(n):                                   # <- tu algoritmo
    return sum(i * i for i in range(n))

for n in [10**5, 2*10**5, 4*10**5]:
    t = time.perf_counter(); f(n); print(n, round(time.perf_counter() - t, 4))
```

## Implementación manual
```python manual
import time, math

def orden_empirico(f, ns, repeticiones=3):
    tiempos = []
    for n in ns:
        mejor = min(_medir(f, n) for _ in range(repeticiones))
        tiempos.append(mejor)
    ps = [math.log(tiempos[i + 1] / tiempos[i]) / math.log(ns[i + 1] / ns[i]) for i in range(len(ns) - 1)]
    return tiempos, ps

def _medir(f, n):
    t = time.perf_counter(); f(n); return time.perf_counter() - t
```

## Ejemplo ejecutable
```python ejemplo
cuad = lambda n: sum(1 for i in range(n) for j in range(i))
lin = lambda n: sum(range(n))
# tamaños grandes y 5 repeticiones: con n pequeños el ruido del sistema domina la medida
_, p2 = orden_empirico(cuad, [1000, 2000, 4000], repeticiones=5)
_, p1 = orden_empirico(lin, [10**6, 2*10**6, 4*10**6], repeticiones=5)
print("cuadrático: p ≈", round(sum(p2) / len(p2)), "  lineal: p ≈", round(sum(p1) / len(p1)))
```
```text salida
cuadrático: p ≈ 2   lineal: p ≈ 1
```

## Adaptación
- Mide tu función con 3-4 tamaños y extrapola al $N$ del enunciado antes de ejecutarlo.

## Alternativas
- `%timeit` en Jupyter.

## Problemas frecuentes
- Medir incluyendo `print` o la generación de datos.
