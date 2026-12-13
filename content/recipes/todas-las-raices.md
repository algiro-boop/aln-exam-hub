---
id: todas-las-raices
title: Todas las raíces de una función en un intervalo
temas: [5]
summary: Búsqueda incremental para acotar cada raíz, refinamiento con el método pedido (bisección, Newton, Brent) y comprobación de raíces dobles mirando mínimos de |f|.
chooseIf: Piden todas las raíces (o cuántas hay) en un intervalo.
aliases: [todas las raices, cuantas raices, localizar y refinar raices]
tags: [raices, acotar, refinar, busqueda incremental, newton]
keywords: [todas las raices en el intervalo, cuantas soluciones tiene, acotar y refinar, raices dobles]
exams:
  - "Patrón de T5 (acotar + refinar)"
goals: [raiz, todas-las-soluciones]
pipeline: barrido con paso dx → intervalos con cambio de signo → refinar → verificar
---
### Función y barrido → ficha:busqueda-incremental
```python
import numpy as np
f  = lambda x: np.sin(3*x) - 0.5*x                  # <- función
df = lambda x: 3*np.cos(3*x) - 0.5
a, b, dx = -3.0, 3.0, 0.05
xs = np.arange(a, b + dx/2, dx)
s = np.sign(f(xs))
intervalos = [(xs[i], xs[i+1]) for i in np.where(s[:-1] * s[1:] < 0)[0]]
print(len(intervalos), "raíces acotadas")
```

### Refinar con bisección + Newton → ficha:newton-raphson
```python
raices = []
for lo, hi in intervalos:
    for _ in range(10):                             # unas bisecciones para acercarse
        m = 0.5*(lo + hi)
        lo, hi = (lo, m) if f(lo)*f(m) < 0 else (m, hi)
    x = 0.5*(lo + hi)
    for _ in range(20):                             # Newton para terminar
        paso = f(x) / df(x); x -= paso
        if abs(paso) < 1e-14: break
    raices.append(x)
print(np.round(raices, 10))
```

### Verificación → ficha:scipy-raices
```python
from scipy.optimize import brentq
print("coinciden con brentq:", np.allclose(raices, [brentq(f, lo, hi) for lo, hi in intervalos]))
```
```text salida
3 raíces acotadas
[-0.8929277  0.         0.8929277]
coinciden con brentq: True
```

## Notas
- Raíces dobles: no cambian de signo; busca mínimos locales de $|f|$ cercanos a 0 y aplica Newton modificado.
