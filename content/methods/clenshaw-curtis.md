---
id: clenshaw-curtis
title: Cuadraturas dadas en el enunciado (Clenshaw-Curtis y similares)
tema: 3
bloque: Integración
summary: Cuando el examen define una regla nueva (nodos x_k y pesos w_k), impleméntala tal cual y compruébala integrando monomios x^d.
chooseIf: El enunciado da fórmulas de nodos y pesos de una cuadratura que no es trapecio/Simpson/Gauss.
aliases: [clenshaw-curtis, cuadratura nueva, regla de cuadratura dada, nodos y pesos dados]
tags: [integrar, cuadratura, pesos, nodos, chebyshev, exactitud, monomios]
keywords: [nodos cos(k pi / n), pesos w_k, comprobar exactitud con monomios, grado de exactitud, integral de x^d entre -1 y 1]
functions: [np.cos]
needs:
  - "Las fórmulas de nodos y pesos del enunciado"
conditions:
  - "Cambio de variable si el intervalo no es [-1, 1]"
solves:
  - "Implementar la regla"
  - "Estudiar hasta qué grado es exacta"
simpler: [gauss-legendre]
alternatives: [gauss-legendre]
related: [gauss-legendre]
goals: [integrar]
exams:
  - "Parcial 2 25-26 · Ej.1 (implementar y comprobar exactitud con monomios)"
source: Exámenes Parte 2 (método introducido en el propio enunciado); comparación con T3_7 §2
priority: 2
extra: Clenshaw-Curtis no está en los apuntes; aparece definida dentro de un examen. La ficha enseña el patrón general.
---
## Cuándo utilizarlo
- El enunciado define $x_k$ y $w_k$ de una cuadratura «nueva». Patrón: implementar → validar con $x^d$ → comentar el grado de exactitud.

## Cuándo NO utilizarlo
- Si no te dan la regla, usa las del temario (trapecio, Simpson, Gauss).

## Fórmula
Clenshaw-Curtis con $n+1$ nodos: $x_k=\cos(k\pi/n)$,
$w_k=\dfrac{c_k}{n}\displaystyle\sum_{j\ \text{par}}^{n}\frac{c_j}{1-j^2}\cos\!\Big(\frac{jk\pi}{n}\Big)$, con $c_0=c_n=1$, $c_k=2$ en el resto.
Exacta para polinomios de grado ≤ n (Gauss llega a 2n+1).

## Código mínimo
```python minimo
import numpy as np

def clenshaw_curtis(f, n):
    k = np.arange(n + 1)
    x = np.cos(k * np.pi / n)
    c = np.full(n + 1, 2.0); c[0] = c[-1] = 1.0
    w = np.zeros(n + 1)
    for kk in range(n + 1):
        s = sum(c[j] / (1 - j**2) * np.cos(j * kk * np.pi / n) for j in range(0, n + 1, 2))
        w[kk] = c[kk] / n * s
    return np.sum(w * f(x))

print(clenshaw_curtis(np.exp, 8), np.e - 1 / np.e)   # <- f y n
```

## Implementación manual
```python manual
import numpy as np

def exacta_monomio(d):
    return 2 / (d + 1) if d % 2 == 0 else 0.0

def tabla_exactitud(regla, ns, dmax=12, tol=1e-12):
    """Para cada n, grado máximo d tal que la regla integra x^0..x^d exactamente."""
    res = {}
    for n in ns:
        d = 0
        while d <= dmax and abs(regla(lambda x: x**d, n) - exacta_monomio(d)) < tol:
            d += 1
        res[n] = d - 1
    return res
```

## Ejemplo ejecutable
```python ejemplo
print("grado exacto CC:", tabla_exactitud(clenshaw_curtis, [3, 5, 7]))
gl = lambda f, n: np.sum(np.polynomial.legendre.leggauss(n + 1)[1] * f(np.polynomial.legendre.leggauss(n + 1)[0]))
print("grado exacto GL:", tabla_exactitud(gl, [3, 5, 7], dmax=20))
```
```text salida
grado exacto CC: {3: 3, 5: 5, 7: 7}
grado exacto GL: {3: 7, 5: 11, 7: 15}
```
Con $n+1$ nodos, CC es exacta hasta grado $n$ (hasta $n+1$ si $n$ es par, por simetría); Gauss con $n+1$ nodos llega a $2n+1$. A cambio, los nodos de CC tienen fórmula cerrada y se reutilizan al duplicar $n$.

## Adaptación
- Sustituye la fórmula de los pesos por la del enunciado. Valida **siempre** con monomios y con una integral conocida.

## Alternativas
- Comparar con `np.polynomial.legendre.leggauss` (Gauss-Legendre).

## Problemas frecuentes
- Sumar sobre todos los $j$ en lugar de solo los pares.
- Comparar con `==` en lugar de con una tolerancia ($10^{-12}$).
