// Latvisky — práctica oral (runātprasme) con el formato oficial 2026.
// Rutas: #/oral · #/oral/intervija[/tema] · #/oral/atteli[/escena] ·
//        #/oral/jautajumi · #/oral/eksamens
// Depende de app.js, interactive.js y oral-data.js.

const LV_SR = (typeof window !== 'undefined') ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
let _activeRecorders = [];

function oralState() {
  if (!state.oral) state.oral = {};
  ['rated', 'mine', 'ads', 'scenes'].forEach(k => { if (!state.oral[k]) state.oral[k] = {}; });
  if (!state.oral.sims) state.oral.sims = [];
  return state.oral;
}
const oralKey = t => LVBlocks.sha1Hex(t).slice(0, 10);
const allOralQuestions = () => LV_ORAL_TOPICS.flatMap(t => t.qs.map(q => Object.assign({ topic: t }, q)));

// Se llama al cambiar de pantalla: corta audio y micrófono
function oralCleanup() {
  _activeRecorders.forEach(r => { try { r.stop(); } catch (e) {} });
  _activeRecorders = [];
}

// ------------------------------------------------------------
// Grabadora + dictado
// ------------------------------------------------------------
function makeRecorder(label = 'Grabar mi respuesta') {
  const canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  const box = el(`<div class="lv-rec">
    <div class="lv-actions">
      ${canRec ? `<button type="button" class="lv-btn lv-rec-btn">🎙 ${label}</button>` : ''}
      ${LV_SR ? '<button type="button" class="lv-btn ghost lv-dict-btn">📝 Dictar y ver el texto</button>' : ''}
      <span class="lv-rec-time"></span>
    </div>
    <audio class="lv-rec-audio" controls hidden></audio>
    <div class="lv-rec-text" hidden></div>
    <div class="lv-rec-msg">${!canRec && !LV_SR ? 'Este navegador no permite grabar: responde en voz alta y compárate con el modelo.' : ''}</div>
  </div>`);
  const api = { el: box, url: null, transcript: '', onrecorded: null, stop() {} };
  const btn = box.querySelector('.lv-rec-btn'), dbtn = box.querySelector('.lv-dict-btn');
  const time = box.querySelector('.lv-rec-time'), audio = box.querySelector('audio');
  const text = box.querySelector('.lv-rec-text'), msg = box.querySelector('.lv-rec-msg');
  let media = null, stream = null, chunks = [], timer = null, t0 = 0, sr = null;

  function stopRec() {
    clearInterval(timer);
    time.textContent = '';
    if (media && media.state !== 'inactive') media.stop();
    if (btn) { btn.textContent = '🎙 Grabar otra vez'; btn.classList.remove('recording'); }
  }
  async function startRec() {
    stopSpeaking();
    if (sr) sr.stop();
    msg.textContent = '';
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { msg.textContent = '🎙 Sin permiso de micrófono. Actívalo en el navegador para poder grabarte.'; return; }
    chunks = [];
    media = new MediaRecorder(stream);
    media.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    media.onstop = () => {
      const blob = new Blob(chunks, { type: (media && media.mimeType) || 'audio/webm' });
      if (api.url) URL.revokeObjectURL(api.url);
      api.url = URL.createObjectURL(blob);
      audio.src = api.url;
      audio.hidden = false;
      if (stream) stream.getTracks().forEach(t => t.stop());
      media = null;
      if (api.onrecorded) api.onrecorded(api.url);
    };
    media.start();
    t0 = Date.now();
    btn.textContent = '⏹ Parar';
    btn.classList.add('recording');
    timer = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      time.textContent = `● ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }, 250);
  }
  if (btn) btn.addEventListener('click', () => (media ? stopRec() : startRec()));

  function startDict() {
    stopSpeaking();
    if (media) stopRec();
    msg.textContent = '';
    sr = new LV_SR();
    sr.lang = 'lv-LV';
    sr.continuous = true;
    sr.interimResults = true;
    let finalText = '';
    sr.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript + ' '; else interim += r[0].transcript;
      }
      api.transcript = (finalText + interim).trim();
      text.hidden = false;
      text.innerHTML = `<span class="lv-rec-label">El navegador entendió:</span> <span lang="lv">${escapeHtml(finalText)}<i>${escapeHtml(interim)}</i></span>`;
    };
    sr.onerror = e => {
      msg.textContent = ({
        'not-allowed': '🎙 Sin permiso de micrófono.',
        'service-not-allowed': '🎙 El dictado está desactivado en este navegador.',
        'language-not-supported': 'Este navegador no reconoce el letón. Prueba con Chrome.',
        'network': 'El dictado necesita conexión a internet.',
        'no-speech': 'No se oyó nada. Inténtalo otra vez.'
      })[e.error] || 'No se pudo usar el dictado en este navegador.';
    };
    sr.onend = () => { dbtn.textContent = '📝 Dictar otra vez'; dbtn.classList.remove('recording'); sr = null; };
    try { sr.start(); dbtn.textContent = '⏹ Parar dictado'; dbtn.classList.add('recording'); }
    catch (e) { msg.textContent = 'No se pudo iniciar el dictado.'; sr = null; }
  }
  if (dbtn) dbtn.addEventListener('click', () => (sr ? sr.stop() : startDict()));

  api.stop = () => { stopRec(); if (sr) { try { sr.stop(); } catch (e) {} } };
  // Para y espera a que la grabación esté lista (o 1,5 s como máximo)
  api.stopAndWait = () => new Promise(resolve => {
    if (!media || media.state === 'inactive') { api.stop(); return resolve(); }
    const prev = api.onrecorded;
    const timer = setTimeout(resolve, 1500);
    api.onrecorded = url => { clearTimeout(timer); if (prev) prev(url); resolve(); };
    api.stop();
  });
  _activeRecorders.push(api);
  return api;
}

function oralBack(href, label) {
  return `<a href="${href}" class="text-sm text-slate-400">← ${label}</a>`;
}

// ------------------------------------------------------------
// Portada de la práctica oral
// ------------------------------------------------------------
function renderOralHub() {
  const st = oralState();
  const total = allOralQuestions().length;
  const practiced = allOralQuestions().filter(q => st.rated[oralKey(q.q)]).length;
  const scenesDone = Object.keys(st.scenes).length;
  const adsDone = Object.keys(st.ads).length;
  const lastSim = st.sims[st.sims.length - 1];
  app.innerHTML = `
    <div class="fade-in space-y-5">
      <div>
        <h1 class="text-2xl font-bold">Práctica oral</h1>
        <p class="text-sm text-slate-400 mt-1"><span lang="lv">Runātprasme</span> · formato oficial del examen A2 (2026)</p>
      </div>

      <div class="bg-white/5 rounded-2xl p-4 border border-white/10 text-sm space-y-2">
        <div class="font-semibold">Cómo es la parte oral</div>
        <ul class="text-slate-300 space-y-1 list-disc pl-5">
          <li>Dura <strong>10–15 minutos</strong>, tú solo con el examinador (presencial o por videoconferencia).</li>
          <li><strong>3 tareas</strong>: entrevista (9–10 preguntas), describir dos imágenes y formular 3 preguntas.</li>
          <li>Vale <strong>15 puntos</strong>; se aprueba con <strong>9</strong>. Hay que responder con <strong>frases completas</strong>.</li>
        </ul>
      </div>

      <div class="space-y-2">
        <a href="#/oral/intervija" class="card-action block">
          <div class="flex items-center gap-3"><div class="text-3xl">🗣️</div>
            <div class="flex-1"><div class="font-semibold">1. Entrevista <span class="text-slate-400 font-normal" lang="lv">· intervija</span></div>
            <div class="text-xs text-slate-400 mt-0.5">Escucha la pregunta, grábate y compárate con el modelo</div>
            <div class="text-xs text-emerald-400 mt-1">${practiced}/${total} preguntas practicadas</div></div><div class="text-slate-500">›</div></div>
        </a>
        <a href="#/oral/atteli" class="card-action block">
          <div class="flex items-center gap-3"><div class="text-3xl">🖼️</div>
            <div class="flex-1"><div class="font-semibold">2. Describir imágenes <span class="text-slate-400 font-normal" lang="lv">· attēli</span></div>
            <div class="text-xs text-slate-400 mt-0.5">Personas, acciones, lugar, tiempo y tu opinión</div>
            <div class="text-xs text-emerald-400 mt-1">${scenesDone}/${Object.keys(LV_SCENES).length} imágenes descritas</div></div><div class="text-slate-500">›</div></div>
        </a>
        <a href="#/oral/jautajumi" class="card-action block">
          <div class="flex items-center gap-3"><div class="text-3xl">❓</div>
            <div class="flex-1"><div class="font-semibold">3. Formular preguntas <span class="text-slate-400 font-normal" lang="lv">· uzdodiet jautājumus</span></div>
            <div class="text-xs text-slate-400 mt-0.5">Anuncios a los que les falta un dato: averígualo</div>
            <div class="text-xs text-emerald-400 mt-1">${adsDone}/${LV_ORAL_ADS.length} anuncios resueltos</div></div><div class="text-slate-500">›</div></div>
        </a>
        <a href="#/oral/eksamens" class="block bg-gradient-to-br from-lvred to-lvred-dark rounded-2xl p-4 shadow-xl shadow-lvred/20">
          <div class="flex items-center gap-3"><div class="text-3xl">🎯</div>
            <div class="flex-1"><div class="font-bold">Simulacro oral completo</div>
            <div class="text-xs text-white/80 mt-0.5">Las 3 tareas seguidas, cronometradas, con autoevaluación sobre 15</div>
            ${lastSim ? `<div class="text-xs text-white/90 mt-1">Último: ${lastSim.score}/15 · ${new Date(lastSim.date).toLocaleDateString('es')}</div>` : ''}</div><div class="text-white/70">›</div></div>
        </a>
      </div>

      <div class="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-2">
        <div class="font-semibold">🤖 Examinador por voz con IA</div>
        <p class="text-sm text-slate-300">Para practicar una conversación de verdad, copia este guion y pégalo en la app de Claude en el móvil usando el <strong>modo voz</strong>. Hará de examinador en letón y al final te pondrá nota.</p>
        <button id="copy-ai-prompt" class="lv-btn">📋 Copiar guion del examinador</button>
        <details class="text-xs text-slate-400"><summary class="cursor-pointer">Ver el guion</summary><pre class="whitespace-pre-wrap mt-2 text-slate-300">${escapeHtml(LV_AI_EXAMINER_PROMPT)}</pre></details>
      </div>
    </div>`;
  document.getElementById('copy-ai-prompt').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(LV_AI_EXAMINER_PROMPT); e.target.textContent = '✓ Copiado'; }
    catch (err) { e.target.textContent = 'No se pudo copiar: ábrelo abajo y cópialo a mano'; }
    setTimeout(() => { e.target.textContent = '📋 Copiar guion del examinador'; }, 2500);
  });
}

// ------------------------------------------------------------
// 1. Entrevista
// ------------------------------------------------------------
function renderOralInterview(topicId) {
  const st = oralState();
  if (!topicId) {
    app.innerHTML = `
      <div class="fade-in space-y-4">
        ${oralBack('#/oral', 'Práctica oral')}
        <div>
          <h1 class="text-2xl font-bold">1. Entrevista</h1>
          <p class="text-sm text-slate-400 mt-1">El examinador hace 9–10 preguntas. Responde siempre con una <strong class="text-slate-200">frase completa</strong>. Las preguntas con ★ son las de muestra del programa oficial.</p>
        </div>
        <a href="#/oral/intervija/azar" class="block bg-lvred rounded-xl py-3 text-center font-semibold">🎲 10 preguntas al azar (como en el examen)</a>
        <div class="space-y-2">
          ${LV_ORAL_TOPICS.map(t => {
            const done = t.qs.filter(q => st.rated[oralKey(q.q)]).length;
            return `<a href="#/oral/intervija/${t.id}" class="card-action block">
              <div class="flex items-center gap-3"><div class="text-2xl">${t.emoji}</div>
              <div class="flex-1"><div class="font-semibold" lang="lv">${escapeHtml(t.lv)}</div><div class="text-xs text-slate-400">${escapeHtml(t.es)} · ${t.qs.length} preguntas</div></div>
              <div class="text-xs ${done === t.qs.length ? 'text-emerald-400' : 'text-slate-400'}">${done}/${t.qs.length}</div></div>
            </a>`;
          }).join('')}
        </div>
      </div>`;
    return;
  }
  let list, title;
  if (topicId === 'azar') {
    list = shuffle(allOralQuestions()).slice(0, 10);
    title = '10 preguntas al azar';
  } else {
    const t = LV_ORAL_TOPICS.find(x => x.id === topicId);
    if (!t) return renderError(new Error('Tema no encontrado'));
    list = t.qs.map(q => Object.assign({ topic: t }, q));
    title = t.lv;
  }
  runInterview(list, title);
}

function runInterview(list, title) {
  const st = oralState();
  let idx = 0;
  function show() {
    oralCleanup();
    stopSpeaking();
    const q = list[idx], key = oralKey(q.q);
    const heard = canSpeak(q.q);
    app.innerHTML = `
      <div class="fade-in space-y-4">
        <div class="flex items-center justify-between">${oralBack('#/oral/intervija', 'Temas')}<div class="text-xs text-slate-400">${idx + 1} / ${list.length}</div></div>
        <div class="progress-track"><div class="progress-fill" style="width:${((idx + 1) / list.length) * 100}%"></div></div>
        <section class="lv-widget lv-oral-card">
          <div class="lv-w-head"><div class="lv-w-title">${q.topic.emoji} <span lang="lv">${escapeHtml(q.topic.lv)}</span>${q.official ? ' <span title="Pregunta de muestra oficial">★</span>' : ''}</div></div>
          <div class="lv-oral-q ${heard ? 'veiled' : ''}">
            <div class="lv-oral-qtext" lang="lv">${escapeHtml(q.q)}</div>
            <div class="lv-oral-qes">${escapeHtml(q.es)}</div>
            <div class="lv-oral-veil">🎧 Escucha la pregunta y responde en voz alta</div>
          </div>
          <div class="lv-actions">
            ${heard ? '<button type="button" class="lv-btn lv-q-play">▶ Escuchar la pregunta</button><button type="button" class="lv-btn ghost lv-q-show">👁 Ver la pregunta</button>' : ''}
          </div>
          <div class="lv-rec-slot"></div>
          <details class="lv-oral-mine"><summary>✏️ Mi respuesta preparada</summary>
            <textarea class="lv-in lv-area" rows="2" placeholder="Escribe aquí tu propia respuesta para memorizarla…" ${INPUT_ATTRS}></textarea>
          </details>
          <div class="lv-actions"><button type="button" class="lv-btn ghost lv-q-model">👁 Ver respuesta modelo</button></div>
          <div class="lv-feedback"></div>
          <div class="lv-rate">
            <span>¿Cómo te salió?</span>
            ${[[1, '😕 Me costó'], [2, '🙂 Bien'], [3, '😎 Fluido']].map(([v, l]) => `<button type="button" class="lv-btn ghost ${st.rated[key] === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}
          </div>
        </section>
        <div class="grid grid-cols-2 gap-2">
          <button id="oral-prev" class="bg-white/5 rounded-xl py-3 font-medium ${idx === 0 ? 'opacity-40 pointer-events-none' : ''}">← Anterior</button>
          <button id="oral-next" class="bg-lvred rounded-xl py-3 font-semibold">${idx === list.length - 1 ? 'Terminar ✓' : 'Siguiente →'}</button>
        </div>
      </div>`;
    const card = app.querySelector('.lv-oral-card');
    const qbox = card.querySelector('.lv-oral-q');
    card.querySelector('.lv-rec-slot').appendChild(makeRecorder().el);
    const play = card.querySelector('.lv-q-play');
    if (play) {
      play.addEventListener('click', () => speak(q.q));
      card.querySelector('.lv-q-show').addEventListener('click', () => qbox.classList.remove('veiled'));
      setTimeout(() => { if (document.contains(card)) speak(q.q); }, 350);
    }
    const mine = card.querySelector('.lv-oral-mine');
    const ta = mine.querySelector('textarea');
    mine.insertBefore(makeKeypad(mine), ta);
    ta.value = st.mine[key] || '';
    if (ta.value) mine.open = true;
    ta.addEventListener('input', () => {
      if (ta.value.trim()) st.mine[key] = ta.value; else delete st.mine[key];
      clearTimeout(ta._t); ta._t = setTimeout(saveState, 500);
    });
    card.querySelector('.lv-q-model').addEventListener('click', () => {
      qbox.classList.remove('veiled');
      const fb = card.querySelector('.lv-feedback');
      fb.innerHTML = `<div class="lv-answer"><div class="lv-model-label">Respuesta modelo (adáptala a tus datos)</div>
        <div class="lv-model-text" lang="lv">${escapeHtml(q.a)} ${audioBtn(q.a)}</div>
        ${q.alt ? `<div class="lv-alts">${escapeHtml(q.alt)}</div>` : ''}</div>`;
      wireAudio(fb);
    });
    card.querySelectorAll('.lv-rate button').forEach(b => b.addEventListener('click', () => {
      st.rated[key] = parseInt(b.dataset.v, 10);
      saveState(); updateStreak();
      card.querySelectorAll('.lv-rate button').forEach(x => x.classList.toggle('on', x === b));
    }));
    document.getElementById('oral-prev').addEventListener('click', () => { idx--; show(); window.scrollTo(0, 0); });
    document.getElementById('oral-next').addEventListener('click', () => {
      if (idx === list.length - 1) { location.hash = '#/oral/intervija'; return; }
      idx++; show(); window.scrollTo(0, 0);
    });
  }
  show();
}

// ------------------------------------------------------------
// 2. Describir imágenes
// ------------------------------------------------------------
function sceneModelBlock(sc) {
  return renderEjemplo({ type: 'ejemplo', title: 'Descripción modelo', items: sc.model.map(([lv, es]) => ({ lv, es, note: '' })) });
}

function renderOralImages(sceneId) {
  const st = oralState();
  if (!sceneId) {
    app.innerHTML = `
      <div class="fade-in space-y-4">
        ${oralBack('#/oral', 'Práctica oral')}
        <div>
          <h1 class="text-2xl font-bold">2. Describir imágenes</h1>
          <p class="text-sm text-slate-400 mt-1">En el examen te dan <strong class="text-slate-200">dos imágenes</strong>: «<span lang="lv">Aprakstiet attēlus (personas, darbības, vietu, laiku u.c.)! Runājiet pilnos teikumos!</span>»</p>
        </div>
        <details class="bg-white/5 rounded-xl p-3 text-sm"><summary class="cursor-pointer font-semibold">🧱 Frases para describir cualquier imagen</summary>
          <div class="mt-2 space-y-1">${LV_SCENE_PHRASES.map(([lv, es]) => `<div><span class="text-white font-medium" lang="lv">${escapeHtml(lv)}</span> <span class="text-slate-400">— ${escapeHtml(es)}</span></div>`).join('')}</div>
        </details>
        <div class="grid grid-cols-2 gap-3">
          ${Object.entries(LV_SCENES).map(([id, sc]) => `<a href="#/oral/atteli/${id}" class="lv-scene-thumb">
            <div class="lv-scene-mini"></div>
            <div class="lv-scene-cap"><span lang="lv">${escapeHtml(sc.title)}</span>${st.scenes[id] ? ' <span class="text-emerald-400">✓</span>' : ''}<div class="text-[11px] text-slate-400">${escapeHtml(sc.es)}</div></div>
          </a>`).join('')}
        </div>
      </div>`;
    app.querySelectorAll('.lv-scene-thumb').forEach((a, i) => {
      a.querySelector('.lv-scene-mini').appendChild(renderScene(Object.keys(LV_SCENES)[i]));
    });
    return;
  }
  const sc = LV_SCENES[sceneId];
  if (!sc) return renderError(new Error('Imagen no encontrada'));
  const ids = Object.keys(LV_SCENES), pos = ids.indexOf(sceneId);
  app.innerHTML = `
    <div class="fade-in space-y-4">
      ${oralBack('#/oral/atteli', 'Imágenes')}
      <h1 class="text-xl font-bold"><span lang="lv">${escapeHtml(sc.title)}</span> <span class="text-slate-400 font-normal text-base">· ${escapeHtml(sc.es)}</span></h1>
      <div id="scene-slot"></div>
      <section class="lv-widget">
        <div class="lv-w-head"><div class="lv-w-title">🎙 Tu turno: describe la imagen (≈1 minuto)</div></div>
        <p class="lv-instr">Di <strong>quién</strong> hay, <strong>qué hacen</strong>, <strong>dónde</strong> y <strong>cuándo</strong> ocurre, y termina con tu opinión: <em lang="lv">Es domāju, ka…</em></p>
        <div class="lv-rec-slot"></div>
        <div class="lv-actions"><button type="button" class="lv-btn ghost" id="scene-done">${st.scenes[sceneId] ? '✓ Descrita' : '✔ Ya la describí'}</button></div>
      </section>
      <div id="vocab-slot"></div>
      <div id="warm-slot"></div>
      <div id="model-slot"></div>
      <div class="grid grid-cols-2 gap-2">
        <a href="#/oral/atteli/${ids[(pos + ids.length - 1) % ids.length]}" class="bg-white/5 rounded-xl py-2.5 text-center text-sm font-medium">← Anterior</a>
        <a href="#/oral/atteli/${ids[(pos + 1) % ids.length]}" class="bg-white/5 rounded-xl py-2.5 text-center text-sm font-medium">Siguiente →</a>
      </div>
    </div>`;
  document.getElementById('scene-slot').appendChild(renderScene(sceneId));
  app.querySelector('.lv-rec-slot').appendChild(makeRecorder('Grabar mi descripción').el);
  document.getElementById('vocab-slot').innerHTML = `<div class="lv-vocab">${sc.vocab.map(([lv, es]) => `<span class="lv-chip static"><b lang="lv">${escapeHtml(lv)}</b> ${escapeHtml(es)}</span>`).join('')}</div>`;
  const warm = {
    type: 'practica', bank: [], title: '¿Qué frases describen la imagen?',
    instr: 'Calentamiento, como en los ejercicios oficiales: decide si cada frase corresponde a la imagen.',
    items: sc.statements.map(([lv, ok]) => ({ kind: 'choice', prompt: lv, options: ['Jā', 'Nē'], answer: ok ? 0 : 1, expl: '' }))
  };
  document.getElementById('warm-slot').appendChild(renderPractica(warm, 'oral/' + sceneId, { ephemeral: true }));
  const modelSlot = document.getElementById('model-slot');
  const btn = el('<button type="button" class="lv-btn ghost">👁 Ver y escuchar una descripción modelo</button>');
  modelSlot.appendChild(btn);
  btn.addEventListener('click', () => { btn.replaceWith(sceneModelBlock(sc)); });
  document.getElementById('scene-done').addEventListener('click', e => {
    st.scenes[sceneId] = 1; saveState(); updateStreak();
    e.target.textContent = '✓ Descrita';
  });
}

// ------------------------------------------------------------
// 3. Formular preguntas
// ------------------------------------------------------------
function adCard(ad) {
  return `<div class="lv-ad"><div class="lv-ad-text" lang="lv">${escapeHtml(ad.ad).replace('… ? …', '<span class="lv-ad-gap">… ? …</span>')}</div>
    <div class="lv-ad-ask"><span lang="lv">${escapeHtml(ad.ask)}</span> <span class="lv-dim">(${escapeHtml(ad.es)})</span></div></div>`;
}

function renderOralQuestions() {
  const st = oralState();
  let idx = 0;
  const list = LV_ORAL_ADS;
  function show() {
    oralCleanup();
    const ad = list[idx], key = oralKey(ad.ad);
    const accepted = LVBlocks.expandVariants(ad.answers.join(' | '));
    app.innerHTML = `
      <div class="fade-in space-y-4">
        <div class="flex items-center justify-between">${oralBack('#/oral', 'Práctica oral')}<div class="text-xs text-slate-400">${idx + 1} / ${list.length}</div></div>
        <div>
          <h1 class="text-2xl font-bold">3. Formular preguntas</h1>
          <p class="text-sm text-slate-400 mt-1">Al anuncio le falta un dato. Pregunta por él con una <strong class="text-slate-200">frase completa</strong> («<span lang="lv">Jautājumus formulējiet pilnā teikumā!</span>»).</p>
        </div>
        <details class="bg-white/5 rounded-xl p-3 text-sm"><summary class="cursor-pointer font-semibold">🔑 Palabras para preguntar</summary>
          <div class="mt-2 grid grid-cols-1 gap-1">${LV_QUESTION_WORDS.map(([lv, es]) => `<div><span class="text-white font-medium" lang="lv">${escapeHtml(lv)}</span> <span class="text-slate-400">— ${escapeHtml(es)}</span></div>`).join('')}</div>
        </details>
        <section class="lv-widget lv-oral-card">
          ${adCard(ad)}
          <div class="lv-rec-slot"></div>
          <p class="lv-instr" style="margin-top:10px">…o escríbela para comprobarla:</p>
          <div class="lv-typed">
            <input class="lv-in lv-in-full" placeholder="Raksti jautājumu…" ${INPUT_ATTRS} />
          </div>
          <div class="lv-actions">
            <button type="button" class="lv-btn lv-ad-check">Comprobar</button>
            <button type="button" class="lv-btn ghost lv-ad-model">👁 Ver preguntas modelo</button>
          </div>
          <div class="lv-feedback"></div>
        </section>
        <div class="grid grid-cols-2 gap-2">
          <button id="oral-prev" class="bg-white/5 rounded-xl py-3 font-medium ${idx === 0 ? 'opacity-40 pointer-events-none' : ''}">← Anterior</button>
          <button id="oral-next" class="bg-lvred rounded-xl py-3 font-semibold">${idx === list.length - 1 ? 'Terminar ✓' : 'Siguiente →'}</button>
        </div>
      </div>`;
    const card = app.querySelector('.lv-oral-card');
    card.querySelector('.lv-rec-slot').appendChild(makeRecorder('Grabar mi pregunta').el);
    const typed = card.querySelector('.lv-typed');
    const input = typed.querySelector('input');
    typed.insertBefore(makeKeypad(typed), input);
    const fb = card.querySelector('.lv-feedback');
    const models = () => `<div class="lv-answer"><div class="lv-model-label">Preguntas posibles</div>${ad.answers.map(a => {
      const clean = LVBlocks.expandVariants(a)[0];
      return `<div class="lv-model-text" lang="lv">${escapeHtml(clean)} ${audioBtn(clean)}</div>`;
    }).join('')}</div>`;
    const done = () => { st.ads[key] = 1; saveState(); updateStreak(); };
    function check() {
      const r = LVBlocks.checkAnswer(input.value, accepted);
      input.classList.remove('good', 'warn', 'bad');
      if (r.status === 'empty') { input.focus(); return; }
      if (r.status === 'ok') {
        input.classList.add('good');
        fb.innerHTML = '<div class="lv-ok">✓ ¡Pregunta correcta!</div>' + models();
        done();
      } else if (r.status === 'diacritics') {
        input.classList.add('warn');
        fb.innerHTML = '<div class="lv-warn">🟡 ¡Casi! La pregunta está bien, pero revisa los signos diacríticos.</div>';
      } else {
        input.classList.add(r.status === 'close' ? 'warn' : 'bad');
        fb.innerHTML = `<div class="${r.status === 'close' ? 'lv-warn' : 'lv-bad'}">${r.status === 'close' ? '🟠 Muy cerca: revisa una letra.' : 'No coincide con los modelos. Puede ser válida con otras palabras: compárala.'}</div>` + models();
      }
      wireAudio(fb);
    }
    card.querySelector('.lv-ad-check').addEventListener('click', check);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    card.querySelector('.lv-ad-model').addEventListener('click', () => { fb.innerHTML = models(); wireAudio(fb); done(); });
    document.getElementById('oral-prev').addEventListener('click', () => { idx--; show(); window.scrollTo(0, 0); });
    document.getElementById('oral-next').addEventListener('click', () => {
      if (idx === list.length - 1) { location.hash = '#/oral'; return; }
      idx++; show(); window.scrollTo(0, 0);
    });
  }
  show();
}

// ------------------------------------------------------------
// Simulacro oral completo
// ------------------------------------------------------------
function renderOralExam() {
  const st = oralState();
  const qs = shuffle(allOralQuestions().filter(q => q.official)).slice(0, 6)
    .concat(shuffle(allOralQuestions().filter(q => !q.official)).slice(0, 4));
  const first = allOralQuestions()[0];
  const interview = [first].concat(shuffle(qs.filter(q => q.q !== first.q)).slice(0, 9));
  const pair = LV_SCENE_PAIRS[Math.floor(Math.random() * LV_SCENE_PAIRS.length)];
  const ads = shuffle(LV_ORAL_ADS).slice(0, 3);
  const steps = [
    ...interview.map((q, i) => ({ kind: 'q', q, label: `1. uzdevums · pregunta ${i + 1}/10` })),
    ...pair.map((id, i) => ({ kind: 'scene', id, label: `2. uzdevums · imagen ${i + 1}/2` })),
    ...ads.map((ad, i) => ({ kind: 'ad', ad, label: `3. uzdevums · anuncio ${i + 1}/3` }))
  ];
  let idx = -1, t0 = 0, clock = null;

  function intro() {
    app.innerHTML = `
      <div class="fade-in space-y-4">
        ${oralBack('#/oral', 'Práctica oral')}
        <h1 class="text-2xl font-bold">🎯 Simulacro oral</h1>
        <div class="bg-white/5 rounded-2xl p-4 border border-white/10 text-sm text-slate-300 space-y-2">
          <p>Vas a hacer las <strong>3 tareas seguidas</strong>, como en el examen: 10 preguntas, 2 imágenes y 3 anuncios. Unos 10–15 minutos.</p>
          <ul class="list-disc pl-5 space-y-1">
            <li>Cada pregunta se oye <strong>sin texto</strong>. Grábate respondiendo y pasa a la siguiente.</li>
            <li>No verás modelos hasta el final. Después escucharás tus grabaciones y te pondrás nota con los criterios oficiales.</li>
            <li>Busca un sitio tranquilo y habla en voz alta, con frases completas.</li>
          </ul>
        </div>
        <button id="sim-start" class="w-full bg-lvred py-3 rounded-xl font-semibold">Empezar el simulacro</button>
      </div>`;
    document.getElementById('sim-start').addEventListener('click', () => {
      t0 = Date.now();
      idx = 0; step();
    });
  }

  function step() {
    oralCleanup();
    stopSpeaking();
    clearInterval(clock);
    const s = steps[idx];
    let body = '';
    if (s.kind === 'q') {
      const heard = canSpeak(s.q.q);
      body = `<div class="lv-oral-q ${heard ? 'veiled' : ''}"><div class="lv-oral-qtext" lang="lv">${escapeHtml(s.q.q)}</div><div class="lv-oral-veil">🎧 Escucha y responde con una frase completa</div></div>
        <div class="lv-actions">${heard ? '<button type="button" class="lv-btn ghost lv-q-play">▶ Repetir la pregunta</button><button type="button" class="lv-btn ghost lv-q-show">👁 No la entendí: ver texto</button>' : ''}</div>`;
    } else if (s.kind === 'scene') {
      body = `<p class="lv-instr" lang="lv"><strong>Aprakstiet attēlu</strong> (personas, darbības, vietu, laiku)! Runājiet pilnos teikumos!</p><div class="sim-scene"></div>`;
    } else {
      body = `<p class="lv-instr" lang="lv"><strong>Uzdodiet jautājumu!</strong> Jautājumu formulējiet pilnā teikumā!</p>${adCard(s.ad)}`;
    }
    app.innerHTML = `
      <div class="fade-in space-y-4">
        <div class="flex items-center justify-between text-xs text-slate-400"><span>${escapeHtml(s.label)}</span><span id="sim-clock"></span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${((idx + 1) / steps.length) * 100}%"></div></div>
        <section class="lv-widget lv-oral-card">${body}<div class="lv-rec-slot"></div></section>
        <button id="sim-next" class="w-full bg-lvred py-3 rounded-xl font-semibold">${idx === steps.length - 1 ? 'Terminar y evaluarme' : 'Siguiente →'}</button>
        <button id="sim-quit" class="w-full text-xs text-slate-500 underline">Salir del simulacro</button>
      </div>`;
    const tick = () => {
      const sec = Math.floor((Date.now() - t0) / 1000);
      const c = document.getElementById('sim-clock');
      if (c) c.textContent = `⏱ ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    };
    tick(); clock = setInterval(tick, 1000);
    const rec = makeRecorder();
    rec.onrecorded = url => { s.url = url; };
    s.rec = rec;
    app.querySelector('.lv-rec-slot').appendChild(rec.el);
    if (s.kind === 'q') {
      const qbox = app.querySelector('.lv-oral-q');
      const play = app.querySelector('.lv-q-play');
      if (play) {
        play.addEventListener('click', () => speak(s.q.q));
        app.querySelector('.lv-q-show').addEventListener('click', () => qbox.classList.remove('veiled'));
        setTimeout(() => { if (document.contains(qbox)) speak(s.q.q); }, 400);
      }
    } else if (s.kind === 'scene') {
      app.querySelector('.sim-scene').appendChild(renderScene(s.id));
    }
    document.getElementById('sim-next').addEventListener('click', async e => {
      e.currentTarget.disabled = true;
      await rec.stopAndWait();   // espera a que MediaRecorder entregue la grabación
      s.transcript = rec.transcript;
      idx++;
      if (idx >= steps.length) review(); else { step(); window.scrollTo(0, 0); }
    });
    document.getElementById('sim-quit').addEventListener('click', () => { clearInterval(clock); location.hash = '#/oral'; });
  }

  function review() {
    clearInterval(clock);
    stopSpeaking();
    _activeRecorders = [];
    const mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
    const row = (s, i) => {
      let head, model;
      if (s.kind === 'q') { head = s.q.q; model = `<div class="lv-model-text" lang="lv">${escapeHtml(s.q.a)} ${audioBtn(s.q.a)}</div>`; }
      else if (s.kind === 'scene') { const sc = LV_SCENES[s.id]; head = `${sc.title} (${sc.es})`; model = `<div class="lv-model-text" lang="lv">${sc.model.map(m => escapeHtml(m[0])).join(' ')}</div>`; }
      else { head = `${s.ad.ad} — ${s.ad.ask}`; model = `<div class="lv-model-text" lang="lv">${escapeHtml(LVBlocks.expandVariants(s.ad.answers[0])[0])} ${audioBtn(LVBlocks.expandVariants(s.ad.answers[0])[0])}</div>`; }
      return `<div class="bg-white/5 rounded-xl p-3 space-y-2">
        <div class="text-[11px] uppercase tracking-wider text-slate-400">${escapeHtml(s.label)}</div>
        <div class="font-medium text-sm" lang="lv">${escapeHtml(head)}</div>
        ${s.url ? `<audio controls src="${s.url}" class="w-full"></audio>` : '<div class="text-xs text-slate-500">Sin grabación</div>'}
        ${s.transcript ? `<div class="text-xs text-slate-300">El navegador entendió: <span lang="lv">${escapeHtml(s.transcript)}</span></div>` : ''}
        <details class="text-sm"><summary class="cursor-pointer text-amber-300">Ver modelo</summary><div class="mt-1">${model}</div></details>
      </div>`;
    };
    app.innerHTML = `
      <div class="fade-in space-y-5">
        <h1 class="text-2xl font-bold">Resultado del simulacro</h1>
        <p class="text-sm text-slate-400">Duración: ${mins} min. Escucha tus respuestas, compáralas con los modelos y evalúate con sinceridad.</p>
        <section class="lv-widget">
          <div class="lv-w-head"><div class="lv-w-title">Tareas 1 y 2 — hasta 12 puntos</div></div>
          <p class="lv-instr">Criterios del programa oficial. Marca cada uno: 0 = no, 1 = a medias, 2 = sí.</p>
          ${LV_ORAL_CRITERIA.map((c, i) => `<div class="lv-crit"><span>${escapeHtml(c)}</span><span class="lv-crit-btns" data-c="${i}">${[0, 1, 2].map(v => `<button type="button" class="lv-key" data-v="${v}">${v}</button>`).join('')}</span></div>`).join('')}
          <div class="lv-w-head" style="margin-top:14px"><div class="lv-w-title">Tarea 3 — hasta 3 puntos</div></div>
          <p class="lv-instr">Un punto por cada pregunta completa y comprensible.</p>
          ${ads.map((ad, i) => `<label class="lv-point"><input type="checkbox" class="sim-ad" /> <span lang="lv">${escapeHtml(LVBlocks.expandVariants(ad.answers[0])[0])}</span></label>`).join('')}
          <div class="lv-sim-score">Nota estimada: <strong id="sim-total">0</strong>/15 <span id="sim-verdict"></span></div>
          <div class="lv-actions"><button type="button" class="lv-btn" id="sim-save">Guardar resultado</button><button type="button" class="lv-btn ghost" id="sim-copy">📋 Copiar para que Claude me evalúe</button></div>
        </section>
        <div class="space-y-2">${steps.map(row).join('')}</div>
        <a href="#/oral" class="block bg-white/5 rounded-xl py-3 text-center font-medium">Volver a la práctica oral</a>
      </div>`;
    wireAudio(app);
    const crit = LV_ORAL_CRITERIA.map(() => 0);
    const total = () => crit.reduce((a, b) => a + b, 0) + app.querySelectorAll('.sim-ad:checked').length;
    const paint = () => {
      const t = total();
      document.getElementById('sim-total').textContent = t;
      const v = document.getElementById('sim-verdict');
      v.textContent = t >= 9 ? '· aprobado (mínimo 9)' : '· aún por debajo de 9';
      v.className = t >= 9 ? 'text-emerald-400' : 'text-amber-400';
    };
    app.querySelectorAll('.lv-crit-btns').forEach(g => g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      crit[+g.dataset.c] = +b.dataset.v;
      g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      paint();
    })));
    app.querySelectorAll('.sim-ad').forEach(c => c.addEventListener('change', paint));
    paint();
    document.getElementById('sim-save').addEventListener('click', e => {
      st.sims.push({ date: new Date().toISOString(), score: total(), mins });
      saveState(); updateStreak();
      e.target.textContent = '✓ Guardado';
      e.target.disabled = true;
    });
    document.getElementById('sim-copy').addEventListener('click', async e => {
      const lines = steps.map(s => {
        const q = s.kind === 'q' ? s.q.q : s.kind === 'scene' ? `Aprakstiet attēlu: ${LV_SCENES[s.id].alt}` : `${s.ad.ad} ${s.ad.ask}`;
        return `- ${q}\n  Mi respuesta (dictado): ${s.transcript || '(sin transcripción)'}`;
      });
      const text = 'Evalúa mi simulacro de la parte oral del examen A2 de letón (formato 2026: tareas 1–2 sobre 12 puntos, tarea 3 sobre 3; se aprueba con 9). Corrige mis errores y dame una nota estimada.\n\n' + lines.join('\n');
      try { await navigator.clipboard.writeText(text); e.target.textContent = '✓ Copiado — pégalo en el chat'; }
      catch (err) { e.target.textContent = 'No se pudo copiar'; }
    });
  }

  intro();
}
