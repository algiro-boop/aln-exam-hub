---
id: halley-chebyshev
title: Métodos de tercer orden (Halley y Chebyshev)
tema: 5
bloque: Raíces
summary: Usan también f'' para lograr convergencia cúbica: Halley x − 2ff'/(2f'² − ff''), Chebyshev x − (f/f')(1 + ff''/(2f'²)).
chooseIf: Tienes f'' fácil y piden un método de orden superior a Newton o comparar órdenes.
aliases: [halley, chebyshev, metodos de orden 3, convergencia cubica, segunda derivada]
tags: [raices, orden superior, cubica, segunda derivada, metodo abierto]
keywords: [orden 3, usa f'', convergencia cubica, comparar con newton, numero de iteraciones]
functions: []
needs:
  - "f, f', f'' y x0"
conditions:
  - "Raíz simple y x0 cerca"
solves:
  - "Raíz con orden 3"
  - "Comparar orden con Newton"
simpler: [newton-raphson]
alternatives: [newton-raphson]
related: [orden-convergencia]
goals: [raiz, convergencia]
exams:
  - "Ejercicios T5 (comparación de órdenes); no aparece en los exámenes Parte 2 revisados"
source: T5 Ejercicios
priority: 3
---
## Cuándo utilizarlo
- Piden explícitamente orden 3 o comparar con Newton.

## Cuándo NO utilizarlo
- $f''$ cara o desconocida: no compensa frente a Newton.

## Fórmula
Halley: $x_{n+1}=x_n-\dfrac{2ff'}{2f'^2-ff''}$. Chebyshev: $x_{n+1}=x_n-\dfrac{f}{f'}\Big(1+\dfrac{ff''}{2f'^2}\Big)$.

## Código mínimo
```python minimo
f, df, d2f = (lambda x: x**3 - 2*x - 5), (lambda x: 3*x**2 - 2), (lambda x: 6*x)   # <- f, f', f''
x = 2.0                                                                             # <- x0
for _ in range(5):
    x = x - 2*f(x)*df(x) / (2*df(x)**2 - f(x)*d2f(x))
print(x)
```

## Implementación manual
```python manual
def iterar(paso, x0, tol=1e-14, max_iter=50):
    h = [x0]
    for _ in range(max_iter):
        x = paso(h[-1]); h.append(x)
        if abs(h[-1] - h[-2]) < tol * max(1.0, abs(x)):
            break
    return h

def halley(f, df, d2f):
    return lambda x: x - 2*f(x)*df(x) / (2*df(x)**2 - f(x)*d2f(x))

def chebyshev(f, df, d2f):
    return lambda x: x - f(x)/df(x) * (1 + f(x)*d2f(x) / (2*df(x)**2))
```

## Ejemplo ejecutable
```python ejemplo
f, df, d2f = (lambda x: x**3 - 2*x - 5), (lambda x: 3*x**2 - 2), (lambda x: 6*x)
r = 2.0945514815423265
for nombre, paso in [("Newton", lambda x: x - f(x)/df(x)), ("Halley", halley(f, df, d2f)), ("Chebyshev", chebyshev(f, df, d2f))]:
    h = iterar(paso, 3.0)
    print(f"{nombre:10s}", [f"{abs(x - r):.0e}" for x in h[:5]])
```
```text salida
Newton     ['9e-01', '3e-01', '3e-02', '6e-04', '2e-07']
Halley     ['9e-01', '7e-02', '8e-05', '1e-13', '0e+00']
Chebyshev  ['9e-01', '1e-01', '7e-04', '2e-10', '0e+00']
```

## Adaptación
- Cambia `f`, `df`, `d2f`, `x0`.

## Alternativas
- Newton (orden 2, solo $f'$).

## Problemas frecuentes
- Denominador $2f'^2-ff''$ cercano a cero.
