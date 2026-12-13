---
id: estabilidad-algoritmos
title: Estabilidad de algoritmos (recurrencias, orden de las operaciones)
tema: 2
bloque: Estabilidad
summary: Un algoritmo es inestable si amplifica los errores de redondeo más de lo que justifica el condicionamiento del problema. Ejemplos típicos: recurrencias hacia delante que crecen, sumar en mal orden, restas de casi iguales.
chooseIf: Un cálculo da resultados absurdos aunque la fórmula sea correcta, o piden comparar dos algoritmos para el mismo problema.
aliases: [estabilidad, algoritmo inestable, recurrencia inestable, propagacion del redondeo, suma compensada, kahan]
tags: [estabilidad, redondeo, recurrencia, algoritmo, orden de las operaciones]
keywords: [recurrencia hacia delante, recurrencia hacia atras, el error se multiplica en cada paso, sumar de menor a mayor, kahan, mismo problema distinto algoritmo]
functions: [math.fsum]
needs:
  - "Dos algoritmos o una recurrencia"
conditions:
  - "Problema bien condicionado (si no, la culpa no es del algoritmo)"
solves:
  - "Detectar y explicar la inestabilidad"
  - "Proponer un algoritmo estable"
simpler: []
alternatives: []
related: [cancelacion-catastrofica, condicionamiento-funcion]
goals: [condicionamiento, coma-flotante]
exams:
  - "Teoría y ejercicios T2 (Parte 1)"
source: T2_3 Estabilidad y condicionamiento
priority: 3
---
## Cuándo utilizarlo
- Comparar algoritmos para el mismo problema; explicar por qué una recurrencia «explota».

## Cuándo NO utilizarlo
- Si el problema está mal condicionado: ningún algoritmo lo arregla.

## Fórmula
Recurrencia $I_n=1-nI_{n-1}$ (con $I_n=\int_0^1x^ne^{x-1}dx$): un error $\delta$ en $I_0$ se convierte en $n!\,\delta$. Hacia atrás, $I_{n-1}=(1-I_n)/n$, el error se divide por $n$.

## Código mínimo
```python minimo
import math

I = 1 - math.exp(-1)                 # I_0
for n in range(1, 21):               # <- hacia delante: inestable
    I = 1 - n * I
print(I)                             # el valor real está en (0, 0.05)
```

## Implementación manual
```python manual
import math

def hacia_delante(N):
    I = 1 - math.exp(-1)
    for n in range(1, N + 1):
        I = 1 - n * I
    return I

def hacia_atras(N, M=40):
    I = 0.0                          # valor inicial burdo en n = M
    for n in range(M, N, -1):
        I = (1 - I) / n
    return I
```

## Ejemplo ejecutable
```python ejemplo
from scipy.integrate import quad
ref = quad(lambda x: x**20 * math.exp(x - 1), 0, 1)[0]
print(f"I_20 delante = {hacia_delante(20):.6e}")
print(f"I_20 atrás   = {hacia_atras(20):.6e}")
print(f"referencia   = {ref:.6e}")
s = 0.0
for _ in range(10):
    s += 0.1                          # suma ingenua, redondeo en cada paso
print("sumar 0.1 diez veces con +=:", s, " fsum:", math.fsum([0.1]*10))
```
```text salida
I_20 delante = -3.019239e+01
I_20 atrás   = 4.554488e-02
referencia   = 4.554488e-02
sumar 0.1 diez veces con +=: 0.9999999999999999  fsum: 1.0
```

## Adaptación
- Analiza cómo se multiplica un error inicial en cada paso: si el factor es >1 y crece, invierte la recurrencia.

## Alternativas
- `math.fsum` para sumas largas.

## Problemas frecuentes
- Desde Python 3.12, `sum()` de floats ya usa suma compensada: para ver el efecto del redondeo acumulado usa un bucle con `+=`.
- Atribuir el error al condicionamiento cuando el problema es el algoritmo.
