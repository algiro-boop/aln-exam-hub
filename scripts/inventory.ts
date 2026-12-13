// Genera docs/INVENTARIO.md: listado de fichas, recetas y funciones (npm run inventory).
import fs from 'node:fs';
import path from 'node:path';
import content from '../src/generated/content.json' with { type: 'json' };
import type { Content } from '../src/types';

const C = content as unknown as Content;
const L: string[] = ['# Inventario de contenido', '', `${C.methods.length} fichas · ${C.recipes.length} recetas · ${C.functions.length} funciones de Python. Generado con \`npm run inventory\`.`, ''];
for (const tema of [1, 2, 3, 5]) {
  const ms = C.methods.filter((m) => m.tema === tema);
  L.push(`## Tema ${tema} (${ms.length} fichas)`, '', '| Ficha | Bloque | Frecuencia en examen | Exámenes | Extra |', '|---|---|---|---|---|');
  for (const m of ms.sort((a, b) => a.bloque.localeCompare(b.bloque) || a.priority - b.priority))
    L.push(`| \`${m.id}\` — ${m.title} | ${m.bloque} | ${['', 'alta', 'media', 'baja'][m.priority]} | ${m.exams.length} | ${m.extra ? 'sí' : ''} |`);
  L.push('');
}
L.push('## Recetas «Resolver por pasos»', '', '| Receta | Temas | Cadena |', '|---|---|---|');
for (const r of C.recipes) L.push(`| \`${r.id}\` — ${r.title} | ${r.temas.join(', ')} | ${r.pipeline} |`);
L.push('', '## Funciones de Python', '', '| Función | Módulo | Fichas |', '|---|---|---|');
for (const f of C.functions) L.push(`| \`${f.name}\` | ${f.module} | ${f.methods.join(', ')} |`);
fs.writeFileSync(path.join(import.meta.dirname, '..', 'docs', 'INVENTARIO.md'), L.join('\n') + '\n');
console.log('docs/INVENTARIO.md escrito');
