// Latvisky — bloques interactivos: parsers + corrector de respuestas.
// Módulo compartido por la app (navegador) y las herramientas (Node).
// Formato documentado en docs/FORMATO-CONTENIDO.md
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LVBlocks = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BLOCK_TYPES = ['practica', 'ejemplo', 'conjugacion', 'declinacion', 'dialogo', 'escritura', 'escena'];

  // ------------------------------------------------------------
  // SHA-1 síncrono (mismo resultado que hashlib.sha1 en Python)
  // ------------------------------------------------------------
  function sha1Hex(str) {
    const bytes = new TextEncoder().encode(String(str));
    const l = bytes.length;
    const words = new Uint32Array((((l + 8) >> 6) + 1) << 4);
    for (let i = 0; i < l; i++) words[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
    words[l >> 2] |= 0x80 << (24 - (l % 4) * 8);
    words[words.length - 1] = l * 8;
    let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
    const w = new Uint32Array(80);
    for (let i = 0; i < words.length; i += 16) {
      for (let t = 0; t < 16; t++) w[t] = words[i + t];
      for (let t = 16; t < 80; t++) {
        const x = w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16];
        w[t] = (x << 1) | (x >>> 31);
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4;
      for (let t = 0; t < 80; t++) {
        let f, k;
        if (t < 20) { f = (b & c) | (~b & d); k = 0x5A827999; }
        else if (t < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; }
        else if (t < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; }
        else { f = b ^ c ^ d; k = 0xCA62C1D6; }
        const temp = (((a << 5) | (a >>> 27)) + f + e + k + w[t]) | 0;
        e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = temp;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
    }
    return [h0, h1, h2, h3, h4].map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  // Identificador del archivo de audio de un texto letón: audio/lv/<id>.mp3
  function audioId(text) { return sha1Hex(text).slice(0, 16); }

  // Texto que se pronuncia para una celda de vocabulario (tablas «Letón | Español»).
  // Devuelve '' si la celda no es pronunciable (fórmulas, huecos, patrones…).
  function cellSpeech(raw) {
    const t = String(raw == null ? '' : raw)
      .replace(/[*`_]/g, '')
      .replace(/\([^()]*\)/g, ' ')
      .replace(/\s*\/\s*/g, ', ')
      .replace(/\s+/g, ' ')
      .replace(/\s+([.,!?])/g, '$1')
      .trim();
    if (!t || t.length > 90) return '';
    if (/[+=→…<>\[\]{}|]|\.\.\.|--|^-|-$|\s-\w|\w-\s/.test(t)) return '';
    if (!/[a-zāčēģīķļņšūž]{2}/i.test(t)) return '';
    return t;
  }
  const RX_LV_HEADER = /^let[oó]n\b/i;
  // Celdas de la primera columna de las tablas cuyo encabezado empieza por «Letón»
  function vocabCells(markdown) {
    const out = [];
    const lines = String(markdown).replace(/^```[\s\S]*?^```\s*$/gm, '').split('\n');
    for (let i = 0; i < lines.length; i++) {
      const cells = lines[i].trim().split('|');
      if (cells.length < 3 || cells[0] !== '' || !RX_LV_HEADER.test(cells[1].replace(/[*`_]/g, '').trim())) continue;
      if (!/^\|[\s:|-]+\|?\s*$/.test((lines[i + 1] || '').trim())) continue;
      for (let j = i + 2; j < lines.length && lines[j].trim().startsWith('|'); j++) {
        const c = cellSpeech(lines[j].trim().split('|')[1]);
        if (c) out.push(c);
        i = j;
      }
    }
    return out;
  }

  // ------------------------------------------------------------
  // Normalización y corrección de respuestas
  // ------------------------------------------------------------
  function normalizeAnswer(s) {
    return String(s == null ? '' : s)
      .normalize('NFC')
      .replace(/[.,;:!?¿¡"'“”„«»‘’`´…()]/g, ' ')
      .replace(/\s[–—-]\s/g, ' ')
      .replace(/[–—]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .toLocaleLowerCase('lv');
  }

  function stripDiacritics(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  // "(Es) dzīvoju [Rīgā/Liepājā] | Dzīvoju šeit" → todas las variantes aceptadas
  function expandVariants(spec) {
    const out = [];
    String(spec).split(/\s*\|\s*/).forEach(alt => {
      alt = alt.trim();
      if (!alt) return;
      let variants = [''];
      const re = /\(([^()]*)\)|\[([^\[\]]*)\]/g;
      let last = 0, m;
      const push = (pieces) => {
        const next = [];
        variants.forEach(v => pieces.forEach(p => { if (next.length < 64) next.push(v + p); }));
        variants = next;
      };
      while ((m = re.exec(alt))) {
        push([alt.slice(last, m.index)]);
        if (m[1] !== undefined) push([m[1], '']);
        else push(m[2].split('/').map(x => x.trim()));
        last = m.index + m[0].length;
      }
      push([alt.slice(last)]);
      variants.forEach(v => {
        v = v.replace(/\s+/g, ' ').replace(/\s+([.,!?])/g, '$1').trim();
        if (v && !out.includes(v)) out.push(v);
      });
    });
    return out;
  }

  // Compara lo que escribió el estudiante con las respuestas aceptadas.
  //   ok         → correcto
  //   diacritics → solo fallan los signos (garumzīmes / mīkstinājumi)
  //   close      → casi (un error de tecleo)
  //   wrong      → incorrecto
  function checkAnswer(input, accepted) {
    const got = normalizeAnswer(input);
    const list = Array.isArray(accepted) ? accepted : [accepted];
    if (!got) return { status: 'empty', expected: list[0] };
    const norm = list.map(normalizeAnswer);
    let i = norm.indexOf(got);
    if (i >= 0) return { status: 'ok', expected: list[i] };

    const gotBare = stripDiacritics(got);
    i = norm.findIndex(n => stripDiacritics(n) === gotBare);
    if (i >= 0) {
      const exp = norm[i];
      const marks = [];
      for (let k = 0; k < exp.length; k++) {
        if (exp[k] !== got[k]) marks.push({ pos: k, got: got[k], expected: exp[k] });
      }
      return { status: 'diacritics', expected: list[i], marks, gotNorm: got };
    }

    let best = -1, bestD = Infinity;
    norm.forEach((n, k) => {
      const d = levenshtein(stripDiacritics(n), gotBare);
      if (d < bestD) { bestD = d; best = k; }
    });
    const len = best >= 0 ? norm[best].length : 0;
    const tol = len >= 14 ? 2 : (len >= 4 ? 1 : 0);
    if (best >= 0 && bestD <= tol) return { status: 'close', expected: list[best] };
    return { status: 'wrong', expected: list[0] };
  }

  // ------------------------------------------------------------
  // Utilidades de parseo
  // ------------------------------------------------------------
  function ParseError(msg, line) { const e = new Error(msg); e.line = line; return e; }
  const RX_BLANK = /_{3,}/g;

  function splitOnce(s, sep) {
    const i = s.indexOf(sep);
    return i < 0 ? [s, null] : [s.slice(0, i), s.slice(i + sep.length)];
  }

  function parseKeyValue(line) {
    const m = /^([^:]{1,40}?):\s*(.*)$/.exec(line);
    return m ? [m[1].trim(), m[2].trim()] : null;
  }

  // ------------------------------------------------------------
  // ```practica
  // ------------------------------------------------------------
  function parsePractica(text) {
    const b = { type: 'practica', title: '', instr: '', bank: [], items: [] };
    String(text).split(/\r?\n/).forEach((raw, idx) => {
      const line = raw.trim();
      if (!line) return;
      if (line.startsWith('# ')) { b.title = line.slice(2).trim(); return; }
      if (line.startsWith('> ')) { b.instr += (b.instr ? ' ' : '') + line.slice(2).trim(); return; }
      if (/^banco:/i.test(line)) {
        b.bank = line.replace(/^banco:/i, '').split('|').map(x => x.trim()).filter(Boolean);
        return;
      }
      let [main, expl] = splitOnce(line, ' :: ');
      expl = expl ? expl.trim() : '';
      if (main.includes(' ?? ')) {
        const [prompt, rest] = splitOnce(main, ' ?? ');
        const options = rest.split(/\s*\|\s*/).map(x => x.trim()).filter(Boolean);
        const correct = [];
        const clean = options.map((o, i) => { if (o.startsWith('*')) { correct.push(i); return o.slice(1).trim(); } return o; });
        if (clean.length < 2) throw ParseError('opción múltiple con menos de 2 opciones', idx + 1);
        if (correct.length !== 1) throw ParseError('la opción múltiple necesita exactamente una opción marcada con *', idx + 1);
        b.items.push({ kind: 'choice', prompt: prompt.trim(), options: clean, answer: correct[0], expl });
        return;
      }
      if (main.includes(' ~> ')) {
        const [prompt, model] = splitOnce(main, ' ~> ');
        b.items.push({ kind: 'open', prompt: prompt.trim(), model: model.trim().replace(/\\n/g, '\n'), expl });
        return;
      }
      if (main.includes(' => ')) {
        const [prompt, rest] = splitOnce(main, ' => ');
        const blanks = (prompt.match(RX_BLANK) || []).length;
        let groups;
        if (blanks > 1) {
          groups = rest.split(/\s+;\s+/).map(expandVariants);
          if (groups.length !== blanks) throw ParseError(`hay ${blanks} huecos pero ${groups.length} respuestas (sepáralas con " ; ")`, idx + 1);
        } else {
          groups = [expandVariants(rest)];
        }
        if (groups.some(g => !g.length)) throw ParseError('respuesta vacía', idx + 1);
        b.items.push({ kind: 'write', prompt: prompt.trim(), groups, expl });
        return;
      }
      throw ParseError('línea no reconocida (falta " => ", " ?? " o " ~> "): ' + line.slice(0, 60), idx + 1);
    });
    if (!b.items.length) throw ParseError('bloque practica sin ejercicios', 1);
    return b;
  }

  // Quita pistas entre paréntesis y marcas de énfasis de un enunciado con hueco
  function cleanPrompt(p) {
    return String(p).replace(/\*+/g, '').replace(/\s*\([^()]*\)\s*/g, ' ').replace(/\s+/g, ' ').replace(/\s+([.,!?])/g, '$1').trim();
  }

  // Frase letona completa de un ejercicio de escribir (para el audio)
  function solvedSentence(item) {
    if (item.kind !== 'write') return null;
    const blanks = (item.prompt.match(RX_BLANK) || []).length;
    if (!blanks) return item.groups[0][0];
    let k = 0;
    const filled = item.prompt.replace(RX_BLANK, () => item.groups[Math.min(k++, item.groups.length - 1)][0]);
    return cleanPrompt(filled);
  }

  function itemId(item) {
    const key = item.kind === 'write' ? item.groups.map(g => g[0]).join(';')
      : item.kind === 'choice' ? item.options.join('|') : item.model;
    return sha1Hex(item.prompt + '\u0001' + key).slice(0, 10);
  }

  // ------------------------------------------------------------
  // ```ejemplo
  // ------------------------------------------------------------
  function parseEjemplo(text) {
    const b = { type: 'ejemplo', title: '', items: [] };
    String(text).split(/\r?\n/).forEach((raw, idx) => {
      const line = raw.trim();
      if (!line) return;
      if (line.startsWith('# ')) { b.title = line.slice(2).trim(); return; }
      const parts = line.split(/\s+\|\s+/).map(x => x.trim());
      if (parts.length < 2) throw ParseError('ejemplo sin traducción (usa "letón | español")', idx + 1);
      b.items.push({ lv: parts[0], es: parts[1], note: parts.slice(2).join(' · ') });
    });
    if (!b.items.length) throw ParseError('bloque ejemplo vacío', 1);
    return b;
  }

  // ------------------------------------------------------------
  // ```conjugacion
  // ------------------------------------------------------------
  const CONJ_META = ['verbo', 'significado', 'tiempo', 'tiempos', 'nota'];
  function splitForm(v) {
    const [stem, end] = splitOnce(v.trim(), '|');
    return { stem: stem.trim(), end: (end || '').trim(), full: (stem + (end || '')).replace(/\s+/g, ' ').trim() };
  }
  function parseConjugacion(text) {
    const b = { type: 'conjugacion', verb: '', meaning: '', tenses: [], note: '', rows: [] };
    String(text).split(/\r?\n/).forEach((raw, idx) => {
      const line = raw.trim();
      if (!line) return;
      const kv = parseKeyValue(line);
      if (!kv) throw ParseError('se esperaba "clave: valor"', idx + 1);
      const [k, v] = kv;
      const key = k.toLowerCase();
      if (key === 'verbo') b.verb = v;
      else if (key === 'significado') b.meaning = v;
      else if (key === 'tiempo') b.tenses = [v];
      else if (key === 'tiempos') b.tenses = v.split(/\s*\|\s*/).map(x => x.trim()).filter(Boolean);
      else if (key === 'nota') b.note = v;
      else b.rows.push({ pron: k, forms: v.split(/\s+;\s+/).map(splitForm), line: idx + 1 });
    });
    if (!b.verb) throw ParseError('falta "verbo:"', 1);
    if (!b.rows.length) throw ParseError('conjugación sin personas', 1);
    if (!b.tenses.length) b.tenses = ['presente'];
    b.rows.forEach(r => {
      if (r.forms.length !== b.tenses.length) throw ParseError(`"${r.pron}" tiene ${r.forms.length} formas pero hay ${b.tenses.length} tiempo(s)`, r.line);
    });
    return b;
  }
  function conjSpeech(row, t) { return row.pron.split('/')[0].trim() + ' ' + row.forms[t].full; }

  // ------------------------------------------------------------
  // ```declinacion
  // ------------------------------------------------------------
  const CASES = {
    nom: { name: 'Nominativo', lv: 'nominatīvs', q: 'kas?', es: '¿quién? ¿qué?' },
    gen: { name: 'Genitivo', lv: 'ģenitīvs', q: 'kā?', es: '¿de quién?' },
    dat: { name: 'Dativo', lv: 'datīvs', q: 'kam?', es: '¿a quién?' },
    acc: { name: 'Acusativo', lv: 'akuzatīvs', q: 'ko?', es: '¿qué? ¿a quién?' },
    ins: { name: 'Instrumental', lv: 'instrumentālis', q: 'ar ko?', es: '¿con qué?' },
    loc: { name: 'Locativo', lv: 'lokatīvs', q: 'kur?', es: '¿dónde?' },
    voc: { name: 'Vocativo', lv: 'vokatīvs', q: '—', es: 'para llamar' }
  };
  function parseDeclinacion(text) {
    const b = { type: 'declinacion', word: '', meaning: '', gender: '', note: '', sg: [], pl: [] };
    String(text).split(/\r?\n/).forEach((raw, idx) => {
      const line = raw.trim();
      if (!line) return;
      const kv = parseKeyValue(line);
      if (!kv) throw ParseError('se esperaba "clave: valor"', idx + 1);
      const [k, v] = kv;
      const key = k.toLowerCase();
      if (key === 'palabra') b.word = v;
      else if (key === 'significado') b.meaning = v;
      else if (key === 'genero' || key === 'género') b.gender = v;
      else if (key === 'nota') b.note = v;
      else {
        const m = /^(nom|gen|dat|acc|ins|loc|voc)(\.pl)?$/.exec(key);
        if (!m) throw ParseError('caso desconocido: ' + k, idx + 1);
        const [formPart, exPart] = splitOnce(v, ' :: ');
        const row = Object.assign({ c: m[1] }, splitForm(formPart));
        if (exPart) {
          const [lv, es] = splitOnce(exPart, ' | ');
          row.ex = { lv: lv.trim(), es: (es || '').trim() };
        }
        (m[2] ? b.pl : b.sg).push(row);
      }
    });
    if (!b.word) throw ParseError('falta "palabra:"', 1);
    if (!b.sg.length) throw ParseError('declinación sin casos', 1);
    return b;
  }

  // ------------------------------------------------------------
  // ```dialogo
  // ------------------------------------------------------------
  function parseDialogo(text) {
    const b = { type: 'dialogo', title: '', mode: 'lectura', note: '', lines: [] };
    String(text).split(/\r?\n/).forEach((raw, idx) => {
      const line = raw.trim();
      if (!line) return;
      const kv = parseKeyValue(line);
      if (!kv) throw ParseError('se esperaba "Persona: frase | traducción"', idx + 1);
      const [k, v] = kv;
      const key = k.toLowerCase();
      if (key === 'titulo' || key === 'título') { b.title = v; return; }
      if (key === 'modo') {
        if (!/^(escucha|lectura)$/.test(v)) throw ParseError('modo debe ser "escucha" o "lectura"', idx + 1);
        b.mode = v; return;
      }
      if (key === 'nota') { b.note = v; return; }
      const [lv, es] = splitOnce(v, ' | ');
      if (!lv.trim()) throw ParseError('línea de diálogo vacía', idx + 1);
      b.lines.push({ who: k, lv: lv.trim(), es: (es || '').trim() });
    });
    if (!b.lines.length) throw ParseError('diálogo sin líneas', 1);
    b.speakers = [];
    b.lines.forEach(l => { if (!b.speakers.includes(l.who)) b.speakers.push(l.who); });
    return b;
  }

  // ------------------------------------------------------------
  // ```escritura  (redacción libre con contador de palabras)
  // ------------------------------------------------------------
  function parseEscritura(text) {
    const b = { type: 'escritura', title: '', min: 0, task: '', card: '', points: [], model: '' };
    let section = null;
    const buf = { consigna: [], tarjeta: [], puntos: [], modelo: [] };
    String(text).split(/\r?\n/).forEach((raw, idx) => {
      const line = raw.replace(/\s+$/, '');
      const t = line.trim();
      const sec = /^==\s*(\w+)/.exec(t);
      if (sec) {
        section = sec[1].toLowerCase();
        if (!(section in buf)) throw ParseError('sección desconocida: ' + section, idx + 1);
        return;
      }
      if (!section) {
        if (!t) return;
        if (t.startsWith('# ')) { b.title = t.slice(2).trim(); return; }
        const kv = parseKeyValue(t);
        if (kv && /^min$/i.test(kv[0])) { b.min = parseInt(kv[1], 10) || 0; return; }
        throw ParseError('se esperaba "# título", "min: N" o una sección "== consigna"', idx + 1);
      }
      buf[section].push(line);
    });
    const join = a => a.join('\n').replace(/^\n+|\n+$/g, '');
    b.task = join(buf.consigna);
    b.card = join(buf.tarjeta);
    b.model = join(buf.modelo);
    b.points = buf.puntos.map(x => x.trim().replace(/^[-*\d.)\s]+/, '')).filter(Boolean);
    if (!b.task) throw ParseError('falta la sección "== consigna"', 1);
    return b;
  }

  function countWords(s) {
    const m = String(s).trim().match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu);
    return m ? m.length : 0;
  }

  // ------------------------------------------------------------
  // ```escena
  // ------------------------------------------------------------
  function parseEscena(text) {
    const b = { type: 'escena', id: '', caption: '' };
    String(text).split(/\r?\n/).forEach((raw, idx) => {
      const line = raw.trim();
      if (!line) return;
      const kv = parseKeyValue(line);
      if (!kv) throw ParseError('se esperaba "id: nombre"', idx + 1);
      if (kv[0].toLowerCase() === 'id') b.id = kv[1];
      else if (/^(titulo|título|pie)$/i.test(kv[0])) b.caption = kv[1];
      else throw ParseError('clave desconocida: ' + kv[0], idx + 1);
    });
    if (!b.id) throw ParseError('falta "id:"', 1);
    return b;
  }

  const PARSERS = {
    practica: parsePractica, ejemplo: parseEjemplo, conjugacion: parseConjugacion,
    declinacion: parseDeclinacion, dialogo: parseDialogo, escritura: parseEscritura, escena: parseEscena
  };
  function parseBlock(type, text) {
    if (!PARSERS[type]) throw new Error('tipo de bloque desconocido: ' + type);
    return PARSERS[type](text);
  }

  // Bloques interactivos de un documento markdown
  function extractBlocks(markdown) {
    const out = [];
    const re = /^```([a-z]+)[ \t]*\r?\n([\s\S]*?)^```[ \t]*$/gm;
    let m;
    while ((m = re.exec(markdown))) {
      if (BLOCK_TYPES.includes(m[1])) {
        out.push({ type: m[1], body: m[2], line: markdown.slice(0, m.index).split('\n').length });
      }
    }
    return out;
  }

  // Textos letones de un bloque que necesitan audio
  function speechTexts(block) {
    const t = [];
    if (block.type === 'ejemplo') block.items.forEach(i => t.push(i.lv));
    else if (block.type === 'conjugacion') block.rows.forEach(r => r.forms.forEach((f, k) => t.push(conjSpeech(r, k))));
    else if (block.type === 'declinacion') {
      block.sg.concat(block.pl).forEach(r => { t.push(r.full); if (r.ex) t.push(r.ex.lv); });
    } else if (block.type === 'dialogo') block.lines.forEach(l => t.push(l.lv));
    else if (block.type === 'practica') block.items.forEach(i => { const s = solvedSentence(i); if (s) t.push(s); });
    return t.map(x => x.replace(/\*+/g, '').trim()).filter(Boolean);
  }

  return {
    BLOCK_TYPES, CASES, sha1Hex, audioId, cellSpeech, vocabCells, RX_LV_HEADER, normalizeAnswer, stripDiacritics, levenshtein,
    expandVariants, checkAnswer, parseBlock, extractBlocks, speechTexts, solvedSentence,
    cleanPrompt, itemId, conjSpeech, countWords, RX_BLANK
  };
});
