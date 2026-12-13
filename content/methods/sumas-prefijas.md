---
id: sumas-prefijas
title: Sumas prefijas y ventanas (subarrays con suma dada)
tema: 1
bloque: Algoritmos
summary: P[j] = b[0] + … + b[j−1]; la suma de b[i:j] es P[j] − P[i]. Contar subarrays con suma K en O(n) con un diccionario de prefijos vistos; ventana deslizante para tamaño fijo.
chooseIf: Piden contar/encontrar tramos consecutivos con una suma (o media) dada en listas largas.
aliases: [sumas prefijas, prefix sums, sumas acumuladas, ventana deslizante, subarrays, periodos consecutivos, tramos con suma k]
tags: [algoritmos, sumas, prefijos, diccionario, ventana, eficiencia]
keywords: [cuantos periodos de dias consecutivos suman k, subarray con suma k, contar tramos, O(n^2) a O(n), diccionario de frecuencias, np.cumsum, ventana de tamaño fijo]
functions: [np.cumsum, itertools.accumulate, collections.defaultdict]
needs:
  - "Lista de valores y el objetivo K"
conditions:
  - "Con negativos no sirve la ventana de dos punteros; sí los prefijos + diccionario"
solves:
  - "Contar subarrays con suma K en O(n)"
  - "Sumas de ventanas de tamaño fijo"
simpler: []
alternatives: [medir-tiempo-complejidad]
related: [reducir-espacio-busqueda]
goals: [algoritmo]
exams:
  - "Simulacro parcial 1 2026-27 · Ej.1 (periodos con balance dado)"
source: T1 Pensamiento algorítmico (sumas de ventanas)
priority: 1
---
## Cuándo utilizarlo
- Tramos consecutivos y listas largas ($n\sim10^5$–$10^7$).

## Cuándo NO utilizarlo
- Subconjuntos no consecutivos (eso es otro problema).

## Fórmula
$\text{suma}(i..j-1)=P_j-P_i$. Contar pares $i<j$ con $P_j-P_i=K$: al recorrer $j$, suma cuántas veces se ha visto $P_j-K$.

## Código mínimo
```python minimo
from collections import defaultdict

def contar_suma_k(b, K):
    vistos = defaultdict(int); vistos[0] = 1
    P = total = 0
    for v in b:
        P += v
        total += vistos[P - K]
        vistos[P] += 1
    return total

print(contar_suma_k([1, 2, 3, -3, 1, 2], 3))       # <- lista y K
```

## Implementación manual
```python manual
def contar_cuadratico(b, K):
    """O(n^2): para cada inicio, acumula hacia la derecha (válida hasta n ~ 10^4)."""
    total = 0
    for i in range(len(b)):
        s = 0
        for j in range(i, len(b)):
            s += b[j]
            total += (s == K)
    return total

def max_ventana(b, w):
    """Máxima suma de una ventana de tamaño w en O(n)."""
    s = best = sum(b[:w])
    for i in range(w, len(b)):
        s += b[i] - b[i - w]
        best = max(best, s)
    return best
```

## Ejemplo ejecutable
```python ejemplo
import random, time
random.seed(1)
b = [random.randint(-5, 5) for _ in range(2000)]
assert contar_cuadratico(b, 4) == contar_suma_k(b, 4)
big = [random.randint(-5, 5) for _ in range(10**6)]
t = time.perf_counter(); r = contar_suma_k(big, 10); dt = time.perf_counter() - t
print("n=2000 coinciden; n=10^6 →", r, " en <5 s:", dt < 5)
print("máxima ventana de 3 en [1, 2, 3, -3, 1, 2]:", max_ventana([1, 2, 3, -3, 1, 2], 3))
```
```text salida
n=2000 coinciden; n=10^6 → 181930315  en <5 s: True
máxima ventana de 3 en [1, 2, 3, -3, 1, 2]: 6
```

## Adaptación
- «Media igual a $m$»: resta $m$ a cada elemento y cuenta suma 0.
- Si los datos se generan con una función del enunciado, úsala tal cual para que el resultado coincida.

## Alternativas
- `np.cumsum` + `np.unique` (vectorizado).

## Problemas frecuentes
- Olvidar `vistos[0] = 1` (tramos que empiezan en el primer elemento).
- Actualizar `vistos[P]` antes de consultar (cuenta tramos vacíos cuando K = 0).
