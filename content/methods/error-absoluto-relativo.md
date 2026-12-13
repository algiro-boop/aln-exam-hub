---
id: error-absoluto-relativo
title: Error absoluto, relativo y cifras significativas
tema: 2
bloque: Errores
summary: E_a = |x − x̃|, E_r = |x − x̃|/|x|. Cifras significativas correctas ≈ −log10(2·E_r). El error relativo es el que permite comparar magnitudes de distinta escala.
chooseIf: Piden comparar una aproximación con el valor exacto, cuántas cifras son correctas, o el error de un método frente a la solución exacta.
aliases: [error absoluto, error relativo, cifras significativas, error porcentual, medida del error]
tags: [errores, error absoluto, error relativo, cifras significativas, comparar con exacta]
keywords: [comparar con el valor exacto, error relativo maximo, cuantas cifras correctas, error en los nodos, error relativo menor que 1e-6, porcentaje]
functions: [np.abs, np.max, np.log10]
needs:
  - "Valor exacto (o de referencia) y aproximado"
conditions:
  - "x ≠ 0 para el error relativo"
solves:
  - "Calcular errores absoluto y relativo"
  - "Cifras significativas correctas"
  - "Error máximo sobre una malla"
simpler: []
alternatives: []
related: [propagacion-errores, truncamiento-redondeo, epsilon-maquina]
goals: [error, comparar-metodos]
exams:
  - "Primer parcial 23-24 · Ej.2 y Tercer parcial 22-23 · Ej.1 (error relativo máximo frente a la solución exacta)"
source: T2_1 Medida del error
priority: 1
---
## Cuándo utilizarlo
- «¿Cuál es el error absoluto y relativo?», «error relativo máximo en los nodos», «cifras correctas».

## Cuándo NO utilizarlo
- Error relativo con valores exactos ≈0: usa el absoluto (o un error relativo con $\max(|x|,\delta)$).

## Fórmula
$$E_a=|x-\tilde x|,\qquad E_r=\frac{|x-\tilde x|}{|x|},\qquad \text{cifras}\approx\lfloor-\log_{10}(2E_r)\rfloor$$
Sobre una malla: $E=\max_i\frac{|f_i-\tilde f_i|}{|f_i|}$.

## Código mínimo
```python minimo
import numpy as np

exacto, aprox = np.pi, 22/7                 # <- valores
Ea = abs(exacto - aprox); Er = Ea / abs(exacto)
print(Ea, Er, int(np.floor(-np.log10(2*Er))))
```

## Implementación manual
```python manual
import numpy as np

def errores(exacto, aprox):
    exacto, aprox = np.asarray(exacto, float), np.asarray(aprox, float)
    Ea = np.abs(exacto - aprox)
    with np.errstate(divide="ignore", invalid="ignore"):
        Er = np.where(exacto != 0, Ea / np.abs(exacto), np.nan)
    return Ea, Er

def error_relativo_maximo(exacto, aprox):
    return float(np.nanmax(errores(exacto, aprox)[1]))
```

## Ejemplo ejecutable
```python ejemplo
Ea, Er = errores(np.pi, 355/113)
print(f"355/113: Ea = {Ea:.2e}  Er = {Er:.2e}  cifras ≈ {int(np.floor(-np.log10(2*Er)))}")
x = np.linspace(0.1, 1, 10)
print(f"error relativo máximo de sin(x)≈x−x³/6: {error_relativo_maximo(np.sin(x), x - x**3/6):.2e}")
```
```text salida
355/113: Ea = 2.67e-07  Er = 8.49e-08  cifras ≈ 6
error relativo máximo de sin(x)≈x−x³/6: 9.67e-03
```

## Adaptación
- Pasa arrays para errores por nodo; usa `np.max` para el máximo.

## Alternativas
- Norma del error: `np.linalg.norm(exacto - aprox) / np.linalg.norm(exacto)`.

## Problemas frecuentes
- Dividir por el aproximado en lugar del exacto.
- Dividir por cero en nodos donde la solución es 0.
