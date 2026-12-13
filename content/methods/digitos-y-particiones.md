---
id: digitos-y-particiones
title: Dígitos de un número y particiones de su representación
tema: 1
bloque: Algoritmos
summary: Extraer dígitos (str o divmod), recorrer todas las formas de partir una cadena de dígitos en 2 o más trozos (2^(k−1) cortes, recursivo con poda) y construir directamente el siguiente/anterior número con una propiedad de dígitos.
chooseIf: El problema define números por sus dígitos (todos pares, suma de partes, palíndromos…) o pide el mínimo número de operaciones ±1 hasta un número con cierta propiedad.
aliases: [digitos, particiones de digitos, partir un numero, cortes, suma de partes, numeros con todos los digitos pares, palindromos]
tags: [algoritmos, digitos, particiones, recursion, cadenas, construccion]
keywords: [dividir la representacion decimal en partes, sumar los trozos, todos sus digitos son pares, minimo numero de pulsaciones +1 -1, siguiente numero con la propiedad, divmod 10, itertools.combinations de posiciones de corte]
functions: [str, divmod, itertools.combinations]
needs:
  - "El número (o su cadena de dígitos)"
conditions:
  - "Las particiones crecen como 2^(k−1): poda si la suma ya supera el objetivo"
solves:
  - "Comprobar si alguna partición suma un objetivo"
  - "Siguiente/anterior número con dígitos válidos"
simpler: []
alternatives: []
related: [reducir-espacio-busqueda, memoizacion-dp]
goals: [algoritmo]
exams:
  - "Primer parcial 23-24 · Ej.1 (dígitos pares y mínimo nº de pulsaciones)"
  - "Primer parcial 25-26 · Ej.1 (partir la representación decimal en partes)"
source: T1 Pensamiento algorítmico
priority: 1
---
## Cuándo utilizarlo
- Propiedades definidas sobre los dígitos.

## Cuándo NO utilizarlo
- Recorrer números uno a uno (±1) hasta encontrar uno válido cuando $N\sim10^{16}$: **construye** el número directamente.

## Fórmula
Una cadena de $k$ dígitos tiene $2^{k-1}-1$ particiones en ≥2 partes (cada hueco: cortar o no).

## Código mínimo
```python minimo
def alguna_particion_suma(s, objetivo, partes=0):
    """¿Se puede partir la cadena s en trozos (≥2 en total) que sumen objetivo?"""
    if not s:
        return objetivo == 0 and partes >= 2
    for i in range(1, len(s) + 1):
        v = int(s[:i])
        if v > objetivo: break                       # poda
        if alguna_particion_suma(s[i:], objetivo - v, partes + 1):
            return True
    return False

print(alguna_particion_suma("9801", 99))             # <- 98 + 01 = 99
```

## Implementación manual
```python manual
def todos_pares(n):
    return all(int(c) % 2 == 0 for c in str(abs(n)))

def siguiente_todo_par(n):
    """Menor m >= n (n >= 0) con todos los dígitos pares, construido dígito a dígito."""
    s = str(n)
    for i, c in enumerate(s):
        d = int(c)
        if d % 2:                                     # primer dígito impar
            if d == 9:                                # 9 -> hay que acarrear
                return siguiente_todo_par((int(s[:i] or 0) + 1) * 10**(len(s) - i))
            return int(s[:i] + str(d + 1) + "0" * (len(s) - i - 1))
    return n

def anterior_todo_par(n):
    """Mayor m <= n (n >= 0) con todos los dígitos pares."""
    s = str(n)
    for i, c in enumerate(s):
        d = int(c)
        if d % 2:
            return int(s[:i] + str(d - 1) + "8" * (len(s) - i - 1))
    return n
```

## Ejemplo ejecutable
```python ejemplo
for n in [2019, 1999, 35, 10**15 + 3]:
    a, b = anterior_todo_par(n), siguiente_todo_par(n)
    print(f"n={n}: anterior={a} siguiente={b} pulsaciones mín={min(n - a, b - n)}")
assert all(todos_pares(siguiente_todo_par(n)) and todos_pares(anterior_todo_par(n)) for n in range(5000))
print("comprobado para n < 5000")
```
```text salida
n=2019: anterior=2008 siguiente=2020 pulsaciones mín=1
n=1999: anterior=888 siguiente=2000 pulsaciones mín=1
n=35: anterior=28 siguiente=40 pulsaciones mín=5
n=1000000000000003: anterior=888888888888888 siguiente=2000000000000000 pulsaciones mín=111111111111115
comprobado para n < 5000
```

## Adaptación
- Para negativos, trabaja con $|n|$ y ajusta la dirección (+1 acerca a 0).
- Verifica siempre con fuerza bruta (recorrer ±1) en un rango pequeño.

## Alternativas
- `itertools.combinations(range(1, k), r)` para generar posiciones de corte.

## Problemas frecuentes
- Acarreos con el dígito 9.
- Ceros a la izquierda en los trozos ("01" vale 1).
