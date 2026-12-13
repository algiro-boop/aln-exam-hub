---
id: df-centradas
title: Diferencias finitas centradas (1ª y 2ª derivada, orden 2)
tema: 3
bloque: Derivación
summary: f'(x) ≈ (f(x+h) − f(x−h))/(2h) y f''(x) ≈ (f(x+h) − 2f(x) + f(x−h))/h², ambas con error O(h²). Para nodos interiores.
chooseIf: Necesitas la derivada en un punto interior con vecinos a ambos lados (o puedes evaluar f en x±h).
aliases: [diferencias centradas, derivada centrada, diferencias finitas centradas, df centradas, segunda derivada centrada]
tags: [derivar, derivada, pendiente, aceleracion, velocidad, diferencias finitas, orden 2, nodos interiores]
keywords: [aceleracion a partir de velocidad, velocidad a partir de posicion, tasa de cambio, derivada en un nodo, derivada segunda, f'' en los nodos, segundo orden, central]
functions: [np.gradient]
needs:
  - "Valores de f en x−h, x, x+h (tabla equiespaciada o f evaluable)"
conditions:
  - "Nodo interior (no sirve en los extremos)"
  - "Paso h constante (si no, usa la fórmula de nodos no equiespaciados)"
  - "Datos sin mucho ruido (derivar amplifica el ruido)"
solves:
  - "Derivada primera o segunda en nodos interiores"
  - "Aceleración desde velocidad, velocidad desde posición"
  - "Gradiente numérico de f(x, y) componente a componente"
simpler: []
alternatives: [df-adelantadas-atrasadas, derivar-tabla, richardson, derivar-interpolante]
related: [truncamiento-redondeo, derivar-datos-ruido]
goals: [derivar]
exams:
  - "Final enero 23-24 · Ej.3 (deriv con extremos tratados aparte)"
  - "Parcial 3 23-24 · Ej.1a (f' y f'' centradas de orden 2)"
  - "Final junio 22-23 · Ej.1b (derivada centrada dentro de Newton)"
  - "Parcial 2 25-26 · Ej.2 (gradiente numérico centrado)"
source: T3_6 §2.1 (Diferencias finitas centradas de segundo orden)
priority: 1
---
## Cuándo utilizarlo
- Derivada (o segunda derivada) en **nodos interiores** de una tabla equiespaciada.
- Derivada de una función conocida en un punto (eligiendo $h$ razonable, ~$10^{-5}$ para $f'$).
- Gradiente numérico: aplica la fórmula en cada variable manteniendo fijas las demás.

## Cuándo NO utilizarlo
- En los **extremos** de la malla: no hay vecino a un lado → adelantadas/atrasadas de orden 2.
- Con **ruido**: el error de los datos se divide por $h$ (o $h^2$) y explota → ajusta y deriva el modelo.
- Con $h$ demasiado pequeño: domina el error de redondeo.

## Fórmula
$$f'(x_i)\approx\frac{f_{i+1}-f_{i-1}}{2h}+\mathcal O(h^2),\qquad f''(x_i)\approx\frac{f_{i+1}-2f_i+f_{i-1}}{h^2}+\mathcal O(h^2)$$
Error de truncamiento de $f'$: $-\tfrac{h^2}{6}f'''(\xi)$.

## Código mínimo
```python minimo
import numpy as np

f = np.sin                      # <- tu función
x0, h = 1.0, 1e-5               # <- punto y paso
d1 = (f(x0 + h) - f(x0 - h)) / (2 * h)
h2 = 1e-4                       # para f'' el h óptimo es mayor (~1e-4)
d2 = (f(x0 + h2) - 2 * f(x0) + f(x0 - h2)) / h2**2
print(d1, np.cos(x0), d2, -np.sin(x0))
```

## Implementación manual
```python manual
import numpy as np

def derivadas_centradas(x, y):
    """f' y f'' en los nodos interiores de una tabla equiespaciada (None en los extremos)."""
    h = x[1] - x[0]
    n = len(x)
    d1 = [None] * n
    d2 = [None] * n
    for i in range(1, n - 1):
        d1[i] = (y[i + 1] - y[i - 1]) / (2 * h)
        d2[i] = (y[i + 1] - 2 * y[i] + y[i - 1]) / h**2
    return d1, d2

def gradiente_numerico(f, x, y, h=1e-5):
    """Gradiente de f(x, y) con diferencias centradas en cada variable."""
    dfx = (f(x + h, y) - f(x - h, y)) / (2 * h)
    dfy = (f(x, y + h) - f(x, y - h)) / (2 * h)
    return np.array([dfx, dfy])
```

## Ejemplo ejecutable
```python ejemplo
x = np.linspace(0, 1, 6)
y = x**3
d1, d2 = derivadas_centradas(x, y)
for i in range(1, 5):
    print(f"x={x[i]:.1f}  f'≈{d1[i]:.4f} (exacta {3*x[i]**2:.4f})  f''≈{d2[i]:.4f} (exacta {6*x[i]:.4f})")
print("grad:", gradiente_numerico(lambda a, b: a**2 + 3*a*b, 1.0, 2.0))   # exacto [8, 3]
```
```text salida
x=0.2  f'≈0.1600 (exacta 0.1200)  f''≈1.2000 (exacta 1.2000)
x=0.4  f'≈0.5200 (exacta 0.4800)  f''≈2.4000 (exacta 2.4000)
x=0.6  f'≈1.1200 (exacta 1.0800)  f''≈3.6000 (exacta 3.6000)
x=0.8  f'≈1.9600 (exacta 1.9200)  f''≈4.8000 (exacta 4.8000)
grad: [8. 3.]
```
La $f''$ sale exacta porque para un cubo el error depende de $f^{(4)}=0$.

## Adaptación
- Tabla: sustituye `x`, `y`. Si el enunciado pide valores en **todos** los nodos, combina con la ficha *Derivar una tabla completa*.
- Función: cambia `f`, `x0` y `h`.
- Nodos no equiespaciados: usa `np.gradient(y, x)` o deriva un spline.
- **Punto justo en medio de dos nodos** (p. ej. $t=1.25$ con datos cada $0.5$): $\dfrac{y_{i+1}-y_i}{x_{i+1}-x_i}$ es una DF **centrada** en el punto medio con paso $h/2$ (orden 2). Es la opción más sencilla para la primera derivada; para la segunda, interpola y deriva.

## Alternativas
- `np.gradient(y, x)` (centradas en el interior; `edge_order=2` en los bordes).
- Richardson sobre $D(h)$ y $D(h/2)$ para orden 4.

## Problemas frecuentes
- Usar $h=x_{i+1}-x_i$ en el denominador de la centrada (debe ser $2h$).
- Elegir $h$ minúsculo (1e-12): el redondeo hace que el error crezca como $\varepsilon/h$.
- Aplicarla en el primer/último nodo con índices `i-1 = -1` (¡Python toma el último elemento sin avisar!).
