// Latvisky — widgets interactivos de las lecciones.
// Convierte los bloques ```practica / ejemplo / conjugacion / declinacion /
// dialogo / escritura / escena del markdown en componentes vivos.
// Depende de: js/blocks.js (LVBlocks) y de app.js (state, saveState, speak…).

const LV_KEYS = ['ā', 'č', 'ē', 'ģ', 'ī', 'ķ', 'ļ', 'ņ', 'š', 'ū', 'ž'];

function inlineMd(s) {
  return escapeHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function exState(fileKey) {
  if (!state.ex) state.ex = {};
  if (!state.ex[fileKey]) state.ex[fileKey] = {};
  return state.ex[fileKey];
}

function draftsState() {
  if (!state.drafts) state.drafts = {};
  return state.drafts;
}

let _draftTimer = null;
function saveDraft(key, value) {
  const d = draftsState();
  if (value) d[key] = value; else delete d[key];
  clearTimeout(_draftTimer);
  _draftTimer = setTimeout(saveState, 600);
}

function audioBtn(text, cls = '') {
  if (!canSpeak(text)) return '';
  return `<button type="button" class="lv-audio ${cls}" data-say="${escapeHtml(text)}" aria-label="Escuchar">🔊</button>`;
}

function wireAudio(root) {
  root.querySelectorAll('.lv-audio[data-say]').forEach(b => {
    if (b._wired) return;
    b._wired = true;
    b.addEventListener('click', e => {
      e.stopPropagation();
      e.preventDefault();
      b.classList.add('playing');
      speak(b.dataset.say).then(() => b.classList.remove('playing'));
    });
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

function replay(node, cls) {
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
}

// ------------------------------------------------------------
// Teclado de letras letonas
// ------------------------------------------------------------
function makeKeypad(scope) {
  const pad = el(`<div class="lv-keys" aria-label="Letras letonas">
    <button type="button" class="lv-key lv-shift" title="Mayúscula">⇧</button>
    ${LV_KEYS.map(k => `<button type="button" class="lv-key" data-k="${k}">${k}</button>`).join('')}
  </div>`);
  let upper = false;
  scope.addEventListener('focusin', e => {
    if (e.target.matches('input.lv-in, textarea.lv-in')) scope._lastInput = e.target;
  });
  pad.addEventListener('pointerdown', e => {
    const btn = e.target.closest('.lv-key');
    if (!btn) return;
    e.preventDefault();
    if (btn.classList.contains('lv-shift')) {
      upper = !upper;
      pad.classList.toggle('upper', upper);
      return;
    }
    const input = scope._lastInput && document.contains(scope._lastInput) && !scope._lastInput.readOnly
      ? scope._lastInput
      : scope.querySelector('input.lv-in:not([readonly]), textarea.lv-in:not([readonly])');
    if (!input) return;
    const ch = upper ? btn.dataset.k.toLocaleUpperCase('lv') : btn.dataset.k;
    const s = input.selectionStart ?? input.value.length;
    const e2 = input.selectionEnd ?? input.value.length;
    input.value = input.value.slice(0, s) + ch + input.value.slice(e2);
    input.focus();
    input.setSelectionRange(s + ch.length, s + ch.length);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (upper) { upper = false; pad.classList.remove('upper'); }
  });
  return pad;
}

const INPUT_ATTRS = 'autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" lang="lv"';

// ------------------------------------------------------------
// PRACTICA — ejercicios con corrección inmediata
// ------------------------------------------------------------
function renderPractica(block, fileKey, opts = {}) {
  const st = opts.ephemeral ? {} : exState(fileKey);
  const wrap = el(`<section class="lv-practica lv-widget">
    <header class="lv-w-head">
      <div class="lv-w-title">✍️ ${inlineMd(block.title || 'Practica')}</div>
      <div class="lv-score" title="Aciertos"></div>
    </header>
    ${block.instr ? `<p class="lv-instr">${inlineMd(block.instr)}</p>` : ''}
    ${block.bank.length ? `<div class="lv-bank">${block.bank.map(w => `<button type="button" class="lv-chip" data-w="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join('')}</div>` : ''}
    <ol class="lv-items"></ol>
    <footer class="lv-w-foot"><button type="button" class="lv-link lv-reset">↺ Reiniciar ejercicio</button></footer>
  </section>`);
  const list = wrap.querySelector('.lv-items');
  const hasWrite = block.items.some(i => i.kind !== 'choice');
  if (hasWrite) list.before(makeKeypad(wrap));

  const gradable = block.items.filter(i => i.kind !== 'open');
  const ids = block.items.map(LVBlocks.itemId);

  function refreshScore() {
    const ok = block.items.filter((it, i) => it.kind !== 'open' && st[ids[i]] === 'ok').length;
    const done = block.items.filter((it, i) => st[ids[i]]).length;
    const score = wrap.querySelector('.lv-score');
    score.textContent = gradable.length ? `${ok}/${gradable.length}` : `${done}/${block.items.length}`;
    const complete = done === block.items.length;
    if (complete && !wrap.classList.contains('complete')) replay(score, 'lv-pulse');
    wrap.classList.toggle('complete', complete);
    wrap.classList.toggle('perfect', complete && ok === gradable.length && gradable.length > 0);
  }

  function commit(id, value) {
    st[id] = value;
    if (!opts.ephemeral) {
      saveState();
      if (value === 'ok') updateStreak();
      document.dispatchEvent(new CustomEvent('lv-progress', { detail: { fileKey } }));
    }
    refreshScore();
  }

  block.items.forEach((item, idx) => {
    const id = ids[idx];
    const li = el('<li class="lv-item"></li>');
    if (item.kind === 'write') buildWrite(li, item, id);
    else if (item.kind === 'choice') buildChoice(li, item, id);
    else buildOpen(li, item, id);
    list.appendChild(li);
  });

  // Banco de palabras: toca una ficha para escribirla en el hueco activo
  wrap.querySelectorAll('.lv-chip').forEach(chip => {
    chip.addEventListener('pointerdown', e => {
      e.preventDefault();
      const input = wrap._lastInput && !wrap._lastInput.readOnly ? wrap._lastInput
        : wrap.querySelector('input.lv-in:not([readonly])');
      if (!input) return;
      input.value = chip.dataset.w;
      input.focus();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });

  wrap.querySelector('.lv-reset').addEventListener('click', () => {
    ids.forEach(id => { delete st[id]; delete draftsState()[id]; });
    if (!opts.ephemeral) {
      saveState();
      document.dispatchEvent(new CustomEvent('lv-progress', { detail: { fileKey } }));
    }
    wrap.replaceWith(renderPractica(block, fileKey, opts));
  });

  function explHtml(item) {
    return item.expl ? `<div class="lv-expl">💡 ${inlineMd(item.expl)}</div>` : '';
  }

  function answerLine(item) {
    const main = item.groups.map(g => g[0]).join(' · ');
    const alts = item.groups.length === 1 ? item.groups[0].slice(1, 4) : [];
    return `<div class="lv-answer">Respuesta: <strong lang="lv">${escapeHtml(main)}</strong>
      ${alts.length ? `<span class="lv-alts">También vale: ${alts.map(escapeHtml).join(' · ')}</span>` : ''}</div>`;
  }

  // ---- escribir -------------------------------------------------
  function buildWrite(li, item, id) {
    const parts = item.prompt.split(LVBlocks.RX_BLANK);
    const blanks = parts.length - 1;
    let promptHtml = '';
    if (blanks) {
      parts.forEach((p, i) => {
        promptHtml += inlineMd(p);
        if (i < blanks) {
          const w = Math.min(26, Math.max(5, Math.max(...item.groups[i].map(a => a.length)) + 2));
          promptHtml += `<input class="lv-in" data-g="${i}" style="width:${w}ch" ${INPUT_ATTRS} />`;
        }
      });
    } else {
      promptHtml = `<div class="lv-q">${inlineMd(item.prompt)}</div>
        <input class="lv-in lv-in-full" data-g="0" placeholder="Escribe en letón…" ${INPUT_ATTRS} />`;
    }
    li.innerHTML = `
      <div class="lv-prompt">${promptHtml}</div>
      <div class="lv-actions">
        <button type="button" class="lv-btn lv-check">Comprobar</button>
        <button type="button" class="lv-btn ghost lv-hint" title="Pista">💡 Pista</button>
        <button type="button" class="lv-btn ghost lv-show" title="Ver respuesta">👁 Respuesta</button>
      </div>
      <div class="lv-feedback" aria-live="polite"></div>`;
    const inputs = [...li.querySelectorAll('.lv-in')];
    const fb = li.querySelector('.lv-feedback');
    let attempts = 0;

    function lock(status) {
      inputs.forEach((inp, g) => {
        inp.value = item.groups[g][0];
        inp.readOnly = true;
        inp.classList.remove('bad', 'warn');
        inp.classList.add(status === 'ok' ? 'good' : 'shown');
      });
      li.classList.add('done', status === 'ok' ? 'is-ok' : 'is-shown');
      li.querySelector('.lv-actions').remove();
    }

    function finish(status, typed) {
      const sentence = LVBlocks.solvedSentence(item);
      lock(status);
      if (status === 'ok' && typed) inputs.forEach((inp, g) => { inp.value = typed[g]; });
      fb.innerHTML = (status === 'ok'
        ? `<div class="lv-ok">✓ ¡Correcto! ${audioBtn(sentence)}</div>`
        : answerLine(item) + (sentence ? `<div class="lv-say">${audioBtn(sentence)}</div>` : ''))
        + explHtml(item);
      wireAudio(fb);
    }

    function check() {
      const typed = inputs.map(i => i.value);
      if (typed.every(v => !v.trim())) { inputs[0].focus(); return; }
      const res = inputs.map((inp, g) => LVBlocks.checkAnswer(inp.value, item.groups[g]));
      inputs.forEach((inp, g) => {
        inp.classList.remove('good', 'bad', 'warn');
        const s = res[g].status;
        inp.classList.add(s === 'ok' ? 'good' : (s === 'diacritics' || s === 'close') ? 'warn' : 'bad');
      });
      if (res.every(r => r.status === 'ok')) {
        finish('ok', typed.map((v, g) => res[g].expected.length === v.trim().length ? v.trim() : res[g].expected));
        commit(id, 'ok');
        return;
      }
      attempts++;
      const msgs = [];
      res.forEach(r => {
        if (r.status === 'diacritics') {
          const chars = [...r.gotNorm].map((c, k) => r.marks.some(m => m.pos === k) ? `<mark>${escapeHtml(c)}</mark>` : escapeHtml(c)).join('');
          const fixes = [...new Set(r.marks.map(m => `${m.got} → ?`))].length;
          msgs.push(`<div class="lv-warn">🟡 ¡Casi! Las letras son correctas, pero revisa los <strong>signos</strong> en ${fixes === 1 ? 'la letra marcada' : 'las letras marcadas'}: <span class="lv-diff" lang="lv">${chars}</span></div>`);
        } else if (r.status === 'close') {
          msgs.push('<div class="lv-warn">🟠 Muy cerca: solo una letra no coincide. Revisa la <strong>terminación</strong> (¿caso, persona?) y la ortografía.</div>');
        }
      });
      if (!msgs.length || res.some(r => r.status === 'wrong' || r.status === 'empty')) {
        msgs.push(`<div class="lv-bad">✗ Todavía no. ${attempts >= 2 ? 'Puedes pedir una pista o ver la respuesta.' : 'Inténtalo otra vez.'}</div>`);
      }
      fb.innerHTML = msgs.join('');
      replay(li, 'lv-shake');
      if (attempts >= 2) li.querySelector('.lv-show').classList.add('nudge');
    }

    li.querySelector('.lv-check').addEventListener('click', check);
    inputs.forEach(inp => {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); check(); }
      });
      inp.addEventListener('input', () => inp.classList.remove('good', 'bad', 'warn'));
    });
    li.querySelector('.lv-hint').addEventListener('click', () => {
      const hints = item.groups.map(g => {
        const a = g[0];
        let seen = 0;
        return [...a].map(c => (/\s/.test(c) ? ' ' : (/[\p{L}\p{N}]/u.test(c) ? (seen++ < 1 ? c : '·') : c))).join('');
      });
      fb.innerHTML = `<div class="lv-hintline">💡 Pista: <span class="lv-diff" lang="lv">${hints.map(escapeHtml).join(' &nbsp;/&nbsp; ')}</span></div>`;
    });
    li.querySelector('.lv-show').addEventListener('click', () => {
      finish('shown');
      commit(id, 'shown');
    });

    if (st[id] === 'ok') finish('ok');
    else if (st[id] === 'shown') finish('shown');
  }

  // ---- opción múltiple -------------------------------------------
  function buildChoice(li, item, id) {
    li.innerHTML = `
      <div class="lv-q">${inlineMd(item.prompt)}</div>
      <div class="lv-options">${item.options.map((o, i) => `<button type="button" class="lv-opt" data-i="${i}">${inlineMd(o)}</button>`).join('')}</div>
      <div class="lv-feedback" aria-live="polite"></div>`;
    const fb = li.querySelector('.lv-feedback');
    const btns = [...li.querySelectorAll('.lv-opt')];
    let missed = false;
    function solved(first) {
      btns.forEach((b, i) => { b.disabled = true; if (i === item.answer) b.classList.add('good'); });
      li.classList.add('done', first ? 'is-ok' : 'is-shown');
      fb.innerHTML = `<div class="${first ? 'lv-ok' : 'lv-answer'}">${first ? '✓ ¡Correcto!' : 'La respuesta correcta está marcada en verde.'}</div>${explHtml(item)}`;
    }
    btns.forEach((b, i) => b.addEventListener('click', () => {
      if (i === item.answer) {
        solved(!missed);
        commit(id, missed ? 'shown' : 'ok');
      } else {
        missed = true;
        b.classList.add('bad');
        b.disabled = true;
        replay(li, 'lv-shake');
        fb.innerHTML = '<div class="lv-bad">✗ No es esa. Prueba otra.</div>';
      }
    }));
    if (st[id] === 'ok') solved(true);
    else if (st[id] === 'shown') solved(false);
  }

  // ---- respuesta abierta -----------------------------------------
  function buildOpen(li, item, id) {
    li.innerHTML = `
      <div class="lv-q">${inlineMd(item.prompt)}</div>
      <textarea class="lv-in lv-area" rows="2" placeholder="Escribe aquí tu respuesta…" ${INPUT_ATTRS}></textarea>
      <div class="lv-actions">
        <button type="button" class="lv-btn lv-model">👁 Ver respuesta modelo</button>
        <button type="button" class="lv-btn ghost lv-donebtn">✔ Hecho</button>
      </div>
      <div class="lv-feedback"></div>`;
    const ta = li.querySelector('textarea');
    const fb = li.querySelector('.lv-feedback');
    ta.value = draftsState()[id] || '';
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(320, ta.scrollHeight + 2) + 'px'; };
    ta.addEventListener('input', () => { grow(); if (!opts.ephemeral) saveDraft(id, ta.value); });
    setTimeout(grow, 0);
    const showModel = () => {
      fb.innerHTML = `<div class="lv-answer"><div class="lv-model-label">Respuesta modelo</div><div class="lv-model-text" lang="lv">${escapeHtml(item.model)}</div></div>${explHtml(item)}`;
    };
    li.querySelector('.lv-model').addEventListener('click', showModel);
    li.querySelector('.lv-donebtn').addEventListener('click', () => {
      li.classList.add('done', 'is-ok');
      commit(id, 'ok');
    });
    if (st[id]) { li.classList.add('done', 'is-ok'); }
  }

  refreshScore();
  return wrap;
}

// ------------------------------------------------------------
// EJEMPLO — tarjetas con audio y traducción oculta
// ------------------------------------------------------------
function renderEjemplo(block) {
  const wrap = el(`<section class="lv-ejemplos lv-widget">
    <header class="lv-w-head">
      <div class="lv-w-title">💬 ${inlineMd(block.title || 'Ejemplos')}</div>
      <button type="button" class="lv-link lv-all">Mostrar traducciones</button>
    </header>
    <div class="lv-ej-list">
      ${block.items.map((it, i) => `
        <div class="lv-ej" style="--i:${i}" role="button" tabindex="0" aria-expanded="false">
          <div class="lv-ej-top">
            <span class="lv-ej-lv" lang="lv">${inlineMd(it.lv)}</span>
            ${audioBtn(it.lv.replace(/\*+/g, ''))}
          </div>
          <div class="lv-ej-es"><div>${inlineMd(it.es)}${it.note ? `<span class="lv-ej-note">${inlineMd(it.note)}</span>` : ''}</div></div>
        </div>`).join('')}
    </div>
    <p class="lv-tip">Toca una frase para ver la traducción${block.items.some(i => canSpeak(i.lv.replace(/\*+/g, ''))) ? ' · 🔊 para escucharla' : ''}.</p>
  </section>`);
  const cards = [...wrap.querySelectorAll('.lv-ej')];
  const toggle = (c, on) => {
    const open = on === undefined ? !c.classList.contains('open') : on;
    c.classList.toggle('open', open);
    c.setAttribute('aria-expanded', open);
  };
  cards.forEach(c => {
    c.addEventListener('click', () => toggle(c));
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(c); } });
  });
  const all = wrap.querySelector('.lv-all');
  all.addEventListener('click', () => {
    const open = !cards.every(c => c.classList.contains('open'));
    cards.forEach(c => toggle(c, open));
    all.textContent = open ? 'Ocultar traducciones' : 'Mostrar traducciones';
  });
  wireAudio(wrap);
  return wrap;
}

// ------------------------------------------------------------
// CONJUGACION — conjugador animado
// ------------------------------------------------------------
function renderConjugacion(block, fileKey) {
  const multi = block.tenses.length > 1;
  const wrap = el(`<section class="lv-conj lv-widget">
    <header class="lv-w-head">
      <div class="lv-w-title">🔁 <span lang="lv">${escapeHtml(block.verb)}</span>${block.meaning ? ` <span class="lv-w-sub">· ${inlineMd(block.meaning)}</span>` : ''}</div>
      ${multi ? '' : `<div class="lv-tag">${escapeHtml(block.tenses[0])}</div>`}
    </header>
    ${multi ? `<div class="lv-tabs">${block.tenses.map((t, i) => `<button type="button" class="lv-tab" data-t="${i}">${escapeHtml(t)}</button>`).join('')}</div>` : ''}
    <div class="lv-stage" aria-live="polite">
      <span class="lv-pron" lang="lv"></span>
      <span class="lv-form" lang="lv"><span class="lv-stem"></span><span class="lv-end"></span></span>
      <span class="lv-stage-audio"></span>
    </div>
    <div class="lv-rows">
      ${block.rows.map((r, i) => `<button type="button" class="lv-row" data-r="${i}"><span class="lv-row-pron" lang="lv">${escapeHtml(r.pron)}</span><span class="lv-row-form" lang="lv"></span></button>`).join('')}
    </div>
    <div class="lv-actions">
      <button type="button" class="lv-btn ghost lv-playall">▶ Escuchar todo</button>
      <button type="button" class="lv-btn ghost lv-drill">✍️ Practicar esta conjugación</button>
    </div>
    ${block.note ? `<p class="lv-note">📌 ${inlineMd(block.note)}</p>` : ''}
    <div class="lv-drill-slot"></div>
  </section>`);
  let tense = 0, row = 0, playing = false;
  const stage = wrap.querySelector('.lv-stage');
  const rows = [...wrap.querySelectorAll('.lv-row')];
  const playBtn = wrap.querySelector('.lv-playall');
  const anySound = block.rows.some(r => r.forms.some((f, t) => canSpeak(LVBlocks.conjSpeech(r, t))));
  if (!anySound) playBtn.remove();

  function paintRows() {
    rows.forEach((b, i) => {
      const f = block.rows[i].forms[tense];
      b.querySelector('.lv-row-form').innerHTML = `${escapeHtml(f.stem)}<b>${escapeHtml(f.end)}</b>`;
    });
    wrap.querySelectorAll('.lv-tab').forEach((t, i) => t.classList.toggle('active', i === tense));
  }
  function select(i, animate = true) {
    row = i;
    const r = block.rows[i], f = r.forms[tense];
    const stemEl = stage.querySelector('.lv-stem'), endEl = stage.querySelector('.lv-end');
    stage.querySelector('.lv-pron').textContent = r.pron;
    const stemChanged = stemEl.textContent !== f.stem;
    stemEl.textContent = f.stem;
    endEl.textContent = f.end || '';
    endEl.classList.toggle('empty', !f.end);
    if (animate) { replay(endEl, 'lv-pop'); if (stemChanged) replay(stemEl, 'lv-pop'); }
    stage.querySelector('.lv-stage-audio').innerHTML = audioBtn(LVBlocks.conjSpeech(r, tense));
    wireAudio(stage);
    rows.forEach((b, k) => b.classList.toggle('active', k === i));
  }
  rows.forEach((b, i) => b.addEventListener('click', () => {
    playing = false;
    select(i);
    const text = LVBlocks.conjSpeech(block.rows[i], tense);
    if (canSpeak(text)) speak(text);
  }));
  wrap.querySelectorAll('.lv-tab').forEach((t, i) => t.addEventListener('click', () => {
    tense = i; paintRows(); select(row);
    wrap.querySelector('.lv-drill-slot').innerHTML = '';
  }));
  playBtn.addEventListener('click', async () => {
    if (playing) { playing = false; stopSpeaking(); playBtn.textContent = '▶ Escuchar todo'; return; }
    playing = true;
    playBtn.textContent = '⏹ Parar';
    for (let i = 0; i < block.rows.length && playing; i++) {
      select(i);
      const ok = await speak(LVBlocks.conjSpeech(block.rows[i], tense));
      if (!ok) break;
      await sleep(250);
    }
    playing = false;
    playBtn.textContent = '▶ Escuchar todo';
  });
  wrap.querySelector('.lv-drill').addEventListener('click', () => {
    const slot = wrap.querySelector('.lv-drill-slot');
    if (slot.firstChild) { slot.innerHTML = ''; return; }
    const order = block.rows.map((_, i) => i).sort(() => Math.random() - 0.5);
    const drill = {
      type: 'practica', bank: [],
      title: `Conjuga «${block.verb}» (${block.tenses[tense]})`,
      instr: 'Escribe la forma completa del verbo. El orden es aleatorio.',
      items: order.map(i => ({ kind: 'write', prompt: `${block.rows[i].pron} ___`, groups: [[block.rows[i].forms[tense].full]], expl: '' }))
    };
    slot.appendChild(renderPractica(drill, fileKey, { ephemeral: true }));
    slot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  paintRows();
  select(0, false);
  return wrap;
}

// ------------------------------------------------------------
// DECLINACION — casos con terminación animada
// ------------------------------------------------------------
function renderDeclinacion(block, fileKey) {
  const hasPl = block.pl.length > 0;
  const wrap = el(`<section class="lv-decl lv-widget">
    <header class="lv-w-head">
      <div class="lv-w-title">🧩 <span lang="lv">${escapeHtml(block.word)}</span>${block.meaning ? ` <span class="lv-w-sub">· ${inlineMd(block.meaning)}</span>` : ''}</div>
      ${block.gender ? `<div class="lv-tag">${escapeHtml(block.gender)}</div>` : ''}
    </header>
    ${hasPl ? `<div class="lv-tabs"><button type="button" class="lv-tab active" data-n="sg">Singular</button><button type="button" class="lv-tab" data-n="pl">Plural</button></div>` : ''}
    <div class="lv-cases"></div>
    <div class="lv-stage" aria-live="polite">
      <span class="lv-form" lang="lv"><span class="lv-stem"></span><span class="lv-end"></span></span>
      <span class="lv-stage-audio"></span>
    </div>
    <div class="lv-case-info"></div>
    <div class="lv-case-ex"></div>
    <div class="lv-actions">
      <button type="button" class="lv-btn ghost lv-drill">✍️ Practicar los casos</button>
    </div>
    ${block.note ? `<p class="lv-note">📌 ${inlineMd(block.note)}</p>` : ''}
    <div class="lv-drill-slot"></div>
  </section>`);
  let num = 'sg', idx = 0;
  const stage = wrap.querySelector('.lv-stage');
  const casesEl = wrap.querySelector('.lv-cases');
  const rowsOf = () => (num === 'sg' ? block.sg : block.pl);

  function paintCases() {
    casesEl.innerHTML = rowsOf().map((r, i) => {
      const c = LVBlocks.CASES[r.c];
      return `<button type="button" class="lv-case" data-i="${i}"><span class="lv-case-name">${c.name}</span><span class="lv-case-q" lang="lv">${c.q}</span></button>`;
    }).join('');
    casesEl.querySelectorAll('.lv-case').forEach((b, i) => b.addEventListener('click', () => {
      select(i);
      const r = rowsOf()[i];
      if (canSpeak(r.full)) speak(r.full);
    }));
  }
  function select(i, animate = true) {
    idx = Math.min(i, rowsOf().length - 1);
    const r = rowsOf()[idx], c = LVBlocks.CASES[r.c];
    const stemEl = stage.querySelector('.lv-stem'), endEl = stage.querySelector('.lv-end');
    const stemChanged = stemEl.textContent !== r.stem;
    stemEl.textContent = r.stem;
    endEl.textContent = r.end || '';
    endEl.classList.toggle('empty', !r.end);
    if (animate) { replay(endEl, 'lv-pop'); if (stemChanged) replay(stemEl, 'lv-pop'); }
    stage.querySelector('.lv-stage-audio').innerHTML = audioBtn(r.full);
    wrap.querySelector('.lv-case-info').innerHTML = `<strong>${c.name}</strong> <span lang="lv">(${c.lv})</span> — responde a <em lang="lv">${c.q}</em> <span class="lv-dim">${c.es}</span>`;
    wrap.querySelector('.lv-case-ex').innerHTML = r.ex
      ? `<div class="lv-ex-lv" lang="lv"><span>${inlineMd(r.ex.lv)}</span> ${audioBtn(r.ex.lv.replace(/\*+/g, ''))}</div>${r.ex.es ? `<div class="lv-ex-es">${inlineMd(r.ex.es)}</div>` : ''}`
      : '';
    if (animate) replay(wrap.querySelector('.lv-case-ex'), 'lv-fadein');
    casesEl.querySelectorAll('.lv-case').forEach((b, k) => b.classList.toggle('active', k === idx));
    wireAudio(wrap);
  }
  wrap.querySelectorAll('.lv-tab').forEach(t => t.addEventListener('click', () => {
    num = t.dataset.n;
    wrap.querySelectorAll('.lv-tab').forEach(x => x.classList.toggle('active', x === t));
    paintCases(); select(idx);
    wrap.querySelector('.lv-drill-slot').innerHTML = '';
  }));
  wrap.querySelector('.lv-drill').addEventListener('click', () => {
    const slot = wrap.querySelector('.lv-drill-slot');
    if (slot.firstChild) { slot.innerHTML = ''; return; }
    const rows = rowsOf().slice().sort(() => Math.random() - 0.5);
    const drill = {
      type: 'practica', bank: [],
      title: `Declina «${block.word}» (${num === 'sg' ? 'singular' : 'plural'})`,
      instr: 'Escribe la palabra en el caso indicado.',
      items: rows.map(r => {
        const c = LVBlocks.CASES[r.c];
        return { kind: 'write', prompt: `${c.name} (${c.q}) ___`, groups: [[r.full]], expl: r.ex ? r.ex.lv.replace(/\*+/g, '') : '' };
      })
    };
    slot.appendChild(renderPractica(drill, fileKey, { ephemeral: true }));
    slot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  paintCases();
  select(0, false);
  return wrap;
}

// ------------------------------------------------------------
// DIALOGO — burbujas con audio (modo lectura o escucha)
// ------------------------------------------------------------
function renderDialogo(block) {
  const anySound = block.lines.some(l => canSpeak(l.lv));
  const listen = block.mode === 'escucha' && anySound;
  const hasEs = block.lines.some(l => l.es);
  const wrap = el(`<section class="lv-dialogo lv-widget ${listen ? 'hidden-text' : ''}">
    <header class="lv-w-head">
      <div class="lv-w-title">${block.mode === 'escucha' ? '🎧' : '🗣️'} ${inlineMd(block.title || 'Diálogo')}</div>
      ${block.mode === 'escucha' ? '<div class="lv-tag">escucha</div>' : ''}
    </header>
    ${block.note ? `<p class="lv-instr">${inlineMd(block.note)}</p>` : ''}
    ${block.mode === 'escucha' && !anySound ? '<p class="lv-instr">🔇 Audio no disponible en este dispositivo: lee el texto en voz alta.</p>' : ''}
    <div class="lv-actions">
      ${anySound ? '<button type="button" class="lv-btn lv-playall">▶ Escuchar</button>' : ''}
      ${listen ? '<button type="button" class="lv-btn ghost lv-script">👁 Mostrar transcripción</button>' : ''}
      ${hasEs ? '<button type="button" class="lv-btn ghost lv-trans">Traducción</button>' : ''}
    </div>
    <div class="lv-bubbles">
      ${block.lines.map((l, i) => {
        const side = block.speakers.indexOf(l.who) % 2 ? 'right' : 'left';
        return `<div class="lv-bubble ${side}" data-i="${i}" style="--i:${i}">
          <div class="lv-who">${escapeHtml(l.who)}</div>
          <div class="lv-line" lang="lv">${inlineMd(l.lv)}</div>
          <div class="lv-ghost">🎧 • • •</div>
          ${l.es ? `<div class="lv-line-es">${inlineMd(l.es)}</div>` : ''}
          ${audioBtn(l.lv.replace(/\*+/g, ''))}
        </div>`;
      }).join('')}
    </div>
  </section>`);
  const bubbles = [...wrap.querySelectorAll('.lv-bubble')];
  const playBtn = wrap.querySelector('.lv-playall');
  let playing = false, plays = 0;
  if (playBtn) playBtn.addEventListener('click', async () => {
    if (playing) { playing = false; stopSpeaking(); return; }
    playing = true;
    playBtn.textContent = '⏹ Parar';
    for (let i = 0; i < block.lines.length && playing; i++) {
      bubbles.forEach((b, k) => b.classList.toggle('speaking', k === i));
      bubbles[i].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const ok = await speak(block.lines[i].lv.replace(/\*+/g, ''));
      if (!ok) break;
      await sleep(380);
    }
    playing = false;
    plays++;
    bubbles.forEach(b => b.classList.remove('speaking'));
    playBtn.textContent = plays ? '▶ Escuchar otra vez' : '▶ Escuchar';
  });
  const scriptBtn = wrap.querySelector('.lv-script');
  if (scriptBtn) scriptBtn.addEventListener('click', () => {
    const hidden = wrap.classList.toggle('hidden-text');
    scriptBtn.textContent = hidden ? '👁 Mostrar transcripción' : '🙈 Ocultar transcripción';
  });
  const transBtn = wrap.querySelector('.lv-trans');
  if (transBtn) transBtn.addEventListener('click', () => {
    const on = wrap.classList.toggle('show-es');
    transBtn.classList.toggle('on', on);
  });
  wireAudio(wrap);
  return wrap;
}

// ------------------------------------------------------------
// ESCRITURA — redacción con contador de palabras y lista de puntos
// ------------------------------------------------------------
function renderEscritura(block) {
  const key = 'w' + LVBlocks.sha1Hex(block.title + '\u0001' + block.task).slice(0, 10);
  const wrap = el(`<section class="lv-escritura lv-widget">
    <header class="lv-w-head">
      <div class="lv-w-title">📝 ${inlineMd(block.title || 'Redacción')}</div>
      ${block.min ? `<div class="lv-tag">mín. ${block.min} palabras</div>` : ''}
    </header>
    <div class="lv-task">${marked.parse(block.task)}</div>
    ${block.card ? `<div class="lv-card" lang="lv">${escapeHtml(block.card)}</div>` : ''}
    ${block.points.length ? `<div class="lv-points"><div class="lv-points-title">Marca cada punto cuando lo hayas escrito:</div>
      ${block.points.map((p, i) => `<label class="lv-point"><input type="checkbox" data-p="${i}" /> <span>${inlineMd(p)}</span></label>`).join('')}</div>` : ''}
    <textarea class="lv-in lv-area lv-essay" rows="6" placeholder="Raksti šeit…" ${INPUT_ATTRS}></textarea>
    <div class="lv-count"><span class="lv-count-n">0</span>${block.min ? ` / ${block.min}` : ''} palabras <span class="lv-count-msg"></span></div>
    <div class="lv-actions">
      ${block.model ? '<button type="button" class="lv-btn lv-model">👁 Ver texto modelo</button>' : ''}
      <button type="button" class="lv-btn ghost lv-copy">📋 Copiar para que Claude lo corrija</button>
    </div>
    <div class="lv-feedback"></div>
  </section>`);
  const ta = wrap.querySelector('textarea');
  ta.before(makeKeypad(wrap));
  const n = wrap.querySelector('.lv-count-n'), msg = wrap.querySelector('.lv-count-msg');
  const count = wrap.querySelector('.lv-count');
  const d = draftsState();
  ta.value = d[key] || '';
  const boxes = [...wrap.querySelectorAll('.lv-point input')];
  const savedPts = d[key + ':p'] || '';
  boxes.forEach((b, i) => { b.checked = savedPts.includes(String.fromCharCode(97 + i)); });
  function refresh() {
    const words = LVBlocks.countWords(ta.value);
    n.textContent = words;
    const ok = block.min && words >= block.min;
    count.classList.toggle('ok', !!ok);
    msg.textContent = !block.min ? '' : ok ? '✓ longitud suficiente' : `· te faltan ${block.min - words}`;
    ta.style.height = 'auto';
    ta.style.height = Math.min(420, ta.scrollHeight + 2) + 'px';
  }
  ta.addEventListener('input', () => { refresh(); saveDraft(key, ta.value); });
  boxes.forEach(b => b.addEventListener('change', () => {
    saveDraft(key + ':p', boxes.map((x, i) => (x.checked ? String.fromCharCode(97 + i) : '')).join(''));
  }));
  const fb = wrap.querySelector('.lv-feedback');
  const modelBtn = wrap.querySelector('.lv-model');
  if (modelBtn) modelBtn.addEventListener('click', () => {
    fb.innerHTML = `<div class="lv-answer"><div class="lv-model-label">Texto modelo (${LVBlocks.countWords(block.model)} palabras)</div><div class="lv-model-text" lang="lv">${escapeHtml(block.model)}</div></div>`;
  });
  wrap.querySelector('.lv-copy').addEventListener('click', async e => {
    const text = [
      'Corrígeme esta tarea de escritura del examen A2 de letón con los criterios oficiales (contenido según los puntos del plan, texto conectado, vocabulario, gramática) y dame una nota estimada.',
      '', 'TAREA:', block.task, block.card ? '\nDATOS:\n' + block.card : '',
      block.points.length ? '\nPUNTOS DEL PLAN:\n' + block.points.map((p, i) => `${i + 1}) ${p}`).join('\n') : '',
      '', 'MI TEXTO:', ta.value || '(vacío)'
    ].join('\n');
    try { await navigator.clipboard.writeText(text); e.target.textContent = '✓ Copiado — pégalo en el chat'; }
    catch (err) { e.target.textContent = 'No se pudo copiar'; }
    setTimeout(() => { e.target.textContent = '📋 Copiar para que Claude lo corrija'; }, 2500);
  });
  setTimeout(refresh, 0);
  return wrap;
}

// ------------------------------------------------------------
// ESCENA — imagen para describir (definidas en js/oral-data.js)
// ------------------------------------------------------------
function renderScene(id, caption) {
  const sc = (typeof LV_SCENES !== 'undefined') && LV_SCENES[id];
  if (!sc) return el(`<div class="lv-block-error">⚠️ Escena desconocida: ${escapeHtml(id)}</div>`);
  return el(`<figure class="lv-scene-fig">
    <div class="lv-scene lv-bg-${sc.bg}" role="img" aria-label="${escapeHtml(sc.alt)}">
      ${sc.items.map(it => `<span class="lv-sprite${it.flip ? ' flip' : ''}" style="left:${it.x}%;top:${it.y}%;font-size:${it.s}cqw">${it.e}</span>`).join('')}
    </div>
    ${caption ? `<figcaption>${inlineMd(caption)}</figcaption>` : ''}
  </figure>`);
}
function renderEscena(block) { return renderScene(block.id, block.caption); }

// ------------------------------------------------------------
// Montaje: sustituye los bloques del markdown ya renderizado
// ------------------------------------------------------------
const LV_RENDERERS = {
  practica: renderPractica, ejemplo: renderEjemplo, conjugacion: renderConjugacion,
  declinacion: renderDeclinacion, dialogo: renderDialogo, escritura: renderEscritura, escena: renderEscena
};

let _revealObserver = null;
function setupReveal(root) {
  const nodes = root.querySelectorAll(':scope > *, .lv-widget');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  if (_revealObserver) _revealObserver.disconnect();
  _revealObserver = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); _revealObserver.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.02 });
  const vh = window.innerHeight;
  nodes.forEach(n => {
    if (n.getBoundingClientRect().top < vh * 0.92) return; // lo ya visible no se anima
    n.classList.add('lv-reveal');
    _revealObserver.observe(n);
  });
}

function lessonProgress(root, fileKey) {
  const blocks = root._lvBlocks || [];
  const st = (state.ex && state.ex[fileKey]) || {};
  let total = 0, ok = 0, done = 0;
  blocks.forEach(b => b.items.forEach(it => {
    total++;
    const v = st[LVBlocks.itemId(it)];
    if (v) done++;
    if (v === 'ok') ok++;
  }));
  return { total, ok, done };
}

function paintLessonProgress(root, fileKey) {
  const bar = root.querySelector('.lv-lesson-progress');
  if (!bar) return;
  const p = lessonProgress(root, fileKey);
  if (!p.total) { bar.remove(); return; }
  const pct = Math.round((p.done / p.total) * 100);
  bar.innerHTML = `<div class="lv-lp-text"><span>🎯 Ejercicios de esta página</span><span><strong>${p.ok}</strong> aciertos · ${p.done}/${p.total} hechos</span></div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`;
}

// ------------------------------------------------------------
// Tablas de vocabulario «Letón | Español»: tocar para oír + autoexamen
// ------------------------------------------------------------
function enhanceVocabTable(table, box) {
  const head = table.querySelector('thead th');
  if (!head || !LVBlocks.RX_LV_HEADER.test(head.textContent.trim())) return;
  const rows = [...table.querySelectorAll('tbody tr')];
  let spoken = 0;
  rows.forEach(tr => {
    const cell = tr.cells[0];
    if (!cell) return;
    cell.setAttribute('lang', 'lv');
    const say = LVBlocks.cellSpeech(cell.textContent);
    if (!say || !canSpeak(say)) return;
    spoken++;
    cell.classList.add('lv-say-cell');
    cell.tabIndex = 0;
    cell.setAttribute('role', 'button');
    cell.setAttribute('aria-label', 'Escuchar: ' + say);
    const play = () => {
      cell.classList.add('playing');
      speak(say).then(() => cell.classList.remove('playing'));
    };
    cell.addEventListener('click', play);
    cell.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
  });
  if (rows.length < 3 || !rows[0].cells[1]) return;
  box.classList.add('lv-vocab-table');
  const bar = el(`<div class="lv-table-bar">
    <span>${spoken ? '🔊 Toca una palabra para oírla' : ''}</span>
    <button type="button" class="lv-link">🙈 Ocultar español</button>
  </div>`);
  box.parentElement.insertBefore(bar, box);
  const btn = bar.querySelector('button');
  btn.addEventListener('click', () => {
    const on = box.classList.toggle('hide-es');
    btn.textContent = on ? '👁 Mostrar español' : '🙈 Ocultar español';
    rows.forEach(tr => tr.classList.remove('peek'));
  });
  rows.forEach(tr => {
    const es = tr.cells[1];
    if (es) es.addEventListener('click', () => { if (box.classList.contains('hide-es')) tr.classList.toggle('peek'); });
  });
}

function enhanceContent(root, fileKey) {
  if (!root) return;
  root._lvBlocks = [];
  root.querySelectorAll('pre > code').forEach(code => {
    const m = /language-([a-z]+)/.exec(code.className || '');
    if (!m || !LVBlocks.BLOCK_TYPES.includes(m[1])) return;
    let node;
    try {
      const block = LVBlocks.parseBlock(m[1], code.textContent);
      if (block.type === 'practica') root._lvBlocks.push(block);
      node = LV_RENDERERS[m[1]](block, fileKey);
    } catch (e) {
      node = el(`<div class="lv-block-error">⚠️ Bloque «${m[1]}» con error${e.line ? ` (línea ${e.line})` : ''}: ${escapeHtml(e.message)}</div>`);
    }
    code.parentElement.replaceWith(node);
  });
  if (root._lvBlocks.length) {
    root.prepend(el('<div class="lv-lesson-progress"></div>'));
    paintLessonProgress(root, fileKey);
    const handler = e => {
      if (!document.contains(root)) { document.removeEventListener('lv-progress', handler); return; }
      if (e.detail.fileKey === fileKey) paintLessonProgress(root, fileKey);
    };
    document.addEventListener('lv-progress', handler);
  }
  // Tablas anchas: desplazamiento horizontal en móvil
  root.querySelectorAll(':scope > table').forEach(t => {
    const box = document.createElement('div');
    box.className = 'lv-table-wrap';
    t.replaceWith(box);
    box.appendChild(t);
    enhanceVocabTable(t, box);
  });
  setupReveal(root);
}
