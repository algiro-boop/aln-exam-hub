---
id: conversion-binaria
title: Conversión decimal ↔ binario (enteros y fracciones)
tema: 2
bloque: Representación
summary: Enteros: divisiones sucesivas entre 2. Fracciones: multiplicar por 2 y tomar la parte entera. 0.1 tiene desarrollo binario periódico, por eso no es exacto en coma flotante.
chooseIf: Piden pasar un número a binario (o desde binario), o explicar por qué 0.1 + 0.2 ≠ 0.3.
aliases: [conversion binaria, decimal a binario, binario a decimal, base 2, 0.1 no es exacto, cambio de base]
tags: [representacion, binario, base, conversion, fracciones]
keywords: [divisiones sucesivas entre 2, multiplicar por 2 la parte fraccionaria, periodico en binario, 0.1 + 0.2 != 0.3, cambio de base, bin(), int(s, 2)]
functions: [bin, int, fractions.Fraction, decimal.Decimal]
needs:
  - "El número y la base"
conditions:
  - "Fracciones: limitar el nº de bits (pueden ser infinitos)"
solves:
  - "Convertir enteros y fracciones"
  - "Explicar números no representables"
simpler: []
alternatives: []
related: [coma-flotante, epsilon-maquina]
goals: [coma-flotante]
exams:
  - "Teoría y ejercicios T2 (Parte 1)"
source: T2_2 Representación numérica
priority: 3
---
## Cuándo utilizarlo
- Conversiones a mano/código; justificar errores de representación.

## Cuándo NO utilizarlo
- —

## Fórmula
$0.1_{10}=0.0\overline{0011}_2$ (periódico) ⇒ se redondea.

## Código mínimo
```python minimo
from decimal import Decimal

print(bin(45), int("101101", 2))           # <- enteros
print(Decimal(0.1))                         # valor real almacenado para 0.1
```

## Implementación manual
```python manual
def frac_a_binario(x, bits=20):
    """Parte fraccionaria de x (0 <= x < 1) en binario, multiplicando por 2."""
    s = "0."
    for _ in range(bits):
        x *= 2
        d = int(x); s += str(d); x -= d
        if x == 0:
            break
    return s

def entero_a_base(n, b=2):
    dig = "0123456789ABCDEF"; s = ""
    while n > 0:
        s = dig[n % b] + s; n //= b
    return s or "0"
```

## Ejemplo ejecutable
```python ejemplo
print(frac_a_binario(0.625), frac_a_binario(0.1, 24))
print(entero_a_base(45), entero_a_base(255, 16))
print("0.1 + 0.2 == 0.3?", 0.1 + 0.2 == 0.3, " diferencia:", 0.1 + 0.2 - 0.3)
```
```text salida
0.101 0.000110011001100110011001
101101 FF
0.1 + 0.2 == 0.3? False  diferencia: 5.551115123125783e-17
```

## Adaptación
- Cambia `bits` y la base.

## Alternativas
- `float.hex()`, `fractions.Fraction(x)` para ver el valor exacto almacenado.

## Problemas frecuentes
- Comparar flotantes con `==`: usa `math.isclose`.
