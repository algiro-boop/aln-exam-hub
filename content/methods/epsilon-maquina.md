---
id: epsilon-maquina
title: Épsilon de máquina y unidad de redondeo
tema: 2
bloque: Representación
summary: ε = 2^−52 ≈ 2.22·10⁻¹⁶ es la distancia de 1 al siguiente double; el error relativo de redondear es ≤ ε/2. Se calcula dividiendo por 2 hasta que 1 + ε == 1.
chooseIf: Piden calcular ε, explicar por qué 1 + x == 1, o acotar errores de redondeo.
aliases: [epsilon de maquina, epsilon, unidad de redondeo, precision de maquina, np.finfo eps, ulp]
tags: [representacion, epsilon, redondeo, precision, error de maquina]
keywords: [1 + eps == 1, dividir por 2 hasta que, error relativo maximo de redondeo, 2.22e-16, separacion entre numeros consecutivos, ulp, np.spacing]
functions: [np.finfo, np.spacing, np.nextafter, sys.float_info]
needs:
  - "Nada (o el tipo de dato)"
conditions:
  - "Aritmética binaria con redondeo al más cercano"
solves:
  - "Calcular ε"
  - "Separación entre números representables"
  - "Cotas de redondeo"
simpler: []
alternatives: []
related: [coma-flotante, truncamiento-redondeo, propagacion-errores]
goals: [coma-flotante]
exams:
  - "Primer parcial 24-25 · Ej.2c (error de máquina ε en f(x))"
source: T2_2 Representación numérica
priority: 2
---
## Cuándo utilizarlo
- Calcular ε, justificar por qué un algoritmo deja de mejorar, acotar redondeo.

## Cuándo NO utilizarlo
- Confundirlo con el menor número positivo (eso es `tiny`/subnormal).

## Fórmula
$\varepsilon=2^{-52}$; $\;fl(x)=x(1+\delta)$ con $|\delta|\le\varepsilon/2$. Separación cerca de $x$: $\approx\varepsilon|x|$.

## Código mínimo
```python minimo
import numpy as np

eps = 1.0
while 1.0 + eps / 2 != 1.0:
    eps /= 2
print(eps, np.finfo(float).eps)
```

## Implementación manual
```python manual
import numpy as np

def epsilon_maquina(tipo=np.float64):
    uno, eps = tipo(1), tipo(1)
    while uno + eps / tipo(2) != uno:
        eps = eps / tipo(2)
    return eps
```

## Ejemplo ejecutable
```python ejemplo
print("float64:", epsilon_maquina(np.float64), " float32:", epsilon_maquina(np.float32))
print("separación junto a 1e16:", np.spacing(1e16), "→ 1e16 + 1 == 1e16:", 1e16 + 1 == 1e16)
```
```text salida
float64: 2.220446049250313e-16  float32: 1.1920929e-07
separación junto a 1e16: 2.0 → 1e16 + 1 == 1e16: True
```

## Adaptación
- Cambia el tipo (`np.float32`, `np.float16`) para ver otros formatos.

## Alternativas
- `np.finfo(np.float64).eps`, `sys.float_info.epsilon`.

## Problemas frecuentes
- Confundir ε (relativo) con el mínimo representable (absoluto).
