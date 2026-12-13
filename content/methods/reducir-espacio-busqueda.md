---
id: reducir-espacio-busqueda
title: Reducir el espacio de búsqueda (podas, propiedades, iterar sobre lo correcto)
tema: 1
bloque: Algoritmos
summary: En lugar de probar todos los n ≤ N, itera sobre los candidatos posibles (p. ej. solo cuadrados: √N candidatos), descarta con propiedades necesarias (módulo 9, paridad, primalidad de un coeficiente) y corta en cuanto se sepa la respuesta.
chooseIf: La fuerza bruta funciona para N pequeño pero no para N grande (10⁹, 10¹⁶), o piden justificar cómo reducir el espacio de búsqueda.
aliases: [reducir espacio de busqueda, poda, fuerza bruta, optimizar algoritmo, descartar candidatos, modulo 9, prueba del nueve]
tags: [algoritmos, eficiencia, poda, fuerza bruta, propiedades, modulo]
keywords: [por que es ineficiente comprobar todos los numeros, descartar candidatos a priori, suma de digitos mismo resto modulo 9, iterar solo sobre cuadrados, cotas de los coeficientes, simetria, salir del bucle antes, explica las decisiones de diseño]
functions: [math.isqrt, itertools.combinations, itertools.product]
needs:
  - "Una solución por fuerza bruta (para verificar) y propiedades del problema"
conditions:
  - "Las propiedades usadas deben ser necesarias (demostradas)"
solves:
  - "Justificar la ineficiencia de la fuerza bruta"
  - "Diseñar podas válidas"
  - "Escalar a N grande"
simpler: []
alternatives: []
related: [primos-criba, digitos-y-particiones, medir-tiempo-complejidad, memoizacion-dp]
goals: [algoritmo]
exams:
  - "Primer parcial 25-26 · Ej.1 (números Z: solo cuadrados y propiedad del 9)"
  - "Primer parcial 24-25 · Prob.1 (acotar a y b; b primo)"
  - "Primer parcial 22-23 · Ej.1 y 23-24 · Ej.1 (tests con N hasta 10¹⁶)"
source: T1 Pensamiento algorítmico
priority: 1
---
## Cuándo utilizarlo
- Tests con $N$ creciente (10⁴ → 10⁹ → 10¹⁶) y límite de tiempo.
- «Explica qué estrategia usas para reducir el espacio de búsqueda».

## Cuándo NO utilizarlo
- Si una poda no está demostrada, puede eliminar soluciones: verifica contra la fuerza bruta en $N$ pequeño.

## Fórmula
Iterar sobre la raíz: $n=r^2\le N$ ⇒ solo $\sqrt N$ candidatos.
Prueba del 9: $n\equiv s(n)\pmod 9$ ($s$ = suma de dígitos), porque $10^k\equiv1\pmod9$. Si se exige $s(n)=r$ con $n=r^2$: $r^2\equiv r\pmod 9$ ⇒ $r\equiv0$ o $1\pmod9$ (descarta 7/9 de los candidatos).

## Código mínimo
```python minimo
import math

N = 10**12                                         # <- cota
r_max = math.isqrt(N)
cands = [r for r in range(1, r_max + 1) if r % 9 in (0, 1)]   # <- poda por módulo 9
print(len(cands), "candidatos de", N)
```

## Implementación manual
```python manual
import math

def suma_digitos(n):
    return sum(map(int, str(n)))

def fuerza_bruta(N):
    """Cuadrados n <= N cuya suma de dígitos es su raíz (comprobando TODOS los n)."""
    return [n for n in range(1, N + 1)
            if math.isqrt(n)**2 == n and suma_digitos(n) == math.isqrt(n)]

def optimizado(N):
    """Mismo resultado iterando sobre r y descartando r ≢ 0, 1 (mod 9)."""
    return [r * r for r in range(1, math.isqrt(N) + 1)
            if r % 9 in (0, 1) and suma_digitos(r * r) == r]
```

## Ejemplo ejecutable
```python ejemplo
import time
assert fuerza_bruta(10**5) == optimizado(10**5)          # validar la poda en N pequeño
t = time.perf_counter(); res = optimizado(10**14); dt = time.perf_counter() - t
print("resultado:", res, " rápido:", dt < 5)
```
```text salida
resultado: [1, 81]  rápido: True
```

## Adaptación
- Escribe primero la fuerza bruta, verifica con los ejemplos del enunciado y úsala para validar cada optimización.
- Acota: si la suma de dígitos de $n\le10^{k}$ es como mucho $9k$, la raíz $r$ también está acotada (aquí $r\le 9\cdot15$ para $N\le10^{14}$, otra poda).

## Alternativas
- Precomputar (criba, tablas) y memoizar.

## Problemas frecuentes
- Podas «intuitivas» sin demostrar que eliminan soluciones válidas.
- Convertir a `str` dentro de bucles enormes cuando bastaría aritmética.
