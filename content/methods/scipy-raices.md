---
id: scipy-raices
title: Raíces con SciPy/NumPy (brentq, root_scalar, fsolve, np.roots)
tema: 5
bloque: Raíces
summary: Funciones de biblioteca para comprobar resultados o cuando el enunciado no exige programar el método: brentq (cerrado, rápido), root_scalar (elige método), newton, fsolve (sistemas), np.roots (polinomios).
chooseIf: Necesitas una raíz fiable para verificar tu implementación, o el enunciado permite usar librerías.
aliases: [scipy optimize, brentq, root_scalar, fsolve, np.roots, raices con librerias, brent]
tags: [raices, scipy, biblioteca, verificacion, polinomio, sistema no lineal]
keywords: [comprobar con scipy, valor de referencia, raices de un polinomio, sistema de ecuaciones no lineales, metodo de brent]
functions: [scipy.optimize.brentq, scipy.optimize.root_scalar, scipy.optimize.newton, scipy.optimize.fsolve, np.roots]
needs:
  - "f y un intervalo (brentq) o valor inicial (newton/fsolve)"
conditions:
  - "Permitido usar librerías en el apartado"
solves:
  - "Raíz de referencia para comparar"
  - "Raíces de polinomios"
  - "Sistemas no lineales pequeños"
simpler: []
alternatives: [biseccion, newton-raphson, secante]
related: [busqueda-incremental, orden-convergencia]
goals: [raiz]
exams:
  - "Uso habitual para verificar las implementaciones propias en los ejercicios T5"
source: Documentación de SciPy; T5 (verificación)
priority: 2
---
## Cuándo utilizarlo
- Verificar el resultado de tu método; obtener la raíz «exacta» para calcular errores.

## Cuándo NO utilizarlo
- Si el enunciado pide programar el método: úsalo solo para comprobar.

## Fórmula
`brentq` combina bisección, secante e interpolación cuadrática inversa (siempre acotada).

## Código mínimo
```python minimo
import numpy as np
from scipy.optimize import brentq, root_scalar, fsolve

f = lambda x: x**3 - 2*x - 5                                  # <- función
print(brentq(f, 2, 3))                                        # <- intervalo con cambio de signo
print(root_scalar(f, x0=2, fprime=lambda x: 3*x**2 - 2, method="newton").root)
print(np.roots([1, 0, -2, -5]))                               # <- coeficientes del polinomio
print(fsolve(lambda v: [v[0]**2 + v[1]**2 - 4, v[0] - v[1]], [1, 1]))
```

## Implementación manual
```python manual
from scipy.optimize import root_scalar

def raiz_info(f, a, b, metodo="brentq"):
    r = root_scalar(f, bracket=[a, b], method=metodo)
    return r.root, r.iterations, r.function_calls
```

## Ejemplo ejecutable
```python ejemplo
for m in ["bisect", "brentq", "ridder", "toms748"]:
    r, it, nf = raiz_info(lambda x: x**3 - 2*x - 5, 2, 3, m)
    print(f"{m:8s} raíz={r:.12f} iteraciones={it:2d} evaluaciones={nf}")
```
```text salida
bisect   raíz=2.094551481541 iteraciones=39 evaluaciones=41
brentq   raíz=2.094551481542 iteraciones= 7 evaluaciones=8
ridder   raíz=2.094551481543 iteraciones= 6 evaluaciones=14
toms748  raíz=2.094551481543 iteraciones= 5 evaluaciones=11
```

## Adaptación
- Cambia `f`, el intervalo o el valor inicial. `np.roots` recibe coeficientes de mayor a menor grado.

## Alternativas
- Tus implementaciones de T5.

## Problemas frecuentes
- `brentq` exige cambio de signo; `fsolve` puede devolver un punto que no es raíz sin avisar (comprueba `f(r)`).
