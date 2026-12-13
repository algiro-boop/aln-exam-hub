# ALN Exam Hub

Web estática de consulta rápida para la **parte práctica del examen de Algorítmica Numérica** (con apuntes, sin IA). Temas 1, 2, 3 y 5; el Tema 4 queda fuera.

- **«Ayúdame con este ejercicio»**: pega un enunciado (con varios ejercicios y apartados), descríbelo con tus palabras o escribe un método, fórmula o función. Devuelve, **por apartado**:
  - los métodos más adecuados, ordenados, con el motivo;
  - los datos que necesitan y las condiciones de uso;
  - qué apartados resuelven;
  - el código mínimo copiable, con las variables a sustituir marcadas;
  - alternativas más sencillas y errores frecuentes;
  - recetas paso a paso relacionadas.

  Si el texto es ambiguo, lo dice y explica cómo elegir.
- **68 fichas de métodos** con una estructura común:
  - cuándo usar y cuándo no;
  - fórmula;
  - código mínimo, implementación manual y ejemplo ejecutable con su salida;
  - adaptación, alternativas y problemas frecuentes;
  - fuente en los apuntes y referencias a exámenes.
- **19 recetas «Resolver por pasos»** que encadenan técnicas (p. ej. datos con ruido → ajustar → derivar → raíz → integrar). Cada paso enlaza a su ficha y hay una plantilla completa para copiar.
- **Índices** por tema y de **funciones de Python** (NumPy, SciPy, estándar y funciones de los apuntes), búsqueda global con tolerancia a erratas (`/` o `Ctrl+K`), favoritos, más consultados, historial opcional y modo claro/oscuro.
- **Funciona sin conexión** tras la primera visita (service worker) y **no usa IA**: ni LLM, ni APIs, ni *embeddings* remotos, ni peticiones a terceros.

## Uso local

Requisitos: Node 20.11 o superior. Python 3.12 o superior con NumPy, SciPy y Matplotlib, solo para verificar el código.

```bash
npm install
npm run dev        # http://localhost:5173
```

Compilación de producción (carpeta `dist/`, estática):

```bash
npm run build
npm run preview
```

## Verificación

```bash
pip install -r requirements.txt
npm run check
```

`npm run check` ejecuta tres comprobaciones:

| Orden | Qué comprueba |
|---|---|
| `npm test` (Vitest) | Normalización, sinónimos, erratas, división de enunciados en apartados, 85 casos de búsqueda (paráfrasis de apartados de examen, dos tandas de control y una prueba ciega), integridad de referencias, que toda ficha sea encontrable por su título y que el código de la app no haga peticiones de red. |
| `npm run test:python` | Ejecuta **todo** el código de las 68 fichas (mínimo, manual y ejemplo) y las 19 plantillas completas de recetas, y compara la salida con la que muestra la app. `python3 tests/python/run_snippets.py --write` la regenera; `… run_snippets.py trapecio` filtra por id. |
| `npm run validate` | Escribe [`docs/VALIDACION.md`](docs/VALIDACION.md): tabla de cada caso con el ranking obtenido. Termina con error si un caso falla. La evaluación con los enunciados originales de examen está en [`docs/EVALUACION_EXAMENES.md`](docs/EVALUACION_EXAMENES.md). |

`npm run inventory` regenera [`docs/INVENTARIO.md`](docs/INVENTARIO.md) con el listado de fichas, recetas y funciones.

## Cómo funciona el buscador (sin IA)

Todo se precalcula en `npm run content` (`scripts/build-content.ts`), que genera `src/generated/content.json` e `index.json`. En el navegador, `src/search/engine.ts`:

1. **Normaliza** el texto: minúsculas, sin tildes, sin palabras vacías y con raíces en español. Conserva los identificadores (`np.polyfit`).
2. Aplica **sinónimos** (`content/search/synonyms.yaml`): «distancia recorrida» → integral, «ruido» → ajuste, etc.
3. Corrige **erratas** con distancia de edición ≤ 1–2 y completa por **prefijo** la última palabra mientras escribes.
4. Puntúa con **BM25**: el título, los alias y las palabras clave pesan más que el cuerpo. La mejor coincidencia se normaliza a 10.
5. Aplica **reglas** (`content/search/rules.yaml`): expresiones regulares que suman o restan puntos y explican el motivo. Ejemplos: velocidad → distancia (integrar), velocidad → aceleración (derivar), datos con ruido → mínimos cuadrados, posiciones y velocidades → Hermite, «¿cuándo alcanza…?» → interpolación inversa o raíz, solo nodos → métodos discretos, máximo → f′ = 0, derivada ≈ 0 → Newton inestable, aviso del Tema 4, etc.
6. Reconoce **modelos explícitos** (`src/search/model.ts`). Si el texto pide un ajuste y da una fórmula con parámetros (`R(x) = a + b·ln(x) + c·(ln x)²`, `y = a + b/x`, `y = a·e^(bx)`, `a·cos(bx + 1)`…), la analiza sintácticamente y la clasifica:
   - polinomio en una variable transformada `z = h(x)` → `np.polyfit(z, y, grado)`;
   - combinación lineal de funciones → `np.linalg.lstsq`;
   - linealizable con logaritmos → `polyfit` sobre `ln y`;
   - no lineal → `curve_fit`.

   La ficha correspondiente tiene prioridad sobre las genéricas, y la página «Ayúdame» muestra los pasos y el código adaptado. Las letras distintas de la variable son parámetros; `x0`, `x2`… son datos del enunciado, y `f(x)` es una función dada.
7. Detecta el **objetivo matemático** de cada apartado (`content/search/goals.yaml`): integrar, integrar solo la parte que supera un umbral, hallar dónde se alcanza un valor, todas las soluciones, extremo de una función o modelo, extremo de unos datos, ajustar, comparar métodos, etc. Cada ficha y cada receta declara en su cabecera `goals:` los objetivos que resuelve (la compilación falla si falta). Con eso:
   - fichas y recetas se puntúan con **la misma medida**: suman por cada objetivo pedido que resuelven y restan si solo coinciden en palabras;
   - una receta que no resuelve el objetivo de la primera ficha no se muestra como «receta relacionada»; si ninguna encaja, la app lo dice;
   - cada receta indica qué resuelve y qué **no resuelve** del apartado, y con qué ficha completarlo;
   - `max(f − u, 0)`, `\max\{…\}` y `np.maximum` se tratan como una **operación entre valores** (parte positiva), no como «buscar un máximo»: la optimización solo se recomienda cuando se pide maximizar o el extremo de una función, un modelo o unos datos;
   - si el enunciado trae listas de datos que suben y bajan y se pregunta dónde se alcanza un valor, se avisa de que la interpolación inversa global no sirve y se recomiendan los cruces tramo a tramo.
   - **Apartados encadenados** (ajustar y derivar, ajustar y hallar el máximo, interpolar y buscar raíces, integrar y comparar errores…): si una receta los resuelve todos, la página muestra su **plantilla completa** ya abierta; si no, muestra un **plan por pasos** con la ficha de cada paso. Una receta solo se propone si es específica: cubre varias de las cosas pedidas, la señala una regla o puntúa casi como la primera ficha.
   - **Implementación exigida** («implementa», «programa el método», «sin usar scipy»): la tarjeta enseña primero la implementación manual.
   - **Avisos**: datos con ruido o x repetidas antes de interpolar, punto pedido fuera de los nodos (extrapolación), raíz de una f lineal (despeje directo), derivar o integrar el modelo ajustado (`np.polyder` / `np.polyint`) en vez de los datos.
8. **Divide el enunciado** en ejercicios y apartados (`(a)`, `a)`, `2b)`, `**(c)**`, «Apartado c»). Cada apartado se puntúa con su texto y con el preámbulo común, que pesa menos.
9. Marca la consulta como **ambigua** si los dos primeros métodos están a menos del 15 % de distancia, y muestra «Elige esta ficha si…» para cada uno.

## Cómo ampliar el contenido

**Nueva ficha**: crea `content/methods/<id>.md` con el mismo frontmatter que `content/methods/trapecio.md`. Campos:

| Tipo | Campos |
|---|---|
| Identificación | `id`, `title`, `tema` (1, 2, 3 o 5), `bloque` |
| Resumen y elección | `summary`, `chooseIf` |
| Para el buscador | `aliases`, `tags`, `keywords` |
| Referencias | `functions`, `simpler`, `alternatives`, `related`, `exams`, `source` |
| Uso | `needs`, `conditions`, `solves` |
| Otros | `priority` (1–3) y `extra` opcional para técnicas fuera del temario |

Secciones del cuerpo:
- `## Cuándo utilizarlo`
- `## Cuándo NO utilizarlo`
- `## Fórmula` (con LaTeX entre `$…$`)
- `## Código mínimo` (bloque ```` ```python minimo ````)
- `## Implementación manual` (```` ```python manual ````)
- `## Ejemplo ejecutable` (```` ```python ejemplo ```` seguido de ```` ```text salida ````)
- `## Adaptación`
- `## Alternativas`
- `## Problemas frecuentes`

Marca con `# <-` las líneas con variables a sustituir. Los bloques de una ficha se ejecutan en un mismo espacio de nombres; el `minimo` también se ejecuta solo.

**Nueva receta**: crea `content/recipes/<id>.md`. Cada paso es un `### Título → ficha:<id>` con uno o varios bloques `python`. La salida esperada de la plantilla completa va en un bloque `text salida`, y puede haber una sección `## Notas` opcional.

**Sinónimos, reglas y funciones**: edítalos en `content/search/synonyms.yaml`, `content/search/rules.yaml` y `content/functions.yaml`.
- La compilación falla si una regla tiene una expresión regular inválida o apunta a un id inexistente, o si un sinónimo queda vacío. `LOOSE=1 npm run content` convierte esos errores de referencia en avisos.

**Después de cualquier cambio**:
1. Ejecuta `python3 tests/python/run_snippets.py --write <id>` para fijar la salida, y **revisa que sea correcta**.
2. Ejecuta `npm run check`.
3. Si añades un patrón nuevo, añade un caso a `tests/cases.ts`.

## Despliegue

- **GitHub Pages**: sube el repositorio a GitHub, activa *Settings → Pages → Source: GitHub Actions* y haz *push* a `main`. El flujo `.github/workflows/deploy.yml` ejecuta `npm run check`, compila y publica. La app usa rutas relativas (`base: './'`), así que funciona en `usuario.github.io/<repo>/` sin configurar nada más.
- **Vercel o Netlify**: importa el repositorio. El comando es `npm run build` y la carpeta de salida es `dist`. No hace falta ninguna variable de entorno.
- **Cualquier hosting estático**: sube el contenido de `dist/`. La navegación usa `#/…`, así que no hace falta reescribir rutas.

No hay backend, cuentas ni costes recurrentes. Favoritos, visitas e historial se guardan en `localStorage` del navegador.

## Contenido y derechos

- Las explicaciones, ejemplos y datos de las fichas son **originales**.
- Las referencias a exámenes («Parcial 3 24-25 · Ej.1a») solo indican dónde aparece un patrón: **no se reproducen enunciados**.
- Las funciones de los apuntes solo se citan por nombre y parámetros.
- El material docente original (apuntes, cuadernos, exámenes) **no forma parte del repositorio**.

## Limitaciones

Están en [`docs/VALIDACION.md`](docs/VALIDACION.md) y en la página «Cómo funciona» de la app. En resumen:
- el buscador reconoce palabras y patrones, pero **no entiende** el enunciado;
- con vocabulario muy distinto al del temario puede fallar (una tanda de control sin ajustar acertó 6 de 12; tras ampliar las reglas, 12 de 12);
- por eso siempre muestra varias opciones con su justificación;
- los objetivos se detectan con expresiones regulares: con una redacción que no los nombre («¿qué cantidad se acumula mientras está por encima?») pueden no detectarse; entonces la puntuación es la de siempre (BM25 + reglas) y la receta puede no aparecer;
- una receta cubre los objetivos que declara su cabecera, no comprueba datos concretos (por ejemplo, si el intervalo de ajuste contiene suficientes puntos);
- la extrapolación se detecta si el texto lo dice o si el punto pedido («en x = 12») cae fuera de una lista de nodos escrita entre corchetes;
- la comprobación de monotonía solo lee listas escritas entre corchetes con al menos 4 números;
- el reconocedor de modelos entiende fórmulas escritas con `+ − · / ^`, `ln`, `log`, `exp`, `e^`, `√`, funciones trigonométricas, Unicode (`²`, `·`, `λ`) y LaTeX sencillo. Con notación muy distinta (por ejemplo, sumatorios `Σ a_k x^k`) no detecta el modelo y la app vuelve a las reglas generales.

## Estructura

```
content/            fichas (methods/), recetas (recipes/), functions.yaml, search/{synonyms,rules}.yaml
scripts/            build-content.ts (compila contenido e índice), validate.ts, inventory.ts
src/search/         text.ts (normalización), engine.ts (BM25 + sinónimos + erratas + reglas + apartados), model.ts (modelos explícitos)
src/pages, src/components   interfaz React
tests/              search.test.ts, model.test.ts, cases.ts, holdout.ts, python/run_snippets.py
public/sw.js        service worker (offline)
docs/               VALIDACION.md, INVENTARIO.md
```
