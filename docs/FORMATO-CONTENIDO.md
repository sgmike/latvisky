# Formato del contenido interactivo de Latvisky

Las lecciones (`lecciones/`), la gramática (`gramatica/`) y el material de examen (`examen/`) son Markdown normal. Además, la app convierte ciertos **bloques de código con nombre** en componentes interactivos. Este documento es la referencia de ese formato.

Después de editar contenido:

```bash
node tools/validate-content.js            # comprueba todos los bloques
python3 tools/build-audio.py              # genera los MP3 que falten
python3 tools/build-content.py            # reempaqueta js/content.js
NODE_PATH=$(npm root -g) node tools/build-hoja-pdf.js   # solo si cambias gramatica/00-hoja-…: regenera el PDF (necesita Playwright)
```

## Reglas generales

- Cada bloque empieza con ` ```tipo ` y termina con ` ``` ` en líneas propias.
- Los separadores llevan **un espacio a cada lado**: ` => `, ` ?? `, ` ~> `, ` :: `, ` | `, ` ; `. No los uses dentro del texto.
- En enunciados, instrucciones y explicaciones se puede usar `*cursiva*`, `**negrita**` y `` `código` ``.
- Los enlaces internos de la app son Markdown normal: `[Dativo](#/grammar/10)`, `[mazo de la semana 2](#/cards/2)`, `[Quiz 1](#/quiz/1)`, `[Día 8](#/day/8)`, `[Práctica oral](#/oral)`. El número de `#/grammar/N` es el prefijo numérico del archivo (`gramatica/10-dativo.md` → `10`). **Nunca** escribas rutas de archivo (`gramatica/…md`) en el texto: el estudiante no ve archivos, ve la app.

## `practica` — ejercicios con corrección inmediata

```practica
# Ejercicio 1 — Conjuga būt
> Completa con la forma correcta de *būt*.
Es ___ no Kolumbijas. => esmu
Viņa ___ grāmatu. (lasīt) => lasa :: Grupo 3, tercera persona.
Es pērku ___ un ___. (maize, siers) => maizi ; sieru :: Objeto directo → acusativo.
Tengo un perro. => Man ir suns
Vivo en Riga. => (Es) dzīvoju Rīgā
Estoy cansado/a. => Es esmu [noguris/nogurusi]
¿Cuál es la negación de *ir*? ?? neir | *nav | nēir :: *Ir* tiene forma propia.
Escribe tres frases sobre tu familia. ~> Man ir divi brāļi.\nMana māte ir ārste.
```

| Línea | Significa |
|---|---|
| `# Título` | Título del bloque (una vez). |
| `> texto` | Instrucción bajo el título. |
| `banco: a \| b \| c` | Banco de palabras tocables (opcional; para huecos con opciones). |
| `enunciado => respuesta` | **Escribir.** El estudiante teclea; se corrige al instante. |
| `enunciado ?? op1 \| *op2 \| op3` | **Opción múltiple.** Exactamente una opción con `*`. |
| `enunciado ~> modelo` | **Respuesta abierta.** No se corrige sola: muestra la respuesta modelo. `\n` = salto de línea. |
| `… :: explicación` | Explicación breve (en español) que aparece al acertar o al ver la respuesta. |

Reglas de los ejercicios de escribir (` => `):

1. **La respuesta siempre es texto en letón** (una palabra o una frase corta). El corrector distingue «correcto», «solo fallan los signos diacríticos», «casi» e «incorrecto». Las preguntas conceptuales o con respuesta en español van como opción múltiple (` ?? `).
2. `___` (tres o más guiones bajos) es un hueco dentro de una frase **letona**. La pista va entre paréntesis al final: `Es ___ grāmatu. (lasīt)`. Si hay varios huecos, las respuestas van en el mismo orden separadas por ` ; `.
3. Sin hueco, el enunciado es la consigna (normalmente una frase en español para traducir) y la respuesta es la frase letona completa.
4. Variantes aceptadas: ` | ` separa alternativas completas; `(…)` marca una parte opcional; `[a/b]` marca alternativas dentro de la frase. La **primera** variante es la que se muestra como solución y la que se usa para el audio: debe ser la más natural.
5. No importan mayúsculas ni puntuación. Los signos diacríticos **sí** importan.
6. Frases largas con muchas formas válidas (más de ~8 palabras) → usa ` ~> ` (abierta) en vez de ` => `.

## `ejemplo` — frases con audio y traducción oculta

```ejemplo
# Así se dice «tener»
Man ir suns. | Tengo un perro. | lit. «a mí hay perro»
Viņai **nav** laika. | Ella no tiene tiempo.
```

Una frase por línea: `letón | español | nota opcional`. `# Título` es opcional.

## `conjugacion` — conjugador animado

```conjugacion
verbo: strādāt
significado: trabajar
tiempo: presente
es: strādā|ju
tu: strādā|
viņš/viņa: strādā|
mēs: strādā|jam
jūs: strādā|jat
viņi/viņas: strādā|
nota: La **-j-** aparece en 1.ª sg., 1.ª pl. y 2.ª pl.
```

- `|` separa raíz y terminación (la terminación se resalta y se anima). Sin terminación: `strādā|`.
- Varios tiempos en el mismo widget: `tiempos: presente | pasado | futuro` y en cada persona las formas separadas por ` ; ` en el mismo orden: `es: strādā|ju ; strādā|ju ; strādā|šu`.
- Las personas se muestran en el orden escrito. Usa siempre las seis.
- Reflexivos igual: `es: māc|os`.

## `declinacion` — casos con terminación animada

```declinacion
palabra: māsa
significado: hermana
genero: fem · 4.ª decl.
nom: mās|a :: **Māsa** lasa grāmatu. | La hermana lee un libro.
gen: mās|as :: Tā ir **māsas** māja. | Esa es la casa de la hermana.
dat: mās|ai :: Es dodu **māsai** dāvanu. | Le doy un regalo a mi hermana.
acc: mās|u :: Es redzu **māsu**. | Veo a mi hermana.
loc: mās|ā :: Es ticu **māsā**. | Creo en mi hermana.
nom.pl: mās|as
acc.pl: mās|as
```

Casos: `nom`, `gen`, `dat`, `acc`, `ins`, `loc`, `voc`; con `.pl` para el plural. Tras ` :: ` va una frase de ejemplo `letón | español` (opcional pero recomendable en singular).

## `dialogo` — burbujas con audio

```dialogo
titulo: Kafejnīcā
modo: lectura
Viesmīle: Labrīt! Ko jūs vēlaties? | ¡Buenos días! ¿Qué desea?
Klients: Kafiju ar pienu, lūdzu. | Un café con leche, por favor.
```

- Cada línea: `Hablante: frase letona | traducción`. La traducción es opcional.
- `modo: escucha` oculta el texto hasta que el estudiante pulsa «Mostrar transcripción» (comprensión auditiva de verdad). Para anuncios o monólogos usa un solo hablante (`Paziņojums: …`).
- `nota:` añade una instrucción bajo el título.

## `escritura` — redacción con contador de palabras

```escritura
# Tarea 3 — E-pasts draugam
min: 35
== consigna
Iedomājieties, ka jūs bijāt ceļojumā. Uzrakstiet draugam e-pastu, kurā:
== puntos
sasveicinieties
raksturojiet vietu, kur bijāt
atvadieties
== modelo
Sveika, Anna!
Es biju Liepājā. …
```

Secciones: `== consigna` (obligatoria, Markdown), `== tarjeta` (datos tipo tarjeta de visita), `== puntos` (uno por línea; se muestran como lista para marcar), `== modelo` (texto modelo). `min:` activa el contador con mínimo.

## `escena` — imagen para describir

```escena
id: pludmale
```

Las escenas están definidas en `js/oral-data.js` (`LV_SCENES`).

## Tablas de vocabulario

Cualquier tabla Markdown cuya **primera cabecera sea `Letón`** se vuelve interactiva sin sintaxis extra:

```
| Letón | Español |
|---|---|
| **māja** | casa |
| **dzīvoklis** | apartamento |
```

- Cada palabra de la primera columna se puede tocar para oírla (si tiene audio).
- Aparece el botón «🙈 Ocultar español» para autoexaminarse: la segunda columna se difumina y se descubre fila a fila al tocarla.
- La primera columna debe contener solo letón pronunciable: sin fórmulas (`ar + acc.`), flechas ni huecos. Las variantes separadas por ` / ` se leen seguidas; lo que va entre paréntesis no se lee.

## Audio

`tools/build-audio.py` genera un MP3 por cada texto letón que la app puede reproducir: flashcards, bloques `ejemplo`, `conjugacion`, `declinacion` y `dialogo`, cada frase resuelta de `practica`, la primera columna de las tablas de vocabulario y la práctica oral (`js/oral-data.js`). La lista sale de `tools/collect-speech.js`, que usa el mismo parser que la app. El botón 🔊 solo aparece si existe audio para ese texto exacto, así que tras editar hay que volver a ejecutar el script (`--prune` borra además los MP3 que ya no se usan).

## Audio-lecciones

Cada audio-lección es un MP3 largo (20–40 min) que explica una lección en español, pensado para escucharse sin pantalla. Sale de un guion de texto, `audiolecciones/dia-NN.txt`:

```bash
python3 tools/build-audiolesson.py                          # regenera todos los MP3
python3 tools/build-audiolesson.py audiolecciones/dia-01.txt
```

El formato del guion está documentado al principio de `tools/build-audiolesson.py`: narración en español con el letón entre llaves (`{…}`), `>>` para escuchar y repetir, `>>> español | letón` para frases con traducción, `? español | letón` para preguntas con pausa, `A>` / `B>` para las dos voces de un diálogo y `[2.5]` para pausas. Para que una audio-lección aparezca en la app (pantalla «Audio-lecciones», tarjeta en la lección del día y Descargas) hay que añadirla a `AUDIO_LESSONS` en `js/data.js`.

Al escribir un guion: frases cortas, nada que dependa de ver el texto (ni tablas ni «fíjate en la letra…»), los números con palabras y cada palabra letona dentro de llaves o en su propia línea, porque la voz española no sabe pronunciarla.
