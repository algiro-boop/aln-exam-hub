---
id: ajuste-no-lineal
title: Ajuste no lineal (minimizar la función de pérdida)
tema: 3
bloque: Ajuste
summary: Si los parámetros aparecen dentro de funciones no lineales (cos(bx+1), e^{-λt}), define S(θ) = Σ(y − ŷ)² y minimízala (descenso de gradiente, secante sobre S', curve_fit, minimize).
chooseIf: El modelo NO es lineal en los parámetros y no se puede linealizar limpiamente.
aliases: [ajuste no lineal, funcion de perdida, minimizar el error cuadratico, curve_fit, minimize, minimos cuadrados no lineales]
tags: [ajustar, no lineal, perdida, optimizacion, parametros, minimizar, modelo]
keywords: [por que no se pueden usar las ecuaciones normales, funcion de perdida S(a b), error cuadratico medio, a cos(b x + 1), A e^(-lambda t), parametro concentrado A*(lambda), scipy.optimize.minimize, curve_fit, valor inicial]
functions: [scipy.optimize.curve_fit, scipy.optimize.minimize]
needs:
  - "Datos (x_i, y_i), el modelo ŷ(x; θ) y un valor inicial razonable"
conditions:
  - "Valor inicial cercano (puede haber mínimos locales)"
solves:
  - "Explicar por qué no sirven las ecuaciones normales"
  - "Escribir la función de pérdida"
  - "Minimizarla con el método pedido"
simpler: [linealizacion]
alternatives: [descenso-gradiente, secante-optimizacion, linealizacion]
related: [newton-optimizacion, calidad-ajuste]
goals: [ajustar]
exams:
  - "Parcial 2 25-26 · Ej.2 (a cos(bx+1) − 1/5 con descenso de gradiente)"
  - "Final enero 25-26 · Ej.2c (A e^(−λt): A*(λ) y secante sobre S*(λ))"
source: T3_5 (Ajuste) + T5 (búsqueda de raíces aplicada a S'); técnica de los exámenes Parte 2
priority: 1
---
## Cuándo utilizarlo
- Modelo con parámetros dentro de funciones no lineales.
- Piden definir la **función de pérdida** y minimizarla con un método dado.

## Cuándo NO utilizarlo
- Modelo lineal en los parámetros: ecuaciones normales (solución directa y única).

## Fórmula
$S(\theta)=\sum_i\big(y_i-\hat y(x_i;\theta)\big)^2$ (o su media, ECM). Las ecuaciones normales requieren $\hat y$ lineal en $\theta$; si no, $\nabla S=0$ es un sistema **no lineal**.
Parámetro concentrado: para $\hat y=Ae^{-\lambda t}$, $A^*(\lambda)=\dfrac{\sum y_ie^{-\lambda t_i}}{\sum e^{-2\lambda t_i}}$ y se minimiza $S^*(\lambda)=S(A^*(\lambda),\lambda)$ en una variable.

## Código mínimo
```python minimo
import numpy as np
from scipy.optimize import curve_fit

t = np.array([0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0])        # <- datos
y = 5.0 * np.exp(-0.6 * t)                                # <- valores
modelo = lambda t, A, lam: A * np.exp(-lam * t)           # <- modelo
p, _ = curve_fit(modelo, t, y, p0=[1.0, 0.1])             # <- valor inicial
print(p)
```

## Implementación manual
```python manual
import numpy as np

def secante_1d(g, x0, x1, tol=1e-10, max_iter=100):
    """Raíz de g (aquí g = S'), método de la secante."""
    g0, g1 = g(x0), g(x1)
    for _ in range(max_iter):
        if g1 == g0:
            break
        x0, x1 = x1, x1 - g1 * (x1 - x0) / (g1 - g0)
        g0, g1 = g1, g(x1)
        if abs(x1 - x0) < tol * max(1.0, abs(x1)):
            break
    return x1

def ajuste_exponencial_concentrado(t, y, lam0=0.1, lam1=1.0):
    A_opt = lambda lam: np.sum(y * np.exp(-lam * t)) / np.sum(np.exp(-2 * lam * t))
    S = lambda A, lam: np.sum((y - A * np.exp(-lam * t))**2)
    S_star = lambda lam: S(A_opt(lam), lam)
    dS = lambda lam, h=1e-6: (S_star(lam + h) - S_star(lam - h)) / (2 * h)
    lam = secante_1d(dS, lam0, lam1)
    return A_opt(lam), lam
```

## Ejemplo ejecutable
```python ejemplo
rng = np.random.default_rng(4)
t = np.linspace(0, 4, 9)
y = 5.0 * np.exp(-0.6 * t) * (1 + rng.normal(0, 0.01, t.size))
A, lam = ajuste_exponencial_concentrado(t, y)
print(f"A ≈ {A:.4f}  λ ≈ {lam:.4f}   (reales 5 y 0.6)")
from scipy.optimize import minimize
res = minimize(lambda v: np.sum((y - v[0] * np.exp(-v[1] * t))**2), x0=[1.0, 0.1])
print(f"minimize: A ≈ {res.x[0]:.4f}  λ ≈ {res.x[1]:.4f}")
```
```text salida
A ≈ 4.9836  λ ≈ 0.5969   (reales 5 y 0.6)
minimize: A ≈ 4.9836  λ ≈ 0.5969
```

## Adaptación
- Escribe tu `modelo` y la pérdida; elige `p0`/`x0` mirando una gráfica de los datos.
- Si el enunciado exige un método concreto (descenso de gradiente, secante), úsalo y compara con `minimize` solo como verificación.

## Alternativas
- `scipy.optimize.curve_fit`, `scipy.optimize.minimize`.
- Descenso de gradiente con gradiente numérico (ver ficha).

## Problemas frecuentes
- Mínimos locales: con otro valor inicial sale otro resultado. Prueba varios.
- `minimize` espera una función de **un vector**: desempaqueta `a, b = v` dentro.
- Confundir suma de cuadrados con error cuadrático medio (solo cambia un factor; mismo mínimo).
