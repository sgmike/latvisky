// Curriculum metadata for Latvisky
// Each day links to its lesson markdown file. Days flagged 'quiz' or 'mock' get special UI.

const CURRICULUM = [
  // Week 1 — Fundamentos
  { day: 1,  week: 1, title: "Pronombres + verbo *būt*", topic: "Saludos, presentación", file: "lecciones/dia-01.md" },
  { day: 2,  week: 1, title: "Género + 6 declinaciones", topic: "Familia", file: "lecciones/dia-02.md" },
  { day: 3,  week: 1, title: "Verbos grupo 2 presente", topic: "Rutina diaria", file: "lecciones/dia-03.md" },
  { day: 4,  week: 1, title: "Verbos grupo 3 presente", topic: "Trabajo y estudios", file: "lecciones/dia-04.md" },
  { day: 5,  week: 1, title: "Verbos grupo 1 presente", topic: "Comida y bebida", file: "lecciones/dia-05.md" },
  { day: 6,  week: 1, title: "Números, hora, fechas", topic: "Calendario", file: "lecciones/dia-06.md" },
  { day: 7,  week: 1, title: "Repaso semana 1", topic: "Quiz Semanal 1", file: "lecciones/dia-07.md", tag: "quiz", quizId: 1 },

  // Week 2 — Los casos
  { day: 8,  week: 2, title: "Nominativo + Acusativo", topic: "Casa y muebles", file: "lecciones/dia-08.md" },
  { day: 9,  week: 2, title: "Genitivo", topic: "Posesiones, cuerpo", file: "lecciones/dia-09.md" },
  { day: 10, week: 2, title: "Dativo", topic: "Patikt, garšot", file: "lecciones/dia-10.md" },
  { day: 11, week: 2, title: "Locativo", topic: "Ciudad", file: "lecciones/dia-11.md" },
  { day: 12, week: 2, title: "Instrumental + 'ar'", topic: "Transporte", file: "lecciones/dia-12.md" },
  { day: 13, week: 2, title: "Adjetivos: concordancia", topic: "Colores, descripciones", file: "lecciones/dia-13.md" },
  { day: 14, week: 2, title: "Quiz Semanal 2", topic: "Los casos", file: "lecciones/dia-14.md", tag: "quiz", quizId: 2 },

  // Week 3 — Pasado + temas A2
  { day: 15, week: 3, title: "Pasado grupos 2 y 3", topic: "Fin de semana", file: "lecciones/dia-15.md" },
  { day: 16, week: 3, title: "Pasado grupo 1 irreg.", topic: "Biografía corta", file: "lecciones/dia-16.md" },
  { day: 17, week: 3, title: "Negación + preguntas", topic: "Estados de ánimo", file: "lecciones/dia-17.md" },
  { day: 18, week: 3, title: "Posesivos + demostrativos", topic: "Compras", file: "lecciones/dia-18.md" },
  { day: 19, week: 3, title: "Preposiciones + caso", topic: "Direcciones", file: "lecciones/dia-19.md" },
  { day: 20, week: 3, title: "Verbos reflexivos -ties", topic: "Salud, médico", file: "lecciones/dia-20.md" },
  { day: 21, week: 3, title: "Quiz Semanal 3", topic: "Pasado + temas A2", file: "lecciones/dia-21.md", tag: "quiz", quizId: 3 },

  // Week 4 — Futuro y producción libre
  { day: 22, week: 4, title: "Futuro (nākotne)", topic: "Planes, vacaciones", file: "lecciones/dia-22.md" },
  { day: 23, week: 4, title: "Modales", topic: "Permisos, obligaciones", file: "lecciones/dia-23.md" },
  { day: 24, week: 4, title: "Comparativos/superlativos", topic: "Clima", file: "lecciones/dia-24.md" },
  { day: 25, week: 4, title: "Conectores", topic: "Argumentar", file: "lecciones/dia-25.md" },
  { day: 26, week: 4, title: "Imperativo + frases sociales", topic: "Restaurante, hotel", file: "lecciones/dia-26.md" },
  { day: 27, week: 4, title: "Escritura: tareas 1 y 2", topic: "Describir a una persona · formas correctas", file: "lecciones/dia-27.md" },
  { day: 28, week: 4, title: "Quiz Semanal 4", topic: "Futuro + producción", file: "lecciones/dia-28.md", tag: "quiz", quizId: 4 },

  // Week 5 — Prep examen
  { day: 29, week: 5, title: "Escucha: las 3 tareas", topic: "Anuncios, conversación, diálogos", file: "lecciones/dia-29.md" },
  { day: 30, week: 5, title: "Lectura: las 3 tareas", topic: "Textos, anuncios, huecos", file: "lecciones/dia-30.md" },
  { day: 31, week: 5, title: "Escritura: tarea 3", topic: "E-mail de 35 palabras, 5 puntos", file: "lecciones/dia-31.md" },
  { day: 32, week: 5, title: "Oral: la entrevista", topic: "9–10 preguntas, frases completas", file: "lecciones/dia-32.md" },
  { day: 33, week: 5, title: "Oral: imágenes y preguntas", topic: "Describir · Uzdodiet jautājumus", file: "lecciones/dia-33.md" },
  { day: 34, week: 5, title: "SIMULACRO 1", topic: "Examen completo, formato 2026", file: "lecciones/dia-34.md", tag: "mock" },
  { day: 35, week: 5, title: "Revisión + Quiz 5", topic: "Áreas débiles", file: "lecciones/dia-35.md", tag: "quiz", quizId: 5 },

  // Week 6 — Refinamiento
  { day: 36, week: 6, title: "Áreas débiles + fiestas", topic: "Svētki", file: "lecciones/dia-36.md" },
  { day: 37, week: 6, title: "SIMULACRO 2", topic: "Examen completo, formato 2026", file: "lecciones/dia-37.md", tag: "mock" },
  { day: 38, week: 6, title: "Letonia: país y cultura", topic: "Lectura y escucha A2", file: "lecciones/dia-38.md" },
  { day: 39, week: 6, title: "Escritura intensiva", topic: "Parte escrita completa ×2", file: "lecciones/dia-39.md" },
  { day: 40, week: 6, title: "Oral final + repaso", topic: "Simulacro oral · día del examen", file: "lecciones/dia-40.md" }
];

const WEEKS = [
  { num: 1, name: "Fundamentos",            color: "from-blue-500/20 to-blue-700/20" },
  { num: 2, name: "Los casos",              color: "from-purple-500/20 to-purple-700/20" },
  { num: 3, name: "Pasado + temas A2",      color: "from-pink-500/20 to-pink-700/20" },
  { num: 4, name: "Futuro + producción",    color: "from-amber-500/20 to-amber-700/20" },
  { num: 5, name: "Prep examen",            color: "from-emerald-500/20 to-emerald-700/20" },
  { num: 6, name: "Refinamiento",           color: "from-lvred/30 to-lvred-dark/30" }
];

const DECKS = [
  { id: 1, week: 1, name: "Semana 1 — Fundamentos", file: "flashcards/semana-01.csv", topic: "Saludos, pronombres, būt, familia" },
  { id: 2, week: 2, name: "Semana 2 — Casa, cuerpo, gustos", file: "flashcards/semana-02.csv", topic: "Vivienda, muebles, cuerpo humano, verbos de gusto" },
  { id: 3, week: 3, name: "Semana 3 — Pasado, compras, salud", file: "flashcards/semana-03.csv", topic: "Pasado, posesivos, compras, direcciones, salud" },
  { id: 4, week: 4, name: "Semana 4 — Futuro, modales, escritura", file: "flashcards/semana-04.csv", topic: "Futuro, jā-, comparativos, clima, restaurante, datos personales" },
  { id: 5, week: 5, name: "Semana 5 — Examen y cultura", file: "flashcards/semana-05.csv", topic: "Consignas del examen, anuncios, frases de oral y escritura, cultura de Letonia" },
];

const QUIZZES = [
  { id: 1, week: 1, name: "Quiz Semana 1", file: "quizzes/semana-01.json" },
  { id: 2, week: 2, name: "Quiz Semana 2", file: "quizzes/semana-02.json" },
  { id: 3, week: 3, name: "Quiz Semana 3", file: "quizzes/semana-03.json" },
  { id: 4, week: 4, name: "Quiz Semana 4", file: "quizzes/semana-04.json" },
  { id: 5, week: 5, name: "Quiz Semana 5", file: "quizzes/semana-05.json" },
];

// Audio-lecciones: la lección explicada en español para escucharla sin pantalla.
// Guion en audiolecciones/dia-NN.txt → MP3 con tools/build-audiolesson.py
const AUDIO_LESSONS = [
  { day: 1, title: "Día 1 · Preséntate en letón", topic: "Saludos, pronombres, verbo būt, «tener» y tu presentación", file: "audiolecciones/dia-01.mp3", minutes: 20 },
  { day: 2, title: "Día 2 · El género y la familia", topic: "Masculino y femenino, el plural, la familia y el estado civil", file: "audiolecciones/dia-02.mp3", minutes: 24 },
  { day: 3, title: "Día 3 · La rutina diaria", topic: "Verbos como strādāt y runāt, el lugar sin preposición, tu día y la hora", file: "audiolecciones/dia-03.mp3", minutes: 26 },
  { day: 4, title: "Día 4 · Trabajo y estudios", topic: "Verbos como lasīt y gribēt, mācīties, profesiones y lugares de trabajo", file: "audiolecciones/dia-04.mp3", minutes: 28 },
  { day: 5, title: "Día 5 · Comida y bebida", topic: "Verbos irregulares (iet, ēst, dzert, pirkt), alimentos y frases del restaurante", file: "audiolecciones/dia-05.mp3", minutes: 29 },
  { day: 6, title: "Día 6 · Números, hora y fechas", topic: "Contar hasta mil, precios, la hora, los días, los meses y tu cumpleaños", file: "audiolecciones/dia-06.mp3", minutes: 29 },
  { day: 7, title: "Día 7 · Repaso de la semana 1", topic: "Preguntas de los seis primeros días y tu presentación completa", file: "audiolecciones/dia-07.mp3", minutes: 24 },
  { day: 8, title: "Día 8 · El acusativo y la casa", topic: "Sujeto y objeto, uz + acusativo, la vivienda y los muebles", file: "audiolecciones/dia-08.mp3", minutes: 24 },
  { day: 9, title: "Día 9 · El genitivo y el cuerpo", topic: "«De», nav + genitivo, preposiciones, el cuerpo y el médico", file: "audiolecciones/dia-09.mp3", minutes: 24 },
  { day: 10, title: "Día 10 · El dativo y tus gustos", topic: "«A quién», patīk y garšo, la edad y lo que te gusta hacer", file: "audiolecciones/dia-10.mp3", minutes: 25 },
  { day: 11, title: "Día 11 · El locativo y la ciudad", topic: "«En» sin preposición, estar en / ir a, la ciudad y pedir direcciones", file: "audiolecciones/dia-11.mp3", minutes: 23 },
  { day: 12, title: "Día 12 · «Con» y el transporte", topic: "Ar con singular y plural, iet o braukt, el transporte y comprar boletos", file: "audiolecciones/dia-12.mp3", minutes: 22 },
  { day: 13, title: "Día 13 · Los adjetivos y los colores", topic: "Concordancia, el adjetivo delante, colores y describir personas", file: "audiolecciones/dia-13.mp3", minutes: 24 },
  { day: 14, title: "Día 14 · Repaso de la semana 2", topic: "Preguntas de los casos de la semana 2 y una charla en la cafetería", file: "audiolecciones/dia-14.mp3", minutes: 22 },
  { day: 15, title: "Día 15 · El pasado y tu fin de semana", topic: "Un solo pasado: strādāju, lasīju; ayer y lo que hiciste el fin de semana", file: "audiolecciones/dia-15.mp3", minutes: 25 },
  { day: 16, title: "Día 16 · El pasado irregular y tu biografía", topic: "Pasado irregular (būt, iet, ēst…), tu biografía y el año de nacimiento", file: "audiolecciones/dia-16.mp3", minutes: 26 },
  { day: 17, title: "Día 17 · Negar, preguntar y cómo te sientes", topic: "La negación, las palabras para preguntar y los estados de ánimo", file: "audiolecciones/dia-17.mp3", minutes: 26 },
  { day: 18, title: "Día 18 · Mi, tu, su y las compras", topic: "Posesivos, demostrativos (šis, tas), la tienda y la ropa", file: "audiolecciones/dia-18.mp3", minutes: 26 },
  { day: 19, title: "Día 19 · Preposiciones y direcciones", topic: "Preposiciones con su caso, uz con dos casos y cómo dar direcciones", file: "audiolecciones/dia-19.mp3", minutes: 25 },
  { day: 20, title: "Día 20 · Los verbos reflexivos y el médico", topic: "Verbos reflexivos en presente y pasado, la salud y la consulta médica", file: "audiolecciones/dia-20.mp3", minutes: 27 },
  { day: 21, title: "Día 21 · Repaso de la semana 3", topic: "Repaso semana 3: pasado, negación, posesivos, preposiciones y reflexivos", file: "audiolecciones/dia-21.mp3", minutes: 25 },
  { day: 22, title: "Día 22 · El futuro y tus planes", topic: "El futuro (strādāšu, būšu, iešu), cuándo, y tus planes y vacaciones", file: "audiolecciones/dia-22.mp3", minutes: 25 },
  { day: 23, title: "Día 23 · Puedo, quiero, tengo que", topic: "Modales (varu, drīkstu, gribu, māku, vajag) y «tengo que»: Man jāstrādā", file: "audiolecciones/dia-23.mp3", minutes: 25 },
  { day: 24, title: "Día 24 · Comparar, y hablar del clima", topic: "Comparativos (lielāks par), superlativos (vislielākais) y el clima", file: "audiolecciones/dia-24.mp3", minutes: 26 },
  { day: 25, title: "Día 25 · Conectores: porque, pero, si, cuando", topic: "Conectores (un, bet, jo, tāpēc, ja, kad) y cómo dar razones", file: "audiolecciones/dia-25.mp3", minutes: 27 },
  { day: 26, title: "Día 26 · El imperativo, el restaurante y el hotel", topic: "Órdenes para «tú» y «usted», pedir con cortesía, el restaurante y el hotel", file: "audiolecciones/dia-26.mp3", minutes: 30 },
  { day: 27, title: "Día 27 · La escritura del examen: describir a una persona", topic: "Tarea 1 con seis frases fijas y tarea 2 de oído: titulares y sus pistas", file: "audiolecciones/dia-27.mp3", minutes: 33 },
  { day: 28, title: "Día 28 · Repaso de la semana 4", topic: "Preguntas de la semana 4, habla de tus planes y diálogo del próximo año", file: "audiolecciones/dia-28.mp3", minutes: 29 },
  { day: 29, title: "Día 29 · Examen: la parte de escucha", topic: "Formato, trampas, números de oído y una serie completa de examen", file: "audiolecciones/dia-29.mp3", minutes: 30 },
  { day: 30, title: "Día 30 · Examen: la parte de lectura", topic: "Formato, estrategia, sinónimos y vocabulario de anuncios, de oído", file: "audiolecciones/dia-30.mp3", minutes: 34 },
  { day: 31, title: "Día 31 · La escritura del examen: el mensaje corto", topic: "Tarea 3 de escritura: método, frases comodín y dos textos modelo", file: "audiolecciones/dia-31.mp3", minutes: 35 },
  { day: 32, title: "Día 32 · El examen oral: la entrevista", topic: "La entrevista del oral: frases completas, rescates y 16 preguntas", file: "audiolecciones/dia-32.mp3", minutes: 31 },
  { day: 33, title: "Día 33 · El examen oral: imágenes y preguntas", topic: "Describir una imagen en cinco pasos y hacer preguntas sobre un anuncio", file: "audiolecciones/dia-33.mp3", minutes: 38 },
  { day: 34, title: "Día 34 · Simulacro uno: escucha y oral", topic: "Simulacro: escucha completa (15 preguntas) y parte oral con pausas", file: "audiolecciones/dia-34.mp3", minutes: 30 },
  { day: 35, title: "Día 35 · Revisión de la semana 5", topic: "Preguntas de los días 29 a 34, casos, tiempos y práctica oral guiada", file: "audiolecciones/dia-35.mp3", minutes: 35 },
  { day: 36, title: "Día 36 · Puntos débiles y fiestas de Letonia", topic: "Baterías de puntos débiles y las fiestas: celebrar, felicitar y regalar", file: "audiolecciones/dia-36.mp3", minutes: 28 },
  { day: 37, title: "Día 37 · Simulacro dos: escucha y oral", topic: "Simulacro 2: escucha completa, entrevista oral y preguntas de la tarea 3", file: "audiolecciones/dia-37.mp3", minutes: 29 },
  { day: 38, title: "Día 38 · Letonia: el país, la historia y la cultura", topic: "Letonia: mapa, símbolos, fechas clave y cultura, con escucha de examen", file: "audiolecciones/dia-38.mp3", minutes: 29 },
  { day: 39, title: "Día 39 · Escritura intensiva", topic: "Las tres tareas de escritura de oído: tarjetas, titulares y textos", file: "audiolecciones/dia-39.mp3", minutes: 29 },
  { day: 40, title: "Día 40 · Oral final y repaso general", topic: "Simulacro oral completo, repaso relámpago del curso y el día del examen", file: "audiolecciones/dia-40.mp3", minutes: 28 },
];

const GRAMMAR_TOPICS = [
  { id: 0, title: "Hoja de referencia: declinaciones y verbos", file: "gramatica/00-hoja-declinaciones-verbos.md", emoji: "🧾",
    sheet: true, note: "Todas las tablas y reglas básicas juntas · PDF para imprimir", pdf: "descargas/hoja-declinaciones-verbos.pdf" },
  { id: 1, title: "Alfabeto y pronunciación", file: "gramatica/01-alfabeto-pronunciacion.md", emoji: "🔤" },
  { id: 2, title: "Pronombres + verbo būt", file: "gramatica/02-pronombres-y-but.md", emoji: "👥" },
  { id: 3, title: "Sustantivos: género y 6 declinaciones", file: "gramatica/03-sustantivos-genero-declinaciones.md", emoji: "📚" },
  { id: 4, title: "Verbos grupo 2 (presente)", file: "gramatica/04-verbos-grupo-2-presente.md", emoji: "🗣️" },
  { id: 5, title: "Verbos grupo 3 (presente)", file: "gramatica/05-verbos-grupo-3-presente.md", emoji: "✍️" },
  { id: 6, title: "Verbos grupo 1 (irregulares)", file: "gramatica/06-verbos-grupo-1-presente.md", emoji: "⚡" },
  { id: 7, title: "Números, hora, fechas", file: "gramatica/07-numeros-hora-fechas.md", emoji: "🔢" },
  { id: 8, title: "Nominativo + Acusativo", file: "gramatica/08-nominativo-acusativo.md", emoji: "🎯" },
  { id: 9, title: "Genitivo", file: "gramatica/09-genitivo.md", emoji: "🔗" },
  { id: 10, title: "Dativo", file: "gramatica/10-dativo.md", emoji: "🎁" },
  { id: 11, title: "Locativo", file: "gramatica/11-locativo.md", emoji: "📍" },
  { id: 12, title: "Instrumental + preposición ar", file: "gramatica/12-instrumental-y-ar.md", emoji: "🤝" },
  { id: 13, title: "Adjetivos: concordancia", file: "gramatica/13-adjetivos-concordancia.md", emoji: "🎨" },
  { id: 15, title: "Pasado grupos 2 y 3", file: "gramatica/15-pasado-grupos-2-3.md", emoji: "⏪" },
  { id: 16, title: "Pasado grupo 1 (irregulares)", file: "gramatica/16-pasado-grupo-1.md", emoji: "🌀" },
  { id: 17, title: "Negación y preguntas", file: "gramatica/17-negacion-y-preguntas.md", emoji: "❓" },
  { id: 18, title: "Posesivos y demostrativos", file: "gramatica/18-posesivos-demostrativos.md", emoji: "👉" },
  { id: 19, title: "Preposiciones + caso", file: "gramatica/19-preposiciones-y-caso.md", emoji: "🗺️" },
  { id: 20, title: "Verbos reflexivos -ties", file: "gramatica/20-verbos-reflexivos-ties.md", emoji: "🔄" },
  { id: 22, title: "Futuro (nākotne)", file: "gramatica/22-futuro-nakotne.md", emoji: "⏩" },
  { id: 23, title: "Modales + construcción jā-", file: "gramatica/23-verbos-modales.md", emoji: "💪" },
  { id: 24, title: "Comparativos y superlativos", file: "gramatica/24-comparativos-superlativos.md", emoji: "📊" },
  { id: 25, title: "Conectores y conjunciones", file: "gramatica/25-conectores-conjunciones.md", emoji: "🔌" },
  { id: 26, title: "Imperativo + cortesía", file: "gramatica/26-imperativo.md", emoji: "📢" },
  { id: 27, title: "Escritura: tareas 1 y 2", file: "gramatica/27-escritura-formularios.md", emoji: "📝" },
  { id: 31, title: "Textos modelo de la tarea 3", file: "gramatica/31-cartas-modelo.md", emoji: "✉️" },
  { id: 32, title: "Todos los tipos de texto (tarea 3)", file: "gramatica/32-tipos-de-carta-examen.md", emoji: "📮" },
  { id: 33, title: "Oral: imágenes y preguntas", file: "gramatica/33-descripcion-imagenes-examen.md", emoji: "🖼️" },
  { id: 36, title: "Cultura e historia de Letonia", file: "gramatica/36-historia-letonia.md", emoji: "🇱🇻" },
  { id: 38, title: "Himno nacional letón", file: "gramatica/38-himno-nacional.md", emoji: "🎵" },
];

// Conversation topics
const CONV_TOPICS = [
  { key: "iepazīšanās", es: "Conocerse", emoji: "👋" },
  { key: "ģimene", es: "Familia", emoji: "👨‍👩‍👧" },
  { key: "mājoklis", es: "Vivienda", emoji: "🏠" },
  { key: "darbs", es: "Trabajo", emoji: "💼" },
  { key: "ikdiena", es: "Rutina diaria", emoji: "⏰" },
  { key: "ēdiens", es: "Comida", emoji: "🍴" },
  { key: "iepirkšanās", es: "Compras", emoji: "🛒" },
  { key: "veselība", es: "Salud", emoji: "🏥" },
  { key: "brīvais laiks", es: "Tiempo libre", emoji: "🎨" },
  { key: "ceļošana", es: "Viajes", emoji: "✈️" },
  { key: "pilsēta", es: "Ciudad", emoji: "🏙️" },
  { key: "laikapstākļi", es: "Clima", emoji: "🌦️" },
  { key: "apģērbs", es: "Ropa", emoji: "👕" },
  { key: "svētki", es: "Fiestas", emoji: "🎉" }
];
