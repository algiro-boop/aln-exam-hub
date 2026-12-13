---
id: busqueda-parabolica
title: Búsqueda parabólica (método de Müller)
tema: 5
bloque: Raíces
summary: Generaliza la secante con tres puntos: interpola una parábola y toma su raíz más cercana con la fórmula estable 2c/(b ± √(b²−4ac)). Orden ≈1.84.
chooseIf: El enunciado describe un método con tres puntos/parábola, o quieres convergencia mayor que la secante sin derivada.
aliases: [busqueda parabolica, muller, metodo de muller, parabolic_search, interpolacion cuadratica, tres puntos]
tags: [raices, sin derivada, parabola, tres puntos, metodo abierto, superlineal]
keywords: [tres puntos iniciales, parabola que pasa por tres puntos, forma centrada en x2, x3 = x2 - 2c/(b + sign(b) sqrt(b^2-4ac)), generaliza la secante, orden 1.84, evitar cancelacion]
functions: []
needs:
  - "f y tres puntos iniciales distintos"
conditions:
  - "b² − 4ac ≥ 0 (si no, hay raíz compleja)"
solves:
  - "Raíz sin derivada con orden ≈1.84"
  - "Comparar con secante y Newton"
simpler: [secante]
alternatives: [secante, newton-raphson]
related: [orden-convergencia, cancelacion-catastrofica, newton-diferencias-divididas]
goals: [raiz]
exams:
  - "Tercer parcial 25-26 · Ej.2 (implementar la búsqueda parabólica)"
source: Método descrito en el enunciado del examen (no visto en clase); se resuelve con T5 + diferencias divididas de T3
priority: 3
extra: "No visto en clase: aparece en un examen descrito en el propio enunciado"
---
## Cuándo utilizarlo
- El enunciado lo describe; o una variante sin derivada más rápida que la secante.

## Cuándo NO utilizarlo
- Discriminante negativo (la parábola no corta el eje): toma $\max(0,\cdot)$ o reinicia.

## Fórmula
$h_0=x_1-x_0,\;h_1=x_2-x_1,\;\delta_k=\frac{f(x_{k+1})-f(x_k)}{h_k}$
$a=\frac{\delta_1-\delta_0}{h_1+h_0},\;b=a h_1+\delta_1,\;c=f(x_2)$
$$x_3=x_2-\frac{2c}{b+\operatorname{sign}(b)\sqrt{b^2-4ac}}$$
El signo evita la **cancelación** entre $b$ y la raíz cuadrada.

## Código mínimo
```python minimo
import math

f = lambda x: x**3 - 2*x - 5                    # <- función
x0, x1, x2 = 1.0, 1.5, 3.0                      # <- tres puntos iniciales
for _ in range(30):
    h0, h1 = x1 - x0, x2 - x1
    d0, d1 = (f(x1) - f(x0)) / h0, (f(x2) - f(x1)) / h1
    a = (d1 - d0) / (h1 + h0); b = a*h1 + d1; c = f(x2)
    s = 1 if b >= 0 else -1
    x3 = x2 - 2*c / (b + s*math.sqrt(max(b*b - 4*a*c, 0)))
    if abs(x3 - x2) < 1e-12: break
    x0, x1, x2 = x1, x2, x3
print(x3)
```

## Implementación manual
```python manual
import math

def parabolic_search(f, x0, x1, x2, tol=1e-12, max_iter=100):
    """Devuelve (raiz, historial)."""
    hist = [x0, x1, x2]
    for _ in range(max_iter):
        h0, h1 = x1 - x0, x2 - x1
        d0, d1 = (f(x1) - f(x0)) / h0, (f(x2) - f(x1)) / h1
        a = (d1 - d0) / (h1 + h0)
        b = a * h1 + d1
        c = f(x2)
        disc = b * b - 4 * a * c
        if disc < 0:
            disc = 0.0                      # parte real (raíz compleja)
        s = 1.0 if b >= 0 else -1.0
        den = b + s * math.sqrt(disc)
        if den == 0:
            return x2, hist
        x3 = x2 - 2 * c / den
        hist.append(x3)
        if abs(x3 - x2) < tol * max(1.0, abs(x3)):
            return x3, hist
        x0, x1, x2 = x1, x2, x3
    return x2, hist
```

## Ejemplo ejecutable
```python ejemplo
r, h = parabolic_search(lambda x: x**3 - 2*x - 5, 1.0, 1.5, 3.0)
print(f"raíz ≈ {r:.15f}  en {len(h) - 3} iteraciones")
print("errores:", [f"{abs(x - r):.1e}" for x in h[3:]])
```
```text salida
raíz ≈ 2.094551481542327  en 6 iteraciones
errores: ['5.0e-02', '2.3e-03', '9.3e-06', '9.6e-11', '0.0e+00', '0.0e+00']
```

## Adaptación
- Ajusta la parada al criterio del enunciado; guarda el historial para estimar el orden.

## Alternativas
- Secante (2 puntos), Newton (derivada).

## Problemas frecuentes
- Usar la fórmula cuadrática «de colegio» $\frac{-b\pm\sqrt{\cdot}}{2a}$: cancelación cuando $a\approx0$.
- Puntos iniciales repetidos ($h_k=0$).
