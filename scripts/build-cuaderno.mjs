// Empaqueta cuaderno/index.html (plantillas de PROYECTO_CALCULOS) como texto dentro de la app,
// con el modo incrustado activado. Así funciona sin internet y sin cargar archivos sueltos.
// Uso: npm run build:cuaderno (después de editar cuaderno/index.html).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const html = readFileSync(root + 'cuaderno/index.html', 'utf8');
if (!html.includes('<head>')) throw new Error('cuaderno/index.html sin <head>');
// La app es solo modo claro (app.json: userInterfaceStyle light): se desactiva el tema oscuro
// de la plantilla para que el cuaderno no salga negro cuando el teléfono está en modo oscuro.
const embedded = html
  .replace('<head>', '<head>\n<script>window.__LAB_EMBED__=true;</script>')
  .replace('<meta name="color-scheme" content="light dark">', '<meta name="color-scheme" content="light">')
  .replaceAll('(prefers-color-scheme: dark)', '(prefers-color-scheme: lab-off)');

const out =
  '// Archivo generado por scripts/build-cuaderno.mjs a partir de cuaderno/index.html. No editar a mano.\n' +
  `export const CUADERNO_HTML: string = ${JSON.stringify(embedded)};\n`;
writeFileSync(root + 'src/cuaderno/cuadernoHtml.ts', out);
console.log('src/cuaderno/cuadernoHtml.ts actualizado (' + embedded.length + ' caracteres)');
