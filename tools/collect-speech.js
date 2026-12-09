#!/usr/bin/env node
// Reúne todos los textos en letón que la app puede reproducir con 🔊:
//   · bloques interactivos del contenido (ejemplo, conjugacion, declinacion,
//     dialogo y frases resueltas de practica)
//   · la primera columna de las tablas de vocabulario «Letón | Español»
//   · la práctica oral (js/oral-data.js): preguntas, respuestas modelo,
//     descripciones de escenas y preguntas modelo de los anuncios
// Imprime un array JSON. Lo usa tools/build-audio.py.
//   node tools/collect-speech.js            → JSON
//   node tools/collect-speech.js --stats    → recuento por origen
const fs = require('fs');
const path = require('path');
const B = require('../js/blocks.js');
const O = require('../js/oral-data.js');

const ROOT = path.resolve(__dirname, '..');
const DIRS = ['lecciones', 'gramatica', 'examen', 'conversacion'];
const clean = t => String(t || '').replace(/\*+/g, '').trim();

const texts = new Set();
const stats = {};
const add = (t, src) => {
  const c = clean(t);
  if (!c || c.length > 400) return;
  if (!texts.has(c)) stats[src] = (stats[src] || 0) + 1;
  texts.add(c);
};

DIRS.forEach(d => {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().forEach(f => {
    const md = fs.readFileSync(path.join(dir, f), 'utf8');
    B.vocabCells(md).forEach(t => add(t, 'tabla'));
    B.extractBlocks(md).forEach(blk => {
      let parsed;
      try { parsed = B.parseBlock(blk.type, blk.body); } catch (e) { return; }
      B.speechTexts(parsed).forEach(t => add(t, blk.type));
    });
  });
});

O.LV_ORAL_TOPICS.forEach(t => t.qs.forEach(q => { add(q.q, 'oral'); add(q.a, 'oral'); }));
Object.values(O.LV_SCENES).forEach(sc => sc.model.forEach(m => add(m[0], 'oral')));
O.LV_ORAL_ADS.forEach(ad => ad.answers.forEach(a => add(B.expandVariants(a)[0], 'oral')));

if (process.argv.includes('--stats')) {
  console.log(stats, 'total:', texts.size);
} else {
  process.stdout.write(JSON.stringify([...texts].sort()));
}
