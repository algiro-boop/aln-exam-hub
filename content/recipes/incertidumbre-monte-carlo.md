---
id: incertidumbre-monte-carlo
title: Incertidumbre de un resultado: propagación lineal frente a Monte Carlo
temas: [2]
summary: Cota lineal con derivadas parciales y, como comprobación, simulación Monte Carlo muestreando las entradas dentro de su error.
chooseIf: Piden el error de una magnitud calculada a partir de medidas con incertidumbre.
aliases: [incertidumbre, monte carlo, propagacion de incertidumbres, barras de error]
tags: [errores, propagacion, monte carlo, medidas, incertidumbre]
keywords: [error de una magnitud derivada, medidas con error, simular, cota lineal, derivadas parciales]
exams:
  - "Primer parcial 24-25 · Ej.2a (error de magnitudes derivadas)"
goals: [incertidumbre]
pipeline: fórmula + errores → cota lineal → Monte Carlo → comparar
---
### Fórmula y medidas → ficha:propagacion-errores
```python
import numpy as np
g = lambda L, T: 4*np.pi**2*L / T**2          # <- g a partir de un péndulo
L, EL = 0.800, 0.002                          # <- medidas y errores
T, ET = 1.795, 0.005
```

### Cota lineal → ficha:propagacion-errores
```python
dgdL, dgdT = 4*np.pi**2/T**2, -8*np.pi**2*L/T**3
Eg = abs(dgdL)*EL + abs(dgdT)*ET
print(f"g = {g(L, T):.3f} ± {Eg:.3f}  (relativo {Eg/g(L, T):.2%} = {EL/L:.2%} + 2·{ET/T:.2%})")
```

### Monte Carlo → ficha:error-absoluto-relativo
```python
rng = np.random.default_rng(0)
gs = g(rng.uniform(L - EL, L + EL, 200_000), rng.uniform(T - ET, T + ET, 200_000))
print(f"Monte Carlo: desviación típica {gs.std():.3f}, peor caso {np.max(np.abs(gs - g(L, T))):.3f}")
```
```text salida
g = 9.802 ± 0.079  (relativo 0.81% = 0.25% + 2·0.28%)
Monte Carlo: desviación típica 0.035, peor caso 0.079
```

## Notas
- La cota lineal es un **peor caso**; la desviación típica de Monte Carlo es menor porque los errores rara vez se alinean.
