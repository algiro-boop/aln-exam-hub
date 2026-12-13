---
id: descenso-gradiente
title: Descenso de gradiente (con gradiente numérico)
tema: 5
bloque: Optimización
summary: θ_{k+1} = θ_k − α ∇f(θ_k), con el gradiente por diferencias centradas en cada variable. Útil para minimizar pérdidas de ajustes no lineales; α (tasa de aprendizaje) controla estabilidad y velocidad.
chooseIf: Minimizar una función de varias variables (p. ej. la pérdida de un ajuste no lineal) o el enunciado pide descenso de gradiente.
aliases: [descenso de gradiente, gradient descent, tasa de aprendizaje, learning rate, gradiente numerico, minimizar perdida]
tags: [optimizacion, gradiente, varias variables, aprendizaje, perdida, ajuste no lineal, diferencias finitas]
keywords: [alpha tasa de aprendizaje, gradiente por diferencias finitas centradas en cada direccion, derivadas parciales, minimo de f(x y), ajustar a cos(b x + 1), funcion de perdida, numero de iteraciones, diverge si alpha grande]
functions: [np.gradient, scipy.optimize.minimize]
needs:
  - "f (o la pérdida), un punto inicial, α y h"
conditions:
  - "α suficientemente pequeño para que no diverja"
solves:
  - "Mínimo multivariable"
  - "Ajuste no lineal minimizando la pérdida"
simpler: []
alternatives: [ajuste-no-lineal, newton-optimizacion]
related: [df-centradas, ajuste-no-lineal]
goals: [extremo-funcion, ajustar]
exams:
  - "Parcial 2 25-26 · Ej.2 (descenso de gradiente con gradiente numérico; ajuste a cos(bx+1))"
source: Examen Parcial 2 25-26 (técnica descrita en el enunciado) + T3 (diferencias finitas)
priority: 1
---
## Cuándo utilizarlo
- Minimizar $f(x,y)$ o una pérdida $S(a,b)$ sin solución cerrada.

## Cuándo NO utilizarlo
- Problema lineal en los parámetros: ecuaciones normales (exacto).
- Una variable con derivadas disponibles: Newton/secante convergen más rápido.

## Fórmula
$$\theta_{k+1}=\theta_k-\alpha\nabla f(\theta_k),\qquad \frac{\partial f}{\partial\theta_j}\approx\frac{f(\theta+he_j)-f(\theta-he_j)}{2h}$$

## Código mínimo
```python minimo
import numpy as np

f = lambda v: (v[0] - 1)**2 + 10*(v[1] + 2)**2      # <- función de varias variables
v, alpha, h = np.array([0.0, 0.0]), 0.05, 1e-5      # <- inicio, tasa, paso
for _ in range(500):
    g = np.array([(f(v + h*e) - f(v - h*e)) / (2*h) for e in np.eye(len(v))])
    v = v - alpha * g
print(v)
```

## Implementación manual
```python manual
import numpy as np

def gradiente_numerico(f, v, h=1e-5):
    v = np.asarray(v, float)
    return np.array([(f(v + h*e) - f(v - h*e)) / (2*h) for e in np.eye(v.size)])

def descenso_gradiente(f, v0, alpha=0.01, h=1e-5, tol=1e-8, max_iter=10_000):
    v = np.asarray(v0, float)
    for k in range(max_iter):
        g = gradiente_numerico(f, v, h)
        v_new = v - alpha * g
        if np.linalg.norm(v_new - v) < tol:
            return v_new, k + 1
        if not np.all(np.isfinite(v_new)):
            raise FloatingPointError("Diverge: reduce alpha")
        v = v_new
    return v, max_iter
```

## Ejemplo ejecutable
```python ejemplo
rng = np.random.default_rng(3)
x = np.linspace(0, 3, 30)
y = 1.5*np.cos(2.0*x + 1) + rng.normal(0, 0.05, x.size)
perdida = lambda p: np.mean((y - p[0]*np.cos(p[1]*x + 1))**2)
p, n = descenso_gradiente(perdida, [1.0, 1.8], alpha=0.1)
print(f"a ≈ {p[0]:.4f}  b ≈ {p[1]:.4f}  ({n} iteraciones; reales 1.5 y 2.0)")
p2, _ = descenso_gradiente(perdida, [1.0, 0.5], alpha=0.1)
print(f"desde b0 = 0.5: a ≈ {p2[0]:.3f}  b ≈ {p2[1]:.3f}  ← mínimo local distinto")
```
```text salida
a ≈ 1.5159  b ≈ 2.0018  (148 iteraciones; reales 1.5 y 2.0)
desde b0 = 0.5: a ≈ 0.103  b ≈ -0.241  ← mínimo local distinto
```

## Adaptación
- Escribe tu pérdida con los parámetros en un vector `p`. Prueba varios `alpha`: si los valores explotan, redúcelo; si avanza muy lento, auméntalo.
- Prueba varios puntos iniciales (mínimos locales).

## Alternativas
- `scipy.optimize.minimize` para verificar.

## Problemas frecuentes
- α demasiado grande → oscila o diverge; demasiado pequeño → no llega en `max_iter`.
- Actualizar $x$ y luego usar la $x$ nueva para calcular la parcial en $y$ (debe usarse el mismo punto).
