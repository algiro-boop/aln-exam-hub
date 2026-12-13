---
id: senal-serrucho-tramos
title: Señal con saltos (serrucho) → segmentar, ajustar y área por tramos
temas: [3]
summary: Detecta saltos con np.diff y un umbral, ajusta una recta por segmento (pendientes) e integra cada tramo sin cruzar las discontinuidades.
chooseIf: Los datos tienen caídas o subidas bruscas periódicas (reinicios, carga/descarga) y piden pendientes, número de ciclos o el área.
aliases: [serrucho, diente de sierra, señal con saltos, ciclos de carga]
tags: [ajustar, tramos, discontinuidad, integrar, regresion]
keywords: [detectar automaticamente las discontinuidades, pendiente de cada segmento, area total sin los saltos, numero de ciclos]
exams:
  - "Parcial 3 25-26 · Ej.1 (señal en serrucho)"
goals: [ajustar, integrar]
pipeline: datos → np.diff + umbral → segmentos → recta por segmento → integral por tramos
---
### Datos
```python
import numpy as np
rng = np.random.default_rng(5)
t = np.linspace(0, 14.9, 150)                                 # h = 0.1
y = 1.5 * (t % 5) + rng.normal(0, 0.05, t.size)                # <- señal
```

### Detectar saltos y segmentar → ficha:ajuste-por-tramos
```python
dy = np.diff(y)
saltos = np.where(np.abs(dy) > 10 * np.median(np.abs(dy)))[0]
seg_t, seg_y = np.split(t, saltos + 1), np.split(y, saltos + 1)
print("saltos tras t =", t[saltos], " segmentos:", len(seg_t))
```

### Pendiente por segmento → ficha:regresion-lineal
```python
rectas = [np.polyfit(a, b, 1) for a, b in zip(seg_t, seg_y)]
print("pendientes:", [round(float(m), 3) for m, c in rectas])
```

### Área por tramos → ficha:trapecio
```python
fin = [s[0] for s in seg_t[1:]] + [seg_t[-1][-1]]
area = sum(m*(b**2 - s[0]**2)/2 + c*(b - s[0]) for (m, c), s, b in zip(rectas, seg_t, fin))
print(f"área por tramos {area:.3f} | trapecio bruto {np.trapezoid(y, t):.3f} | exacta {2*18.75 + 0.75*4.9**2:.3f}")
```
```text salida
saltos tras t = [4.9 9.9]  segmentos: 3
pendientes: [1.495, 1.49, 1.506]
área por tramos 55.434 | trapecio bruto 54.688 | exacta 55.508
```
