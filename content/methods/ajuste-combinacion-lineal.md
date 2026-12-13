---
id: ajuste-combinacion-lineal
title: Ajuste de una combinación lineal de funciones (ecuaciones normales)
tema: 3
bloque: Ajuste
summary: Modelo f(x) = Σ a_j f_j(x) con funciones base dadas (log, sin, potencias…); lineal en los a_j ⇒ sistema A a = b con A_kj = Σ f_j f_k.
chooseIf: El modelo es lineal en los parámetros aunque las funciones base no sean polinomios (a₀ + a₁ log x + …, a·sin x + b·cos x).
aliases: [combinacion lineal de funciones, funciones base, ecuaciones normales, minimos cuadrados general, lstsq, ajuste trigonometrico]
tags: [ajustar, minimos cuadrados, funciones base, sistema lineal, ecuaciones normales, modelo lineal en parametros]
keywords: [a0 + a1 log x + a2 log^2 x, A_kj = sum f_j f_k, b_k = sum f_k y, base trigonometrica, sin^k x, modelo lineal en los coeficientes, np.linalg.lstsq]
functions: [np.linalg.solve, np.linalg.lstsq, np.column_stack]
needs:
  - "Datos (x_i, y_i) y las funciones base f_j"
conditions:
  - "Modelo lineal en los parámetros a_j"
  - "Funciones base linealmente independientes en los datos"
solves:
  - "Construir A y b de las ecuaciones normales"
  - "Coeficientes del modelo y su derivada analítica"
simpler: [ajuste-polinomico]
alternatives: [ajuste-polinomico, ajuste-no-lineal]
related: [derivar-datos-ruido, linealizacion]
goals: [ajustar]
exams:
  - "Final enero 24-25 · Ej.2b (base 1, log x, log² x, log³ x y derivada analítica)"
source: T3_5 (Ajuste de combinaciones lineales de funciones)
priority: 1
---
## Cuándo utilizarlo
- El enunciado da un modelo $\sum a_j f_j(x)$ con funciones conocidas.
- Quieres derivar el modelo analíticamente: $f'(x)=\sum a_j f_j'(x)$.

## Cuándo NO utilizarlo
- Parámetros dentro de las funciones ($\cos(bx+1)$, $e^{-\lambda t}$): no es lineal → ajuste no lineal.

## Fórmula
$$A_{kj}=\sum_i f_j(x_i)f_k(x_i),\qquad b_k=\sum_i f_k(x_i)\,y_i,\qquad A\,\mathbf a=\mathbf b$$
Equivale a $M^TM\mathbf a=M^T\mathbf y$ con $M_{ij}=f_j(x_i)$.

## Código mínimo
```python minimo
import numpy as np

x = np.linspace(1, 100, 21)                            # <- datos
y = 4.6 + 1.2 * np.sqrt(x)                             # <- valores
base = [lambda t: np.ones_like(t), np.log, lambda t: np.log(t)**2, lambda t: np.log(t)**3]  # <- f_j
M = np.column_stack([f(x) for f in base])
a = np.linalg.lstsq(M, y, rcond=None)[0]
print(a)
```

## Implementación manual
```python manual
import numpy as np

def ajuste_base(x, y, base):
    """Ecuaciones normales A a = b para f(x) = sum a_j f_j(x)."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    m = len(base)
    A = np.zeros((m, m)); b = np.zeros(m)
    for k in range(m):
        for j in range(m):
            A[k, j] = np.sum(base[j](x) * base[k](x))
        b[k] = np.sum(base[k](x) * y)
    return np.linalg.solve(A, b)
```

## Ejemplo ejecutable
```python ejemplo
x = np.linspace(1, 100, 21)
y = 4.6 + 1.2 * np.sqrt(x)
base = [lambda t: np.ones_like(t), np.log, lambda t: np.log(t)**2, lambda t: np.log(t)**3]
a = ajuste_base(x, y, base)
df = lambda t: (a[1] + 2*a[2]*np.log(t) + 3*a[3]*np.log(t)**2) / t   # derivada analítica del modelo
for t in [4.0, 25.0, 81.0]:
    print(f"x={t:5.1f}  f'≈{df(t):.4f}  exacta={0.6/np.sqrt(t):.4f}")
```
```text salida
x=  4.0  f'≈0.2764  exacta=0.3000
x= 25.0  f'≈0.1215  exacta=0.1200
x= 81.0  f'≈0.0654  exacta=0.0667
```

La base logarítmica no contiene $\sqrt x$ exactamente: el ajuste es bueno en el centro del rango y peor cerca de los extremos (en $x=4$ la derivada falla un 8 %). Derivar un ajuste siempre amplifica el error del modelo en los bordes.

## Adaptación
- Cambia la lista `base` (cada elemento debe aceptar arrays). La constante es `lambda t: np.ones_like(t)`.
- Para la derivada, deriva cada $f_j$ a mano.

## Alternativas
- `np.linalg.lstsq(M, y)` (más estable que las ecuaciones normales).

## Problemas frecuentes
- Base constante escrita como `lambda t: 1` (devuelve un escalar, no un array).
- Ecuaciones normales mal condicionadas si las funciones base son casi dependientes.
