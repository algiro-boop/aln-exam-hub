---
id: cancelacion-catastrofica
title: Cancelación catastrófica (restar números casi iguales)
tema: 2
bloque: Estabilidad
summary: Restar dos números muy próximos borra las cifras comunes y amplifica el error relativo. Se evita reescribiendo la fórmula: raíces de la cuadrática con q = −(b + sign(b)√Δ)/2, racionalizar, identidades trigonométricas, Taylor.
chooseIf: Una fórmula pierde precisión para ciertos valores (x grande/pequeño, b² ≫ 4ac) o piden una versión estable de una fórmula.
aliases: [cancelacion catastrofica, cancelacion, restar numeros parecidos, perdida de cifras, formula cuadratica estable, racionalizar]
tags: [estabilidad, cancelacion, redondeo, reescribir formula, cuadratica, precision]
keywords: [formula cuadratica naive, raices con mas-menos, b^2 >> 4ac, version estable, sqrt(x+1) - sqrt(x), 1 - cos(x), exp(x) - 1, multiplicar por el conjugado, vieta c/(a x1)]
functions: [np.expm1, np.log1p, np.hypot]
needs:
  - "La fórmula y los valores problemáticos"
conditions:
  - "Resta de magnitudes casi iguales"
solves:
  - "Detectar la pérdida de cifras"
  - "Reescribir la fórmula de forma estable"
simpler: []
alternatives: []
related: [estabilidad-algoritmos, propagacion-errores, condicionamiento-funcion, busqueda-parabolica]
goals: [condicionamiento, coma-flotante, error]
exams:
  - "Final junio 25-26 · Ej.1 (fórmula cuadrática naive frente a estable)"
source: T2_3 Estabilidad y condicionamiento
priority: 1
---
## Cuándo utilizarlo
- Resultados con muchas menos cifras correctas de las esperadas para ciertos valores.
- «Propón una versión estable».

## Cuándo NO utilizarlo
- Si el problema está **mal condicionado** en sí (ninguna reescritura lo arregla).

## Fórmula
Cuadrática: $q=-\tfrac12\big(b+\operatorname{sign}(b)\sqrt{b^2-4ac}\big)$, $\;x_1=q/a$, $\;x_2=c/q$.
$\sqrt{x+1}-\sqrt x=\dfrac{1}{\sqrt{x+1}+\sqrt x}$; $\;1-\cos x=2\sin^2\frac x2$; $\;e^x-1$ → `np.expm1`.

## Código mínimo
```python minimo
import math

a, b, c = 1.0, 1e8, 1.0                                   # <- coeficientes
q = -0.5 * (b + math.copysign(math.sqrt(b*b - 4*a*c), b))
print("estable:", q / a, c / q)
print("naive:  ", (-b + math.sqrt(b*b - 4*a*c)) / (2*a))   # pierde cifras
```

## Implementación manual
```python manual
import math

def raices_naive(a, b, c):
    d = math.sqrt(b*b - 4*a*c)
    return (-b + d) / (2*a), (-b - d) / (2*a)

def raices_estables(a, b, c):
    d = math.sqrt(b*b - 4*a*c)
    q = -0.5 * (b + math.copysign(d, b))
    return q / a, c / q
```

## Ejemplo ejecutable
```python ejemplo
a, b, c = 1.0, 1e8, 1.0
exacta = -1e-8 - 1e-24                 # raíz pequeña, desarrollo en serie
for nombre, fn in [("naive", raices_naive), ("estable", raices_estables)]:
    r = [x for x in fn(a, b, c) if abs(x) < 1][0]
    print(f"{nombre:8s} raíz pequeña = {r:.16e}  error relativo = {abs(r - exacta)/abs(exacta):.1e}")
x = 1e12
print(f"√(x+1)−√x: directo {math.sqrt(x+1) - math.sqrt(x):.10e}  reescrito {1/(math.sqrt(x+1) + math.sqrt(x)):.10e}")
```
```text salida
naive    raíz pequeña = -7.4505805969238281e-09  error relativo = 2.5e-01
estable  raíz pequeña = -1.0000000000000000e-08  error relativo = 1.7e-16
√(x+1)−√x: directo 5.0000380725e-07  reescrito 5.0000000000e-07
```

## Adaptación
- Identifica la resta problemática y busca una identidad que la elimine (conjugado, trigonometría, Taylor, funciones `expm1`/`log1p`).

## Alternativas
- Mayor precisión (`fractions`, `decimal`, `mpmath`) solo para verificar.

## Problemas frecuentes
- Aplicar la fórmula estable a ambas raíces con el mismo signo (una se calcula con $q/a$ y otra con $c/q$).
