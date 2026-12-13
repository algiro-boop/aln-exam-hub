"""Ejecuta TODAS las plantillas Python de las fichas y recetas y comprueba sus salidas.

Uso:
    python3 tests/python/run_snippets.py            # comprobar
    python3 tests/python/run_snippets.py --write    # reescribir los bloques ```text salida
    python3 tests/python/run_snippets.py trapecio   # solo las fichas cuyo id contenga «trapecio»

Reglas:
  * Los bloques ```python de una ficha se ejecutan en orden en un mismo espacio de nombres.
  * Un bloque ```text salida se compara con la salida impresa por el bloque Python anterior.
  * Cada bloque ```python minimo se ejecuta además AISLADO (debe poder copiarse tal cual).
  * Los bloques con la etiqueta «fragmento» no se ejecutan (son trozos para completar).
  * Cada receta se ejecuta completa (plantilla «copiar todo») y se compara con su salida.
"""
import contextlib
import io
import json
import os
import math
import re
import signal
import sys
import time
import traceback
import warnings

os.environ.setdefault("MPLBACKEND", "Agg")
import matplotlib  # noqa: E402

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

plt.show = lambda *a, **k: None
warnings.filterwarnings("ignore")

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CONTENT = os.path.join(ROOT, "src", "generated", "content.json")
WRITE = "--write" in sys.argv
FILTER = [a for a in sys.argv[1:] if not a.startswith("--")]
TIMEOUT = 60


class Timeout(Exception):
    pass


def _alarm(signum, frame):
    raise Timeout()


signal.signal(signal.SIGALRM, _alarm)


def norm(s: str) -> str:
    return "\n".join(line.rstrip() for line in s.strip().splitlines())


NUM = re.compile(r"[-+]?\d+(?:\.\d+)?(?:e[-+]?\d+)?", re.I)


def same(expected: str, got: str, approx: bool) -> bool:
    """Exacta, o con «salida aprox»: mismo texto y números del mismo orden de magnitud.

    Se usa solo en ejemplos cuyo resultado depende de la plataforma (BLAS, libm): matrices con
    número de condición enorme o búsquedas aleatorias. Ahí las últimas cifras cambian de un
    ordenador a otro y eso es justamente lo que enseñan esas fichas.
    """
    e, g = norm(expected), norm(got)
    if e == g:
        return True
    if NUM.sub("#", e) != NUM.sub("#", g):
        return False
    for a, b in zip(NUM.findall(e), NUM.findall(g)):
        a, b = float(a), float(b)
        if a == b or max(abs(a), abs(b)) < 1e-12:  # nivel de épsilon de máquina: ruido en cualquier ordenador
            continue
        if not approx:
            return False
        if a == 0 or b == 0 or (a > 0) != (b > 0):
            if max(abs(a), abs(b)) > 1e-12:
                return False
            continue
        if abs(a - b) <= 0.10 * max(abs(a), abs(b)):  # valores «normales»: dentro del 10 %
            continue
        ruido = min(abs(a), abs(b)) < 0.1 or min(abs(a), abs(b)) > 1e15  # errores de redondeo, cond > 1/eps
        if not ruido or abs(math.log10(abs(a) / abs(b))) > 1.0:  # como mucho un factor 10
            return False
    return True


def run(code: str, ns: dict) -> str:
    buf = io.StringIO()
    signal.alarm(TIMEOUT)
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(code, "<plantilla>", "exec"), ns)
    finally:
        signal.alarm(0)
        plt.close("all")
    return buf.getvalue()


def rewrite_salidas(path: str, outputs: list) -> None:
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    it = iter(outputs)

    def repl(m):
        try:
            return "```text " + m.group(1) + "\n" + norm(next(it)) + "\n```"
        except StopIteration:
            return m.group(0)

    text = re.sub(r"```text (salida(?: aprox)?)\n[\s\S]*?```", repl, text)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)


def check_method(m: dict) -> list:
    errors = []
    segs = [seg for sec in m["sections"] for seg in sec["segments"] if seg["type"] == "code"]
    ns = {"__name__": "__main__"}
    last_out = ""
    outputs = []
    for seg in segs:
        tag = seg["tag"]
        if seg["lang"] == "python" and "fragmento" not in tag:
            try:
                last_out = run(seg["code"], ns)
            except Timeout:
                errors.append(f"[{tag}] supera {TIMEOUT}s")
                last_out = ""
            except Exception:
                errors.append(f"[{tag}] error:\n" + traceback.format_exc(limit=3))
                last_out = ""
        elif seg["lang"] == "text" and tag.startswith("salida"):
            outputs.append(last_out)
            if not WRITE and not same(seg["code"], last_out, "aprox" in tag):
                errors.append(
                    "[salida] no coincide.\n--- esperado\n" + norm(seg["code"]) + "\n--- obtenido\n" + norm(last_out)
                )
    # el código mínimo debe funcionar aislado
    for seg in segs:
        if seg["tag"] == "minimo" and seg["lang"] == "python":
            try:
                run(seg["code"], {"__name__": "__main__"})
            except Exception:
                errors.append("[minimo aislado] error:\n" + traceback.format_exc(limit=3))
    if WRITE and outputs:
        rewrite_salidas(os.path.join(ROOT, "content", "methods", m["id"] + ".md"), outputs)
    return errors


def check_recipe(r: dict) -> list:
    errors = []
    try:
        out = run(r["fullCode"], {"__name__": "__main__"})
    except Exception:
        return ["[plantilla completa] error:\n" + traceback.format_exc(limit=3)]
    if r.get("expected") is not None:
        if WRITE:
            rewrite_salidas(os.path.join(ROOT, "content", "recipes", r["id"] + ".md"), [out])
        elif not same(r["expected"], out, bool(r.get("expectedApprox"))):
            errors.append("[salida] no coincide.\n--- esperado\n" + norm(r["expected"]) + "\n--- obtenido\n" + norm(out))
    return errors


def main() -> int:
    with open(CONTENT, encoding="utf-8") as fh:
        content = json.load(fh)
    items = [("ficha", m, check_method) for m in content["methods"]] + [
        ("receta", r, check_recipe) for r in content["recipes"]
    ]
    if FILTER:
        items = [it for it in items if any(f in it[1]["id"] for f in FILTER)]
    failed = 0
    blocks = 0
    t0 = time.time()
    for kind, doc, fn in items:
        errs = fn(doc)
        blocks += 1
        if errs:
            failed += 1
            print(f"✗ {kind} {doc['id']}")
            for e in errs:
                print("    " + e.replace("\n", "\n    "))
        else:
            print(f"✓ {kind} {doc['id']}")
    print(f"\n{len(items) - failed}/{len(items)} documentos correctos ({time.time() - t0:.1f}s)")
    if WRITE:
        print("Salidas reescritas: vuelve a ejecutar `npm run content` y revisa el diff.")
    return 1 if failed and not WRITE else 0


if __name__ == "__main__":
    sys.exit(main())
