---
id: ruido-ajustar-derivar-integrar
title: Datos con ruido → ajuste → derivar e integrar el modelo
temas: [3]
summary: Con datos ruidosos no derives directamente (el ruido se amplifica). Ajusta un modelo (polinomio de grado bajo o base adecuada), comprueba R² y deriva/integra el modelo.
chooseIf: Muchos datos experimentales con ruido y piden una derivada, un área o una expresión analítica.
aliases: [ruido derivar, suavizar y derivar, ajuste y derivada, datos experimentales ruidosos]
tags: [ajustar, ruido, derivar, integrar, minimos cuadrados, modelo]
keywords: [datos con ruido, derivada de datos experimentales, la derivada directa amplifica el ruido, ajustar y derivar, area bajo datos ruidosos]
exams:
  - "Final enero 24-25 · Ej.2 (medianas/ajuste antes de derivar)"
  - "Final enero 23-24 · Ej.1 (ajuste para datos masivos)"
goals: [ajustar, derivar, integrar]
pipeline: datos ruidosos → ajuste (polyfit) → R² → derivar/integrar el polinomio
---
### Datos sintéticos con ruido
```python
import numpy as np
rng = np.random.default_rng(7)
x = np.linspace(0, 4, 80)
y = 2 + 1.5*x - 0.3*x**2 + rng.normal(0, 0.15, x.size)     # <- tus datos
```

### Derivada directa (para ver el problema) → ficha:derivar-tabla
```python
d_directa = np.gradient(y, x)
print(f"derivada directa en x≈2: {d_directa[40]:.2f}  (exacta {1.5 - 0.6*x[40]:.2f}) ← ruido amplificado")
```

### Ajuste y calidad → ficha:ajuste-polinomico
```python
c = np.polyfit(x, y, 2)
r2 = 1 - np.sum((y - np.polyval(c, x))**2) / np.sum((y - y.mean())**2)
print("coeficientes:", np.round(c, 3), f" R² = {r2:.4f}")
```

### Derivar e integrar el modelo → ficha:derivar-datos-ruido
```python
dc, ic = np.polyder(c), np.polyint(c)
print(f"y'(2) ≈ {np.polyval(dc, 2.0):.3f} (exacta 0.300)   ∫₀⁴ y ≈ {np.polyval(ic, 4) - np.polyval(ic, 0):.3f} (exacta {2*4 + 0.75*16 - 0.1*64:.3f})")
print(f"trapecio en bruto: {np.trapezoid(y, x):.3f}")
```
```text salida
derivada directa en x≈2: 0.54  (exacta 0.28) ← ruido amplificado
coeficientes: [-0.293  1.495  1.948]  R² = 0.9411
y'(2) ≈ 0.322 (exacta 0.300)   ∫₀⁴ y ≈ 13.493 (exacta 13.600)
trapecio en bruto: 13.487
```

## Notas
- Para el **área**, el trapecio sobre los datos brutos ya promedia el ruido; el ajuste importa sobre todo para **derivar**.
- Elige el grado por el sentido físico o validación cruzada, no por el $R^2$ (siempre sube con el grado).
