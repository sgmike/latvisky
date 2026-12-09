#!/usr/bin/env node
// Genera descargas/hoja-declinaciones-verbos.pdf (A4, para imprimir) a partir de
// gramatica/00-hoja-declinaciones-verbos.md. Necesita Playwright con Chromium:
//
//   NODE_PATH=$(npm root -g) node tools/build-hoja-pdf.js
//
// Vuelve a ejecutarlo cada vez que cambies la hoja en markdown.

const fs = require('fs');
const path = require('path');
const { marked } = require('../vendor/marked.min.js');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'gramatica/00-hoja-declinaciones-verbos.md');
const OUT = path.join(ROOT, 'descargas/hoja-declinaciones-verbos.pdf');

let md = fs.readFileSync(SRC, 'utf8');
// Fuera el título, la introducción y el botón de descarga: el PDF lleva su propia cabecera.
md = md.slice(md.indexOf('## Parte 1'));

let html = marked.parse(md);
// Cada «Parte» va en su propia sección para que empiece en página nueva.
html = html
  .split(/(?=<h2)/)
  .filter(s => s.trim())
  .map(s => `<section class="parte">${s}</section>`)
  .join('\n');
// Línea de separación entre singular y plural en las tablas de casos.
html = html.replace(/<tr>(\s*<td><strong>N pl<\/strong>)/g, '<tr class="sep">$1');
// Las tablas de 5 columnas o más con celdas largas ocupan las dos columnas de la página.
html = html.replace(/<table>([\s\S]*?)<\/table>/g, (m, inner) => {
  const cols = ((inner.match(/<thead>[\s\S]*?<\/thead>/) || [''])[0].match(/<th[ >]/g) || []).length;
  const text = inner.replace(/<[^>]+>/g, '');
  const rows = inner.split('<tr').length - 2;
  const wide = cols >= 3 && (text.length / Math.max(rows, 1) > 95 || (cols >= 5 && rows >= 20));
  return `<table class="c${cols}${wide ? ' wide' : ''}">${inner}</table>`;
});

const page = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<title>Letón A2 · Hoja de referencia: declinaciones y verbos</title>
<style>
  @page { size: A4; margin: 9mm 9mm 12mm 9mm; }
  * { box-sizing: border-box; }
  html { font-family: Inter, 'DejaVu Sans', 'Noto Color Emoji', sans-serif; font-size: 7.7pt; line-height: 1.28; color: #111827; }
  body { margin: 0; }
  header { display: flex; align-items: stretch; gap: 3mm; margin-bottom: 2.5mm; }
  header .flag { width: 9mm; border-radius: 1mm; background: linear-gradient(#9E1B1F 0 40%, #fff 40% 60%, #9E1B1F 60% 100%); border: 0.3pt solid #9E1B1F; }
  header h1 { font-size: 15pt; line-height: 1.1; margin: 0; letter-spacing: -0.01em; }
  header p { margin: 0.6mm 0 0; color: #4b5563; font-size: 7.6pt; }
  section.parte { columns: 2; column-gap: 5mm; }
  section.parte + section.parte { break-before: page; }
  h2 { column-span: all; margin: 0 0 2mm; padding: 1.4mm 2.5mm; background: #9E1B1F; color: #fff; font-size: 10pt; border-radius: 1mm; letter-spacing: 0.02em; }
  h3 { margin: 2.6mm 0 1mm; font-size: 8.6pt; color: #9E1B1F; break-after: avoid; border-bottom: 0.6pt solid #9E1B1F; padding-bottom: 0.4mm; }
  h2 + h3 { margin-top: 0; }
  p { margin: 1mm 0; }
  ul, ol { margin: 1mm 0; padding-left: 3.6mm; }
  li { margin: 0.45mm 0; }
  li, p, blockquote, ul { break-inside: avoid; }
  em { font-style: italic; color: #1f2937; }
  strong { font-weight: 700; }
  table { width: 100%; border-collapse: collapse; margin: 1.2mm 0 1.6mm; break-inside: avoid; }
  table.wide, .span { column-span: all; }
  h3.span, p.span { break-after: avoid; }
  p.span { margin: 0 0 1mm; }
  th, td { border: 0.35pt solid #9ca3af; padding: 0.55mm 1.2mm; text-align: left; vertical-align: top; }
  th { background: #f3e3e3; font-weight: 700; }
  tbody tr:nth-child(even) td { background: #faf7f7; }
  td strong { color: #9E1B1F; white-space: nowrap; }
  td:first-child strong, th strong { color: #111827; }
  td:first-child { white-space: nowrap; }
  /* separa singular y plural en las tablas de casos */
  tbody tr.sep td { border-top: 2px solid #9E1B1F; }   /* < 2px empata con el borde gris y no se ve */
  blockquote { margin: 1.2mm 0; padding: 0.8mm 2mm; border-left: 1.6pt solid #9E1B1F; background: #fbf1f1; }
  blockquote p { margin: 0; }
  a { color: inherit; text-decoration: none; }
</style></head>
<body>
<header>
  <div class="flag"></div>
  <div>
    <h1>Letón A2 · Hoja de referencia</h1>
    <p>Declinaciones, verbos y las reglas básicas que hay que saberse · Latvisky · sgmike.github.io/latvisky</p>
  </div>
</header>
${html}
</body></html>`;

// HOJA_HTML=/ruta/vista.html guarda además el HTML intermedio, para depurar la maquetación.
if (process.env.HOJA_HTML) fs.writeFileSync(process.env.HOJA_HTML, page);

(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(page, { waitUntil: 'load' });
  await p.evaluate(() => {
    // Título y texto que preceden a una tabla ancha también ocupan las dos columnas.
    document.querySelectorAll('table.wide').forEach(t => {
      let n = t.previousElementSibling;
      while (n && (n.tagName === 'P' || n.tagName === 'H3')) {
        n.classList.add('span');
        if (n.tagName === 'H3') break;
        n = n.previousElementSibling;
      }
    });
    // La nota que sigue a una tabla ancha, también.
    document.querySelectorAll('table.wide + blockquote').forEach(b => b.classList.add('span'));
    return document.fonts.ready;
  });
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  await p.pdf({
    path: OUT,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="width:100%;font-family:Inter,sans-serif;font-size:6.5pt;color:#6b7280;padding:0 9mm;display:flex;justify-content:space-between;">
      <span>Latvisky · Letón A2 · Hoja de referencia</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`,
  });
  await browser.close();
  console.log('OK', path.relative(ROOT, OUT), (fs.statSync(OUT).size / 1024).toFixed(0) + ' kB');
})().catch(e => { console.error(e); process.exit(1); });
