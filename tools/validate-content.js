#!/usr/bin/env node
// Valida los bloques interactivos de los archivos markdown del curso.
//   node tools/validate-content.js                 → todo el curso
//   node tools/validate-content.js lecciones/dia-01.md gramatica/02-*.md
const fs = require('fs');
const path = require('path');
const B = require('../js/blocks.js');
const { LV_SCENES } = require('../js/oral-data.js');

const ROOT = path.resolve(__dirname, '..');
const DIRS = ['lecciones', 'gramatica', 'examen', 'conversacion'];
const KNOWN_PLAIN = ['', 'text', 'txt', 'bash', 'js', 'json', 'csv', 'html'];

let files = process.argv.slice(2);
if (!files.length) {
  DIRS.forEach(d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.md')).sort()
    .forEach(f => files.push(path.join(d, f))));
}

let errors = 0, warnings = 0;
const totals = {};
files.forEach(f => {
  const abs = path.isAbsolute(f) ? f : path.join(ROOT, f);
  const rel = path.relative(ROOT, abs);
  const md = fs.readFileSync(abs, 'utf8');
  const counts = {};
  // vallas mal cerradas / tipos desconocidos
  const fenceLines = md.split('\n').map((l, i) => [l, i + 1]).filter(([l]) => /^```/.test(l));
  if (fenceLines.length % 2) { console.log(`❌ ${rel}: número impar de vallas \`\`\` (hay un bloque sin cerrar)`); errors++; }
  fenceLines.forEach(([l, n], k) => {
    if (k % 2) return;
    const lang = l.slice(3).trim();
    if (!B.BLOCK_TYPES.includes(lang) && !KNOWN_PLAIN.includes(lang)) {
      console.log(`⚠️  ${rel}:${n}: tipo de bloque desconocido "${lang}"`); warnings++;
    }
  });
  B.extractBlocks(md).forEach(blk => {
    try {
      const parsed = B.parseBlock(blk.type, blk.body);
      counts[blk.type] = (counts[blk.type] || 0) + 1;
      totals[blk.type] = (totals[blk.type] || 0) + 1;
      if (parsed.type === 'practica') {
        totals.items = (totals.items || 0) + parsed.items.length;
        parsed.items.forEach(it => {
          if (it.kind === 'write' && it.groups.some(g => g.some(a => a.length > 90))) {
            console.log(`⚠️  ${rel}:${blk.line}: respuesta muy larga para corrección exacta (usa " ~> "): ${it.prompt.slice(0, 50)}`); warnings++;
          }
        });
      }
      if (parsed.type === 'escena' && Object.keys(LV_SCENES).length && !LV_SCENES[parsed.id]) {
        console.log(`❌ ${rel}:${blk.line}: escena desconocida "${parsed.id}"`); errors++;
      }
    } catch (e) {
      console.log(`❌ ${rel}:${blk.line + (e.line || 0)}: [${blk.type}] ${e.message}`);
      errors++;
    }
  });
  const summary = Object.entries(counts).map(([k, v]) => `${k}×${v}`).join(' ');
  if (process.argv.length > 2) console.log(`   ${rel}: ${summary || 'sin bloques interactivos'}`);
});
console.log(`\n${errors ? '❌' : '✅'} ${files.length} archivos · ${errors} errores · ${warnings} avisos · ` +
  Object.entries(totals).map(([k, v]) => `${k}: ${v}`).join(', '));
process.exit(errors ? 1 : 0);
