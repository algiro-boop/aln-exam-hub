import { useState } from 'react';

const LABELS: Record<string, string> = {
  minimo: 'Código mínimo',
  manual: 'Implementación manual',
  ejemplo: 'Ejemplo ejecutable',
  salida: 'Salida verificada',
};

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // alternativa para contextos sin permiso de portapapeles
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export function CopyButton({ text, label = 'Copiar' }: { text: string; label?: string }) {
  const [done, setDone] = useState<null | boolean>(null);
  return (
    <button
      className={'btn btn-copy' + (done ? ' ok' : '')}
      onClick={async () => {
        setDone(await copyText(text));
        setTimeout(() => setDone(null), 1400);
      }}
      title="Copiar al portapapeles"
    >
      {done === null ? label : done ? 'Copiado ✓' : 'No se pudo copiar'}
    </button>
  );
}

/** Bloque de código ya resaltado en compilación (HTML de highlight.js). */
export function CodeBlock({ code, html, tag = '', lang = 'python', title }: { code: string; html: string; tag?: string; lang?: string; title?: string }) {
  const isOut = lang === 'text';
  const label = title ?? (tag.includes('aprox') ? 'Salida de referencia (las últimas cifras cambian según el ordenador)' : LABELS[tag.split(/\s+/)[0]] || (isOut ? 'Salida' : 'Python'));
  // marca las líneas «# <-» (variables a sustituir)
  const marked = html.replaceAll('<span class="hljs-comment"># &lt;-', '<span class="hljs-comment ph"># &lt;-');
  return (
    <div className={'code' + (isOut ? ' code-out' : '')}>
      <div className="code-head">
        <span>{label}</span>
        {!isOut && <CopyButton text={code} />}
      </div>
      <pre>
        <code className={isOut ? '' : 'hljs language-python'} dangerouslySetInnerHTML={{ __html: isOut ? escapeHtml(code) : marked }} />
      </pre>
    </div>
  );
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
