# Latvisky — Curso completo de 40 días para examen A2 de letón

Sistema completo y personalizado para alcanzar el nivel A2 oficial (Valsts valodas prasmes pārbaude) en 40 días, con el objetivo de obtener la **residencia permanente en Letonia**.

## 📚 Contenido del curso

- **40 lecciones diarias** (1 archivo `.md` por día, 45-60 min)
- **28 archivos de referencia gramatical** organizados por tema
- **5 mazos de flashcards** (~530 palabras con ejemplos, formato Anki)
- **Ejercicios interactivos en cada lección**: se corrigen al instante, detectan los signos diacríticos (ā, č, ē…) y muestran la respuesta en el mismo sitio
- **Ejemplos animados**: conjugador, casos, diálogos con audio, frases con traducción oculta
- **5 quizzes interactivos** con corrección automática
- **Práctica oral** con el formato oficial 2026: entrevista con audio y grabadora, imágenes para describir, preguntas sobre anuncios y simulacro con nota
- **2 simulacros completos** del examen real (días 34 y 37), con escucha de verdad
- **Cultura e historia de Letonia** como lectura y escucha de nivel A2

Funciona en dos modos:

1. **Web App / PWA** — Interfaz gráfica accesible desde móvil/computadora, instalable en home screen.
2. **Chat con Claude** — Lecciones personalizadas, conversación en letón, corrección de errores.

---

## 🚀 Cómo publicar la web app (GitHub Pages — gratis)

Una vez que merges esta rama a `main`:

1. En GitHub → repositorio `latvisky` → **Settings** → **Pages**.
2. **Build and deployment** → Source: **Deploy from a branch**.
3. Branch: `main`, folder: `/ (root)`. Save.
4. Espera 1–2 min. Verás tu URL: `https://sgmike.github.io/latvisky/`.
5. Abre esa URL en tu celular. En el navegador → "Añadir a pantalla de inicio". Listo, app instalada.

> Mientras pruebas sin mergear: en Pages también puedes elegir esta rama (`claude/learn-lithuanian-F0Ect`) como source.

### Probarlo localmente sin desplegar

```bash
cd latvisky
python3 -m http.server 8000
# abre http://localhost:8000 en el navegador
```

---

## 📱 Qué incluye la web app

- **Inicio**: tarjeta grande con la lección de hoy, racha, progreso global.
- **Días (Calendario)**: los 40 días en una cuadrícula, color-coded por semana. Toca un día → su lección.
- **Cards (Flashcards)**: estudio interactivo con flip, audio TTS letón (🔊), seguimiento de qué dominas.
- **Quiz**: 10 preguntas por semana, corrección automática, teclado de letras letonas y explicaciones por pregunta.
- **Práctica oral**: las tres tareas de la parte hablada del examen, con grabadora y modelos con audio.
- **Yo (Progreso)**: estadísticas, calendario tipo "heatmap", historial de quizzes, herramientas.

Todo se guarda en **localStorage** del navegador → tu progreso persiste entre sesiones. No hay servidor, no hay cuentas, no hay rastreo.

---

## 🧑‍🏫 Cómo seguir el curso día a día

### En el chat con Claude

Cada día abres el chat y pides:

- **"Dame la lección del día N"** → genero `lecciones/dia-N.md`, aparece automáticamente en la web app.
- **"Modo conversación día N"** → te respondo SOLO en letón, corrijo al final.
- **"Hazme el quiz semanal N"** → genero `quizzes/semana-N.json`, juégalo en la web app.
- **"Genera flashcards de la semana N"** → CSV en `flashcards/semana-N.csv`.
- **"Corrígeme este texto: [...]"** → corrección detallada.
- **"Explícame [tema] con ejercicios"** → mini-clase enfocada.

### En la web app

- Abre tu URL desde el celular cada mañana.
- Pulsa la tarjeta roja "Día N" en el inicio → empieza la lección.
- Haz los ejercicios dentro de la propia lección: se corrigen al momento y puedes ver la respuesta con 👁.
- Al terminar, baja al fondo y pulsa "Marcar como completado".
- Pulsa "Cards" → estudia las flashcards de la semana actual.
- Si es día de quiz, pulsa "Quiz" → 10 preguntas con corrección automática.

---

## 📁 Estructura del repo

```
latvisky/
├── index.html              ← Web App (single page)
├── manifest.json           ← PWA manifest
├── sw.js                   ← Service worker (offline)
├── .nojekyll               ← GH Pages: servir tal cual
├── css/style.css           ← Estilos custom
├── js/
│   ├── app.js              ← Lógica de la app (rutas, flashcards, quizzes, perfiles)
│   ├── blocks.js           ← Parser de bloques interactivos + corrector de respuestas
│   ├── interactive.js      ← Widgets: ejercicios, conjugador, casos, diálogos, redacción
│   ├── oral.js             ← Práctica oral (entrevista, imágenes, preguntas, simulacro)
│   ├── oral-data.js        ← Preguntas, escenas y anuncios de la práctica oral
│   ├── content.js          ← Contenido empaquetado (generado: tools/build-content.py)
│   └── data.js             ← Metadata del curriculum
├── tools/                  ← build-content.py, build-audio.py, validate-content.js, build-hoja-pdf.js, build-audiolesson.py
├── descargas/              ← PDF de la hoja de referencia (generado: tools/build-hoja-pdf.js)
├── audiolecciones/         ← Audio-lecciones: guion dia-NN.txt → dia-NN.mp3 (generado: tools/build-audiolesson.py)
├── docs/FORMATO-CONTENIDO.md ← Sintaxis de los bloques interactivos
├── audio/                  ← MP3 en letón pregenerados
├── vendor/                 ← Tailwind + marked locales (offline)
├── icons/                  ← Íconos PWA
├── plan/
│   └── curriculum-40-dias.md
├── examen/
│   └── estructura-A2.md
├── gramatica/              ← Reglas, ejercicios, errores comunes
├── lecciones/              ← Una por día (markdown)
├── flashcards/             ← CSV por semana, importable a Anki
├── quizzes/                ← JSON interactivos + MD legibles
├── conversacion/
│   └── instrucciones.md
├── progreso.md             ← Tracker (también dentro de la app)
└── README.md
```

---

## 🎯 Sobre el examen A2 oficial (resumen)

- 4 partes de 15 puntos: **klausīšanās** (escucha, 25 min, en ordenador), **lasītprasme** (lectura, 30 min, en ordenador), **rakstītprasme** (escritura, 35 min, a mano) y **runātprasme** (oral, 10–15 min).
- **Mínimo 9 de 15 (60 %) en CADA parte** para aprobar — no es promedio.
- Escritura: describir a una persona (30 palabras), 5 palabras en la forma correcta y un texto de 35 palabras con 5 puntos de plan. Oral: entrevista, dos imágenes y tres preguntas sobre anuncios.
- Para la residencia permanente se pide el A2 y un curso de cultura e historia (no un examen de historia ni el himno: eso es de la naturalización). Confírmalo en PMLP.

Ver detalle completo en `examen/estructura-A2.md` o desde la web app → Inicio → "Examen A2 oficial".

---

## 🤝 Importar flashcards a Anki (opcional)

Los CSV están en formato Anki-friendly:

```
letón;español;ejemplo_letón;ejemplo_español
```

En Anki: `Archivo → Importar`, separador `;`, codificación UTF-8.

---

## 📚 Stack técnico (para curiosos)

- HTML + Tailwind CSS (Play CDN bundleado localmente) + marked.js (markdown → HTML)
- Vanilla JS, sin frameworks, sin build step
- PWA: manifest + service worker (offline-first después de la primera carga)
- Audio letón pregenerado en MP3 (`tools/build-audio.py`, gTTS) para flashcards, ejemplos, diálogos y práctica oral
- Bloques interactivos dentro del Markdown (`practica`, `ejemplo`, `conjugacion`, `declinacion`, `dialogo`, `escritura`, `escena`): ver `docs/FORMATO-CONTENIDO.md`
- Persistencia: localStorage del navegador

**Veiksmi!** (Suerte 🍀)
