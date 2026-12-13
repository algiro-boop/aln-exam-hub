---
id: regula-falsi
title: Regula falsi (falsa posición) e Illinois
tema: 5
bloque: Raíces
summary: Como bisección pero cortando con la secante de los extremos. En funciones convexas un extremo queda fijo y converge lento; la variante de Illinois divide por γ (2) el valor del extremo retenido y lo arregla.
chooseIf: Intervalo con cambio de signo y quieres algo más rápido que bisección; o piden analizar el extremo «estancado» y la modificación de Illinois.
aliases: [regula falsi, falsa posicion, reg_falsi, illinois, metodo alternativo gamma, false position]
tags: [raices, metodo cerrado, secante, cambio de signo, extremo fijo, illinois, convergencia]
keywords: [un extremo se queda fijo, comportamiento anomalo de los extremos, dividir por 2 el valor almacenado, gamma = 2, funcion convexa, comparar iteraciones con biseccion, historial de extremos a b]
functions: []
needs:
  - "f continua y [a, b] con f(a)·f(b) < 0"
conditions:
  - "Cambio de signo"
solves:
  - "Raíz con método cerrado"
  - "Explicar el estancamiento de un extremo"
  - "Programar la corrección de Illinois"
simpler: [biseccion]
alternatives: [biseccion, ridder, secante]
related: [orden-convergencia, criterios-parada]
goals: [raiz]
exams:
  - "Simulacro parcial 1 2026-27 · Ej.2 (regula falsi, extremo fijo y variante con gamma)"
source: T5 Búsqueda de raíces (reg_falsi); variante de Illinois: técnica de examen (extra respecto a la teoría)
priority: 1
---
## Cuándo utilizarlo
- Intervalo con cambio de signo; suele converger más rápido que bisección si $f$ es casi lineal.
- Piden explicar por qué **un extremo no se mueve** (función convexa o cóncava en el intervalo) y corregirlo.

## Cuándo NO utilizarlo
- Funciones muy curvadas sin la corrección: puede ser **más lenta** que la bisección.

## Fórmula
$c=a-f(a)\dfrac{b-a}{f(b)-f(a)}$; se sustituye el extremo cuyo signo coincide con $f(c)$.
**Illinois:** si el mismo extremo se conserva dos veces seguidas, su valor almacenado se divide por $\gamma$ (=2): $F_{\text{ret}}\leftarrow F_{\text{ret}}/\gamma$. La raíz sigue acotada porque el signo no cambia; solo cambia la pendiente de la secante, que acerca $c$ al extremo estancado.

## Código mínimo
```python minimo
f = lambda x: x**8 - 1                 # <- función
a, b = 0.0, 1.5                        # <- intervalo con cambio de signo
fa, fb = f(a), f(b)
for _ in range(200):
    c = a - fa * (b - a) / (fb - fa); fc = f(c)
    if abs(fc) < 1e-12: break
    if fa * fc < 0: b, fb = c, fc
    else: a, fa = c, fc
print(c)
```

## Implementación manual
```python manual
def regula_falsi(f, a, b, tol=1e-10, max_iter=1000, gamma=None):
    """gamma=None: regula falsi clásica; gamma=2: Illinois.
    Parada: |x_n - x_{n-1}| < tol·|x_n|. Devuelve (raiz, iteraciones, historial)."""
    fa, fb = f(a), f(b)
    if fa * fb > 0:
        raise ValueError("Sin cambio de signo")
    hist, c_old, lado_old = [], None, 0
    for n in range(1, max_iter + 1):
        c = a - fa * (b - a) / (fb - fa); fc = f(c)
        hist.append((a, b, c))
        if fc == 0 or (c_old is not None and abs(c - c_old) < tol * abs(c)):
            return c, n, hist
        if fa * fc < 0:                  # raíz en [a, c]: se conserva a
            b, fb = c, fc
            if gamma and lado_old == -1: fa /= gamma
            lado_old = -1
        else:                            # raíz en [c, b]: se conserva b
            a, fa = c, fc
            if gamma and lado_old == +1: fb /= gamma
            lado_old = +1
        c_old = c
    return c, max_iter, hist
```

## Ejemplo ejecutable
```python ejemplo
f = lambda x: x**8 - 1
r1, n1, h1 = regula_falsi(f, 0.0, 1.5)
r2, n2, _ = regula_falsi(f, 0.0, 1.5, gamma=2)
print(f"regula falsi: {r1:.12f} en {n1} iteraciones; b fijo = {h1[5][1]}")
print(f"Illinois:     {r2:.12f} en {n2} iteraciones")
```
```text salida
regula falsi: 0.999999999503 en 134 iteraciones; b fijo = 1.5
Illinois:     1.000000000000 en 14 iteraciones
```

El extremo $b=1.5$ no se mueve nunca (la función es convexa en el intervalo). Además la versión clásica se detiene con un error ≈5·10⁻¹⁰, mayor que `tol`: con convergencia lineal lenta, un paso pequeño **no** garantiza un error igual de pequeño.

## Adaptación
- Guarda el historial `(a, b, c)` si piden examinar los extremos.
- Cambia `gamma` para estudiar su efecto; compara con `biseccion`.

## Alternativas
- Ridder, Brent (`brentq`).

## Problemas frecuentes
- Usar como criterio de parada el ancho $b-a$: en regula falsi **no tiende a 0** (un extremo queda fijo). Usa el paso $|x_n-x_{n-1}|$ o $|f(x_n)|$.
- Dividir el valor del extremo equivocado.
