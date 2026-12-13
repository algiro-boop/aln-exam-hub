---
id: coma-flotante
title: Representación en coma flotante (IEEE 754 doble precisión)
tema: 2
bloque: Representación
summary: Un double tiene 1 bit de signo, 11 de exponente (sesgo 1023) y 52 de mantisa con bit implícito: x = (−1)^s · 1.f · 2^(e−1023). Exponente 0 → subnormales; exponente 2047 → inf/NaN.
chooseIf: Piden decodificar/codificar bits, mayor/menor número representable, subnormales o por qué un número no es exacto.
aliases: [coma flotante, ieee 754, doble precision, mantisa, exponente, sesgo, bias, subnormales, float64]
tags: [representacion, coma flotante, bits, mantisa, exponente, ieee754, precision]
keywords: [1 bit de signo 11 de exponente 52 de mantisa, sesgo 1023, bit implicito, numero subnormal, mayor numero representable, menor numero positivo, overflow underflow, decodificar una cadena de bits, inf nan]
functions: [struct.pack, struct.unpack, np.finfo, float.hex]
needs:
  - "El número o la cadena de 64 bits"
conditions:
  - "Formato binary64 (salvo que el enunciado defina otro)"
solves:
  - "Decodificar/codificar bits"
  - "Límites del formato (máximo, mínimo normal/subnormal)"
  - "Formatos de juguete con otros tamaños"
simpler: []
alternatives: []
related: [epsilon-maquina, conversion-binaria, cancelacion-catastrofica]
goals: [coma-flotante]
exams:
  - "Teoría y ejercicios T2 (Parte 1 principalmente)"
source: T2_2 Representación numérica
priority: 2
---
## Cuándo utilizarlo
- Codificar/decodificar números, límites del formato, explicar overflow/underflow.

## Cuándo NO utilizarlo
- Para errores de algoritmos: ver épsilon de máquina y cancelación.

## Fórmula
Normal ($1\le e\le2046$): $x=(-1)^s\,(1+f/2^{52})\,2^{e-1023}$.
Subnormal ($e=0$): $x=(-1)^s\,(f/2^{52})\,2^{-1022}$.
Máximo $\approx1.798\times10^{308}$; mínimo normal $2^{-1022}\approx2.2\times10^{-308}$; mínimo subnormal $2^{-1074}\approx4.9\times10^{-324}$.
Formato genérico con $t$ bits de mantisa y sesgo $B$: igual sustituyendo $52\to t$, $1023\to B$.

## Código mínimo
```python minimo
import struct

x = -6.25                                                   # <- número
bits = format(struct.unpack(">Q", struct.pack(">d", x))[0], "064b")
s, e, f = bits[0], bits[1:12], bits[12:]
print(s, e, f[:12] + "...", " exponente real:", int(e, 2) - 1023)
```

## Implementación manual
```python manual
import struct

def a_bits(x):
    return format(struct.unpack(">Q", struct.pack(">d", x))[0], "064b")

def desde_bits(bits, t=52, k=11):
    """Decodifica a mano un formato con 1 + k + t bits (por defecto, binary64)."""
    sesgo = 2**(k - 1) - 1
    s = int(bits[0]); e = int(bits[1:1 + k], 2); f = int(bits[1 + k:], 2)
    if e == 2**k - 1:
        return float("nan") if f else (-1)**s * float("inf")
    if e == 0:                                   # subnormal
        return (-1)**s * (f / 2**t) * 2.0**(1 - sesgo)
    return (-1)**s * (1 + f / 2**t) * 2.0**(e - sesgo)
```

## Ejemplo ejecutable
```python ejemplo
for x in [-6.25, 0.1, 5e-324]:
    b = a_bits(x)
    print(f"{x!r:>8}: s={b[0]} e={int(b[1:12], 2):4d} → {desde_bits(b)!r}")
import numpy as np
fi = np.finfo(np.float64)
print("máximo:", fi.max, " mínimo normal:", fi.tiny, " mínimo subnormal:", 2.0**-1074)
print("formato de juguete 1+3+4 bits, '0 110 1010':", desde_bits("01101010", t=4, k=3))
```
```text salida
-6.25: s=1 e=1025 → -6.25
     0.1: s=0 e=1019 → 0.1
  5e-324: s=0 e=   0 → 5e-324
máximo: 1.7976931348623157e+308  mínimo normal: 2.2250738585072014e-308  mínimo subnormal: 5e-324
formato de juguete 1+3+4 bits, '0 110 1010': 13.0
```

## Adaptación
- Para formatos inventados en el enunciado, cambia `t` (bits de mantisa) y `k` (bits de exponente) y revisa el sesgo que indiquen.

## Alternativas
- `x.hex()` muestra mantisa y exponente en hexadecimal.

## Problemas frecuentes
- Olvidar el bit implícito (1.f) en normales o ponerlo en subnormales.
- El exponente de subnormales es $1-\text{sesgo}$, no $-\text{sesgo}$.
