// Latvisky — datos de la práctica oral (runātprasme), formato oficial 2026:
//   1. uzdevums: entrevista (9–10 preguntas)
//   2. uzdevums: describir dos imágenes
//   3. uzdevums: formular preguntas sobre anuncios con un dato que falta
// Los textos letones de este archivo también reciben audio (tools/build-audio.py).

// ------------------------------------------------------------
// Escenas para describir. Coordenadas en % del marco; tamaño en cqw.
// ------------------------------------------------------------
const LV_SCENES = {
  pludmale: {
    title: 'Pludmalē', es: 'En la playa', bg: 'beach',
    alt: 'Playa en verano: sol, un barco y un nadador en el mar, una mujer leyendo bajo una sombrilla, un niño y una niña jugando a la pelota y un perro.',
    items: [
      { e: '☀️', x: 86, y: 15, s: 11 }, { e: '⛵', x: 22, y: 42, s: 9 }, { e: '🏊', x: 60, y: 50, s: 9 },
      { e: '⛱️', x: 17, y: 70, s: 17 }, { e: '👩', x: 30, y: 82, s: 10 }, { e: '📖', x: 38, y: 88, s: 5 },
      { e: '👦', x: 57, y: 80, s: 9 }, { e: '🏐', x: 66, y: 71, s: 6 }, { e: '👧', x: 75, y: 80, s: 9 },
      { e: '🐕', x: 90, y: 88, s: 8 }
    ],
    model: [
      ['Attēlā es redzu pludmali.', 'En la imagen veo una playa.'],
      ['Ir vasara, spīd saule un ir silts laiks.', 'Es verano, brilla el sol y hace calor.'],
      ['Sieviete sēž zem saulessarga un lasa grāmatu.', 'Una mujer está sentada bajo la sombrilla y lee un libro.'],
      ['Zēns un meitene spēlē bumbu.', 'Un niño y una niña juegan a la pelota.'],
      ['Viens cilvēks peld jūrā, un tur ir arī laiva.', 'Una persona nada en el mar, y también hay un barco.'],
      ['Pa labi ir suns.', 'A la derecha hay un perro.'],
      ['Es domāju, ka tā ir ģimene, kura atpūšas brīvdienās.', 'Creo que es una familia que descansa el fin de semana.']
    ],
    vocab: [['pludmale', 'playa'], ['jūra', 'mar'], ['saulessargs', 'sombrilla'], ['peldēt', 'nadar'], ['spēlēt bumbu', 'jugar a la pelota'], ['laiva', 'barca']],
    statements: [
      ['Darbība notiek pludmalē.', true], ['Ārā ir ziema.', false], ['Bērni spēlē bumbu.', true],
      ['Sieviete lasa grāmatu.', true], ['Attēlā ir kaķis.', false], ['Vīrietis brauc ar velosipēdu.', false]
    ]
  },
  ziema: {
    title: 'Ziemā', es: 'En invierno', bg: 'winter',
    alt: 'Paisaje nevado: abetos, una casa, un esquiador, un niño con trineo, un muñeco de nieve y una señora mayor paseando un perro.',
    items: [
      { e: '🌲', x: 11, y: 40, s: 15 }, { e: '🌲', x: 27, y: 36, s: 11 }, { e: '🏠', x: 86, y: 36, s: 13 },
      { e: '❄️', x: 58, y: 14, s: 6 }, { e: '❄️', x: 38, y: 20, s: 5 }, { e: '⛷️', x: 46, y: 58, s: 14 },
      { e: '⛄', x: 80, y: 66, s: 12 }, { e: '👦', x: 60, y: 76, s: 8 }, { e: '🛷', x: 66, y: 86, s: 10 },
      { e: '👵', x: 17, y: 78, s: 10 }, { e: '🐕', x: 30, y: 88, s: 7 }
    ],
    model: [
      ['Attēlā ir ziema.', 'En la imagen es invierno.'],
      ['Ir auksts laiks, un visur ir sniegs.', 'Hace frío y hay nieve por todas partes.'],
      ['Viens cilvēks slēpo.', 'Una persona esquía.'],
      ['Zēns brauc ar ragavām.', 'Un niño va en trineo.'],
      ['Pie mājas stāv sniegavīrs.', 'Junto a la casa hay un muñeco de nieve.'],
      ['Vecāka sieviete pastaigājas ar suni.', 'Una señora mayor pasea con el perro.'],
      ['Man patīk šis attēls, jo ziemā var jautri atpūsties ārā.', 'Me gusta esta imagen porque en invierno uno puede divertirse al aire libre.']
    ],
    vocab: [['sniegs', 'nieve'], ['slēpot', 'esquiar'], ['ragavas', 'trineo'], ['sniegavīrs', 'muñeco de nieve'], ['egle', 'abeto'], ['pastaigāties', 'pasear']],
    statements: [
      ['Attēlā ir sniegs.', true], ['Cilvēki peld jūrā.', false], ['Zēns brauc ar ragavām.', true],
      ['Sieviete pastaigājas ar suni.', true], ['Spīd saule, un ir karsts laiks.', false], ['Attēlā ir sniegavīrs.', true]
    ]
  },
  'dzimsanas-diena': {
    title: 'Dzimšanas diena', es: 'Cumpleaños', bg: 'room',
    alt: 'Una familia en casa celebra un cumpleaños: abuela, padre, niño, madre y niña alrededor de una tarta, con globos y un regalo.',
    items: [
      { e: '🎈', x: 11, y: 18, s: 10 }, { e: '🎈', x: 89, y: 16, s: 10 }, { e: '👵', x: 18, y: 54, s: 11 },
      { e: '👨', x: 34, y: 46, s: 11 }, { e: '👦', x: 50, y: 38, s: 11 }, { e: '👩', x: 66, y: 46, s: 11 },
      { e: '👧', x: 82, y: 54, s: 10 }, { e: '🎂', x: 50, y: 66, s: 15 }, { e: '🥤', x: 32, y: 76, s: 6 },
      { e: '🍰', x: 68, y: 78, s: 6 }, { e: '🎁', x: 86, y: 84, s: 9 }
    ],
    model: [
      ['Attēlā es redzu ģimeni.', 'En la imagen veo una familia.'],
      ['Viņi ir mājās un svin dzimšanas dienu.', 'Están en casa y celebran un cumpleaños.'],
      ['Uz galda ir liela torte ar svecēm.', 'En la mesa hay una tarta grande con velas.'],
      ['Centrā stāv zēns — es domāju, ka šodien ir viņa dzimšanas diena.', 'En el centro está el niño: creo que hoy es su cumpleaños.'],
      ['Blakus ir tēvs, māte, vecmāmiņa un māsa.', 'Al lado están el padre, la madre, la abuela y la hermana.'],
      ['Istabā ir baloni un dāvana.', 'En la habitación hay globos y un regalo.'],
      ['Visi ir priecīgi un smaida.', 'Todos están contentos y sonríen.']
    ],
    vocab: [['svinēt', 'celebrar'], ['torte', 'tarta'], ['svece', 'vela'], ['balons', 'globo'], ['dāvana', 'regalo'], ['smaidīt', 'sonreír']],
    statements: [
      ['Ģimene svin dzimšanas dienu.', true], ['Uz galda ir torte.', true], ['Darbība notiek ārā.', false],
      ['Istabā ir baloni.', true], ['Attēlā ir tikai divi cilvēki.', false], ['Visi ir skumji.', false]
    ]
  },
  ziemassvetki: {
    title: 'Ziemassvētki', es: 'Navidad', bg: 'night',
    alt: 'Salón en Navidad: un árbol grande, Papá Noel repartiendo regalos, una niña y un niño contentos, regalos bajo el árbol.',
    items: [
      { e: '🎄', x: 20, y: 50, s: 24 }, { e: '🕯️', x: 40, y: 84, s: 6 }, { e: '🎅', x: 52, y: 52, s: 15 },
      { e: '🎁', x: 14, y: 86, s: 8 }, { e: '🎁', x: 28, y: 88, s: 7 }, { e: '👧', x: 76, y: 60, s: 11 },
      { e: '👦', x: 90, y: 62, s: 11 }, { e: '⭐', x: 70, y: 14, s: 6 }, { e: '⭐', x: 88, y: 22, s: 5 }
    ],
    model: [
      ['Attēlā ir Ziemassvētki.', 'En la imagen es Navidad.'],
      ['Istabā ir liela eglīte.', 'En la habitación hay un árbol de Navidad grande.'],
      ['Centrā stāv Ziemassvētku vecītis.', 'En el centro está Papá Noel.'],
      ['Viņš dod bērniem dāvanas.', 'Les da regalos a los niños.'],
      ['Pa labi stāv meitene un zēns — viņi ir ļoti priecīgi.', 'A la derecha están una niña y un niño: están muy contentos.'],
      ['Zem eglītes ir dāvanas.', 'Debajo del árbol hay regalos.'],
      ['Es domāju, ka ģimene svin svētkus mājās.', 'Creo que la familia celebra las fiestas en casa.']
    ],
    vocab: [['eglīte', 'árbol de Navidad'], ['Ziemassvētku vecītis', 'Papá Noel'], ['dāvana', 'regalo'], ['svētki', 'fiestas'], ['dot', 'dar'], ['zem', 'debajo de']],
    statements: [
      ['Attēlā ir eglīte.', true], ['Ziemassvētku vecītis dod dāvanas.', true], ['Bērni raud.', false],
      ['Zem eglītes ir dāvanas.', true], ['Darbība notiek pludmalē.', false], ['Attēlā ir suns.', false]
    ]
  },
  kafejnica: {
    title: 'Kafejnīcā', es: 'En la cafetería', bg: 'room',
    alt: 'Cafetería: una mujer y un hombre sentados a la mesa con café y pastel, un camarero de pie a la derecha, un cuadro en la pared y una planta.',
    items: [
      { e: '🖼️', x: 50, y: 18, s: 11 }, { e: '🪴', x: 9, y: 60, s: 12 }, { e: '👩', x: 33, y: 50, s: 12 },
      { e: '👨', x: 63, y: 50, s: 12 }, { e: '☕', x: 39, y: 72, s: 7 }, { e: '🍰', x: 49, y: 76, s: 6 },
      { e: '☕', x: 58, y: 72, s: 7 }, { e: '🤵', x: 87, y: 50, s: 13 }
    ],
    model: [
      ['Attēlā ir kafejnīca.', 'En la imagen hay una cafetería.'],
      ['Pie galda sēž vīrietis un sieviete.', 'A la mesa están sentados un hombre y una mujer.'],
      ['Viņi dzer kafiju un ēd kūku.', 'Beben café y comen pastel.'],
      ['Viņi sarunājas un smaida.', 'Conversan y sonríen.'],
      ['Pa labi stāv viesmīlis.', 'A la derecha está de pie el camarero.'],
      ['Pie sienas ir glezna, un stūrī ir zaļš augs.', 'En la pared hay un cuadro y en el rincón una planta verde.'],
      ['Es domāju, ka tie ir draugi, kuri satikās pēc darba.', 'Creo que son amigos que han quedado después del trabajo.']
    ],
    vocab: [['kafejnīca', 'cafetería'], ['viesmīlis', 'camarero'], ['kūka', 'pastel'], ['sarunāties', 'conversar'], ['glezna', 'cuadro'], ['augs', 'planta']],
    statements: [
      ['Vīrietis un sieviete dzer kafiju.', true], ['Pa labi stāv viesmīlis.', true], ['Cilvēki dejo.', false],
      ['Pie sienas ir glezna.', true], ['Darbība notiek tirgū.', false], ['Uz galda ir kūka.', true]
    ]
  },
  virtuve: {
    title: 'Virtuvē', es: 'En la cocina', bg: 'room',
    alt: 'Cocina de una casa: el padre cocina huevos, la hija pone la mesa con platos y ensalada, un gato mira desde el suelo.',
    items: [
      { e: '🪟', x: 50, y: 18, s: 13 }, { e: '👨‍🍳', x: 26, y: 50, s: 14 }, { e: '🍳', x: 42, y: 68, s: 8 },
      { e: '👧', x: 70, y: 54, s: 11 }, { e: '🍽️', x: 80, y: 76, s: 8 }, { e: '🥗', x: 60, y: 78, s: 7 },
      { e: '🐈', x: 91, y: 90, s: 8 }
    ],
    model: [
      ['Attēlā ir virtuve.', 'En la imagen hay una cocina.'],
      ['Tēvs gatavo vakariņas — viņš cep olas.', 'El padre prepara la cena: está friendo huevos.'],
      ['Meita klāj galdu: viņa liek uz galda šķīvjus.', 'La hija pone la mesa: coloca los platos.'],
      ['Uz galda ir arī salāti.', 'En la mesa también hay ensalada.'],
      ['Uz grīdas sēž kaķis un skatās.', 'En el suelo está sentado un gato, mirando.'],
      ['Es domāju, ka ir vakars un ģimene drīz ēdīs vakariņas.', 'Creo que es de noche y la familia va a cenar pronto.']
    ],
    vocab: [['virtuve', 'cocina'], ['gatavot', 'cocinar'], ['cept', 'freír / hornear'], ['klāt galdu', 'poner la mesa'], ['šķīvis', 'plato'], ['grīda', 'suelo']],
    statements: [
      ['Tēvs gatavo ēst.', true], ['Meita klāj galdu.', true], ['Uz grīdas sēž suns.', false],
      ['Darbība notiek virtuvē.', true], ['Ģimene ēd restorānā.', false], ['Uz galda ir salāti.', true]
    ]
  },
  tirgus: {
    title: 'Tirgū', es: 'En el mercado', bg: 'shop',
    alt: 'Puesto de mercado: una vendedora con manzanas, zanahorias, tomates y pepinos; una mujer con una cesta compra y un hombre mayor espera.',
    items: [
      { e: '☀️', x: 88, y: 13, s: 9 }, { e: '👩‍🌾', x: 27, y: 42, s: 13 }, { e: '🍎', x: 14, y: 66, s: 8 },
      { e: '🥕', x: 25, y: 68, s: 7 }, { e: '🍅', x: 36, y: 66, s: 7 }, { e: '🥒', x: 20, y: 80, s: 7 },
      { e: '🧀', x: 32, y: 82, s: 7 }, { e: '👩', x: 60, y: 56, s: 12 }, { e: '🧺', x: 70, y: 76, s: 9 },
      { e: '👴', x: 86, y: 58, s: 11 }
    ],
    model: [
      ['Attēlā es redzu tirgu.', 'En la imagen veo un mercado.'],
      ['Pārdevēja pārdod augļus un dārzeņus: ābolus, burkānus, tomātus un gurķus.', 'La vendedora vende frutas y verduras: manzanas, zanahorias, tomates y pepinos.'],
      ['Sieviete ar grozu pērk dārzeņus.', 'Una mujer con una cesta compra verduras.'],
      ['Blakus stāv vecāks vīrietis — viņš gaida rindā.', 'Al lado hay un hombre mayor: espera en la cola.'],
      ['Ir silta, saulaina diena.', 'Es un día cálido y soleado.'],
      ['Man patīk iepirkties tirgū, jo tur produkti ir svaigi.', 'Me gusta comprar en el mercado porque allí los productos son frescos.']
    ],
    vocab: [['tirgus', 'mercado'], ['pārdevēja', 'vendedora'], ['augļi', 'frutas'], ['dārzeņi', 'verduras'], ['grozs', 'cesta'], ['rinda', 'cola']],
    statements: [
      ['Pārdevēja pārdod dārzeņus.', true], ['Sievietei ir grozs.', true], ['Attēlā ir ziema.', false],
      ['Vīrietis gaida rindā.', true], ['Cilvēki ir kafejnīcā.', false], ['Tirgū pārdod ābolus.', true]
    ]
  },
  pietura: {
    title: 'Autobusa pieturā', es: 'En la parada de autobús', bg: 'city',
    alt: 'Calle con lluvia: edificios altos, un autobús que llega, una parada y una mujer y un hombre con paraguas esperando.',
    items: [
      { e: '🌧️', x: 50, y: 13, s: 13 }, { e: '🏢', x: 10, y: 34, s: 15 }, { e: '🏢', x: 92, y: 30, s: 13 },
      { e: '🚌', x: 30, y: 66, s: 24 }, { e: '🚏', x: 60, y: 58, s: 11 }, { e: '👩', x: 72, y: 70, s: 10 },
      { e: '☂️', x: 86, y: 50, s: 9 }, { e: '👨', x: 86, y: 70, s: 10 }
    ],
    model: [
      ['Attēlā ir pilsēta un autobusa pietura.', 'En la imagen hay una ciudad y una parada de autobús.'],
      ['Līst lietus.', 'Está lloviendo.'],
      ['Pieturā stāv vīrietis un sieviete — viņi gaida autobusu.', 'En la parada hay un hombre y una mujer: esperan el autobús.'],
      ['Vīrietim ir lietussargs.', 'El hombre tiene un paraguas.'],
      ['Autobuss jau brauc.', 'El autobús ya viene.'],
      ['Fonā ir augstas mājas.', 'Al fondo hay edificios altos.'],
      ['Es domāju, ka ir rīts un cilvēki brauc uz darbu.', 'Creo que es por la mañana y la gente va al trabajo.']
    ],
    vocab: [['pietura', 'parada'], ['gaidīt', 'esperar'], ['lietus', 'lluvia'], ['lietussargs', 'paraguas'], ['augsts', 'alto'], ['braukt uz darbu', 'ir al trabajo']],
    statements: [
      ['Cilvēki gaida autobusu.', true], ['Līst lietus.', true], ['Vīrietim ir lietussargs.', true],
      ['Darbība notiek laukos.', false], ['Spīd saule.', false], ['Attēlā ir vilciens.', false]
    ]
  },
  parks: {
    title: 'Parkā', es: 'En el parque', bg: 'outdoor',
    alt: 'Parque en verano: árboles, sol, un chico en bicicleta, una niña con una cometa, una mujer leyendo y un perro corriendo.',
    items: [
      { e: '☀️', x: 50, y: 11, s: 9 }, { e: '🌳', x: 11, y: 36, s: 17 }, { e: '🌳', x: 90, y: 34, s: 15 },
      { e: '🪁', x: 70, y: 26, s: 9 }, { e: '🚴', x: 28, y: 70, s: 13 }, { e: '👧', x: 62, y: 66, s: 9 },
      { e: '👩', x: 84, y: 74, s: 10 }, { e: '📖', x: 91, y: 84, s: 5 }, { e: '🐕', x: 47, y: 88, s: 8 }
    ],
    model: [
      ['Attēlā ir parks.', 'En la imagen hay un parque.'],
      ['Ir vasara, un spīd saule.', 'Es verano y brilla el sol.'],
      ['Zēns brauc ar velosipēdu.', 'Un chico monta en bicicleta.'],
      ['Meitene laiž gaisa pūķi.', 'Una niña vuela una cometa.'],
      ['Sieviete sēž un lasa grāmatu.', 'Una mujer está sentada y lee un libro.'],
      ['Parkā skrien suns.', 'Un perro corre por el parque.'],
      ['Es domāju, ka cilvēki šeit atpūšas brīvdienās.', 'Creo que la gente descansa aquí el fin de semana.']
    ],
    vocab: [['parks', 'parque'], ['koks', 'árbol'], ['velosipēds', 'bicicleta'], ['gaisa pūķis', 'cometa'], ['skriet', 'correr'], ['atpūsties', 'descansar']],
    statements: [
      ['Zēns brauc ar velosipēdu.', true], ['Sieviete lasa grāmatu.', true], ['Parkā skrien suns.', true],
      ['Ārā snieg.', false], ['Meitene peld.', false], ['Darbība notiek veikalā.', false]
    ]
  },
  ezers: {
    title: 'Pie ezera', es: 'Junto al lago', bg: 'lake',
    alt: 'Acampada junto a un lago: una tienda, una hoguera, una mujer asando salchichas, un hombre pescando y una barca en el lago.',
    items: [
      { e: '☀️', x: 30, y: 11, s: 9 }, { e: '🌲', x: 6, y: 34, s: 14 }, { e: '🌲', x: 94, y: 32, s: 14 },
      { e: '🚣', x: 58, y: 40, s: 11 }, { e: '⛺', x: 17, y: 64, s: 18 }, { e: '🔥', x: 42, y: 84, s: 9 },
      { e: '👩', x: 54, y: 72, s: 10 }, { e: '🌭', x: 47, y: 70, s: 5 }, { e: '👨', x: 82, y: 66, s: 10 },
      { e: '🎣', x: 90, y: 56, s: 10 }
    ],
    model: [
      ['Attēlā darbība notiek ārā pie ezera.', 'En la imagen la acción ocurre al aire libre, junto a un lago.'],
      ['Ir vasara.', 'Es verano.'],
      ['Pa kreisi ir telts.', 'A la izquierda hay una tienda de campaña.'],
      ['Pie ugunskura stāv sieviete un cep desiņas.', 'Junto a la hoguera hay una mujer asando salchichas.'],
      ['Vīrietis makšķerē.', 'Un hombre pesca.'],
      ['Ezerā ir laiva, un fonā ir mežs.', 'En el lago hay una barca y al fondo un bosque.'],
      ['Es domāju, ka draugi šeit atpūšas brīvdienās.', 'Creo que unos amigos descansan aquí el fin de semana.']
    ],
    vocab: [['ezers', 'lago'], ['telts', 'tienda de campaña'], ['ugunskurs', 'hoguera'], ['makšķerēt', 'pescar'], ['desiņa', 'salchicha'], ['mežs', 'bosque']],
    statements: [
      ['Attēlā es redzu ugunskuru.', true], ['Viens vīrietis makšķerē.', true], ['Ezerā ir liels kuģis.', false],
      ['Sieviete cep desiņas.', true], ['Darbība notiek pilsētā.', false], ['Attēlā ir telts.', true]
    ]
  },
  'pie-arsta': {
    title: 'Pie ārsta', es: 'En el médico', bg: 'clinic',
    alt: 'Consulta médica: una doctora habla con un paciente enfermo; hay un ordenador, medicinas, una camilla y un reloj en la pared.',
    items: [
      { e: '🕙', x: 80, y: 17, s: 8 }, { e: '🖥️', x: 12, y: 70, s: 11 }, { e: '👩‍⚕️', x: 32, y: 50, s: 14 },
      { e: '🩺', x: 46, y: 72, s: 7 }, { e: '💊', x: 55, y: 82, s: 6 }, { e: '🤒', x: 66, y: 52, s: 13 },
      { e: '🛏️', x: 87, y: 78, s: 13 }
    ],
    model: [
      ['Attēlā ir ārsta kabinets.', 'En la imagen hay una consulta médica.'],
      ['Ārste runā ar pacientu.', 'La doctora habla con el paciente.'],
      ['Pacients ir slims — viņam ir temperatūra un sāp galva.', 'El paciente está enfermo: tiene fiebre y le duele la cabeza.'],
      ['Uz galda ir dators un zāles.', 'En la mesa hay un ordenador y medicinas.'],
      ['Pie sienas ir pulkstenis.', 'En la pared hay un reloj.'],
      ['Es domāju, ka ārste izrakstīs recepti un pacients ies uz aptieku.', 'Creo que la doctora extenderá una receta y el paciente irá a la farmacia.']
    ],
    vocab: [['ārsta kabinets', 'consulta'], ['ārste', 'doctora'], ['pacients', 'paciente'], ['slims', 'enfermo'], ['zāles', 'medicinas'], ['recepte', 'receta']],
    statements: [
      ['Ārste runā ar pacientu.', true], ['Pacients ir slims.', true], ['Pie sienas ir pulkstenis.', true],
      ['Darbība notiek skolā.', false], ['Pacients spēlē futbolu.', false], ['Attēlā ir trīs ārsti.', false]
    ]
  },
  skola: {
    title: 'Skolā', es: 'En la escuela', bg: 'room',
    alt: 'Aula: una profesora de pie explica y tres alumnos sentados escuchan; hay libros, un globo terráqueo y un ordenador.',
    items: [
      { e: '👩‍🏫', x: 20, y: 46, s: 14 }, { e: '📚', x: 10, y: 80, s: 8 }, { e: '🌍', x: 38, y: 76, s: 8 },
      { e: '🧒', x: 56, y: 60, s: 10 }, { e: '👧', x: 72, y: 60, s: 10 }, { e: '👦', x: 88, y: 60, s: 10 },
      { e: '💻', x: 64, y: 84, s: 8 }, { e: '📓', x: 82, y: 84, s: 6 }
    ],
    model: [
      ['Attēlā ir klase skolā.', 'En la imagen hay un aula de una escuela.'],
      ['Skolotāja stāv klases priekšā un stāsta.', 'La profesora está de pie delante de la clase y explica.'],
      ['Trīs skolēni sēž un klausās.', 'Tres alumnos están sentados y escuchan.'],
      ['Uz galda ir grāmatas, dators un globuss.', 'En la mesa hay libros, un ordenador y un globo terráqueo.'],
      ['Es domāju, ka tā ir ģeogrāfijas stunda.', 'Creo que es una clase de geografía.'],
      ['Skolēni izskatās ieinteresēti.', 'Los alumnos parecen interesados.']
    ],
    vocab: [['klase', 'aula / clase'], ['skolotāja', 'profesora'], ['skolēns', 'alumno'], ['stunda', 'clase (hora lectiva)'], ['klausīties', 'escuchar'], ['globuss', 'globo terráqueo']],
    statements: [
      ['Darbība notiek skolā.', true], ['Skolotāja stāv.', true], ['Skolēni sēž un klausās.', true],
      ['Skolēni guļ.', false], ['Attēlā ir pieci skolotāji.', false], ['Uz galda ir dators.', true]
    ]
  }
};

// Parejas de imágenes para la 2.ª tarea («Divi attēli»)
const LV_SCENE_PAIRS = [
  ['pludmale', 'ziema'], ['dzimsanas-diena', 'ziemassvetki'], ['kafejnica', 'virtuve'],
  ['tirgus', 'pietura'], ['parks', 'ezers'], ['pie-arsta', 'skola']
];

// Frases-andamio para describir cualquier imagen
const LV_SCENE_PHRASES = [
  ['Attēlā es redzu…', 'En la imagen veo…'],
  ['Attēlā ir…', 'En la imagen hay…'],
  ['Darbība notiek… (kur?)', 'La acción ocurre… (¿dónde?)'],
  ['Pa kreisi / pa labi / centrā / fonā ir…', 'A la izquierda / derecha / en el centro / al fondo hay…'],
  ['Ir vasara / ziema, jo…', 'Es verano / invierno, porque…'],
  ['Viņš / viņa / viņi… (ko dara?)', 'Él / ella / ellos… (¿qué hacen?)'],
  ['Cilvēki izskatās priecīgi / noguruši.', 'La gente parece contenta / cansada.'],
  ['Es domāju, ka…', 'Creo que…'],
  ['Man patīk šis attēls, jo…', 'Me gusta esta imagen porque…']
];

// ------------------------------------------------------------
// 1. uzdevums — entrevista. Temas y preguntas (las marcadas con ★ son
// las de muestra del programa oficial VIAA 2026).
// ------------------------------------------------------------
const LV_ORAL_TOPICS = [
  {
    id: 'iepazisanas', lv: 'Iepazīšanās', es: 'Presentación', emoji: '👋',
    qs: [
      { q: 'Kāds ir jūsu vārds un uzvārds?', es: '¿Cuál es su nombre y apellido?', a: 'Mans vārds ir Pedro, un mans uzvārds ir Garsija.', official: true },
      { q: 'No kuras valsts jūs esat?', es: '¿De qué país es usted?', a: 'Es esmu no Meksikas.' },
      { q: 'Kurā pilsētā jūs piedzimāt?', es: '¿En qué ciudad nació?', a: 'Es piedzimu Mehiko.' },
      { q: 'Kurā pilsētā jūs dzīvojat?', es: '¿En qué ciudad vive?', a: 'Es dzīvoju Rīgā.', official: true },
      { q: 'Cik ilgi jūs jau dzīvojat šajā vietā?', es: '¿Cuánto tiempo lleva viviendo en este lugar?', a: 'Es šeit dzīvoju jau trīs gadus.', official: true },
      { q: 'Kāda ir jūsu profesija?', es: '¿Cuál es su profesión?', a: 'Es esmu inženieris. Es strādāju būvniecības uzņēmumā.', alt: 'mujer: Es esmu inženiere.', official: true },
      { q: 'Kurā vietā atrodas jūsu darbavieta?', es: '¿Dónde está su lugar de trabajo?', a: 'Mana darbavieta atrodas Rīgas centrā, Brīvības ielā.', official: true },
      { q: 'Kāds ir jūsu ģimenes stāvoklis?', es: '¿Cuál es su estado civil?', a: 'Es esmu precējies.', alt: 'mujer: Es esmu precējusies.' }
    ]
  },
  {
    id: 'gimene', lv: 'Ģimene', es: 'Familia', emoji: '👨‍👩‍👧',
    qs: [
      { q: 'Cik liela ir jūsu ģimene?', es: '¿Cómo de grande es su familia?', a: 'Mana ģimene nav liela. Mēs esam četri: es, sieva, dēls un meita.', alt: 'o bien: …es, vīrs, dēls un meita.' },
      { q: 'Cik gadu ir jūsu bērniem?', es: '¿Cuántos años tienen sus hijos?', a: 'Dēlam ir desmit gadi, bet meitai ir seši gadi.' },
      { q: 'Kur dzīvo jūsu vecāki?', es: '¿Dónde viven sus padres?', a: 'Mani vecāki dzīvo Meksikā.' },
      { q: 'Ar ko nodarbojas jūsu ģimenes locekļi?', es: '¿A qué se dedican los miembros de su familia?', a: 'Mana sieva strādā skolā par skolotāju. Bērni mācās skolā.', alt: 'o bien: Mans vīrs strādā skolā par skolotāju.' },
      { q: 'Kurus svētkus jūs svinat ģimenē?', es: '¿Qué fiestas celebran en familia?', a: 'Mēs vienmēr kopā svinam Ziemassvētkus un dzimšanas dienas.' }
    ]
  },
  {
    id: 'dzivesvieta', lv: 'Dzīvesvieta', es: 'Vivienda', emoji: '🏠',
    qs: [
      { q: 'Kurā pilsētas rajonā jūs dzīvojat?', es: '¿En qué barrio de la ciudad vive?', a: 'Es dzīvoju Purvciemā. Tas nav tālu no centra.' },
      { q: 'Kas atrodas blakus jūsu mājai?', es: '¿Qué hay al lado de su casa?', a: 'Blakus manai mājai ir veikals, parks un autobusa pietura.' },
      { q: 'Cik istabu ir jūsu dzīvoklī?', es: '¿Cuántas habitaciones tiene su apartamento?', a: 'Manā dzīvoklī ir trīs istabas, virtuve un vannas istaba.' },
      { q: 'Kurā stāvā ir jūsu dzīvoklis?', es: '¿En qué piso está su apartamento?', a: 'Mans dzīvoklis ir ceturtajā stāvā.' },
      { q: 'Kas jums patīk jūsu dzīvesvietā?', es: '¿Qué le gusta del lugar donde vive?', a: 'Man patīk, ka šeit ir klusi un blakus ir parks.' }
    ]
  },
  {
    id: 'darbs', lv: 'Darbs un mācības', es: 'Trabajo y estudios', emoji: '💼',
    qs: [
      { q: 'Kur jūs strādājat?', es: '¿Dónde trabaja?', a: 'Es strādāju birojā Rīgas centrā.' },
      { q: 'Cikos sākas jūsu darba diena?', es: '¿A qué hora empieza su jornada?', a: 'Mana darba diena sākas deviņos un beidzas sešos.' },
      { q: 'Ar kuru transportu jūs braucat uz darbu?', es: '¿En qué transporte va al trabajo?', a: 'Uz darbu es braucu ar autobusu. Brauciens ilgst divdesmit minūtes.' },
      { q: 'Kas jums patīk jūsu darbā?', es: '¿Qué le gusta de su trabajo?', a: 'Man patīk mans darbs, jo tas ir interesants un man ir labi kolēģi.' },
      { q: 'Kur jūs mācījāties?', es: '¿Dónde estudió?', a: 'Es mācījos universitātē Meksikā. Es studēju ekonomiku.' },
      { q: 'Kuras valodas jūs protat?', es: '¿Qué idiomas sabe?', a: 'Es protu spāņu un angļu valodu, un es mācos latviešu valodu.' },
      { q: 'Kāpēc jūs mācāties latviešu valodu?', es: '¿Por qué estudia letón?', a: 'Es mācos latviešu valodu, jo es dzīvoju Latvijā un gribu šeit strādāt.' }
    ]
  },
  {
    id: 'ikdiena', lv: 'Ikdiena un ēdiens', es: 'Rutina y comida', emoji: '⏰',
    qs: [
      { q: 'Cikos no rīta jūs parasti ceļaties?', es: '¿A qué hora suele levantarse?', a: 'Es parasti ceļos pulksten septiņos.' },
      { q: 'Ko jūs darāt vakaros pēc darba?', es: '¿Qué hace por las tardes después del trabajo?', a: 'Vakaros es gatavoju vakariņas, skatos filmas vai lasu grāmatu.', official: true },
      { q: 'Ko jūs parasti ēdat brokastīs?', es: '¿Qué suele desayunar?', a: 'Brokastīs es parasti ēdu maizi ar sieru un dzeru kafiju.' },
      { q: 'Kurš ēdiens jums garšo vislabāk?', es: '¿Qué comida le gusta más?', a: 'Man vislabāk garšo zivju zupa un kartupeļi ar gaļu.' },
      { q: 'Kas jūsu ģimenē gatavo ēst?', es: '¿Quién cocina en su familia?', a: 'Mūsu ģimenē ēst gatavoju es, bet brīvdienās gatavo mana sieva.', alt: 'o bien: …bet brīvdienās gatavo mans vīrs.' }
    ]
  },
  {
    id: 'iepirksanas', lv: 'Iepirkšanās', es: 'Compras', emoji: '🛒',
    qs: [
      { q: 'Kur jūs pērkat pārtikas produktus?', es: '¿Dónde compra los alimentos?', a: 'Pārtikas produktus es pērku lielveikalā pie mājas.', official: true },
      { q: 'Kur atrodas šis veikals?', es: '¿Dónde está esa tienda?', a: 'Šis veikals atrodas blakus manai mājai, Brīvības ielā.', official: true },
      { q: 'Ko jūs biežāk pērkat veikalā?', es: '¿Qué compra más a menudo en la tienda?', a: 'Es visbiežāk pērku maizi, pienu, augļus un dārzeņus.', official: true },
      { q: 'Kur jums labāk patīk pirkt pārtikas produktus – veikalā vai tirgū? Kāpēc?', es: '¿Dónde prefiere comprar alimentos: en la tienda o en el mercado? ¿Por qué?', a: 'Man labāk patīk tirgus, jo tur dārzeņi un augļi ir svaigāki.', official: true }
    ]
  },
  {
    id: 'atputa', lv: 'Atpūta un brīvais laiks', es: 'Ocio y tiempo libre', emoji: '🎨',
    qs: [
      { q: 'Ko jūs darāt sestdienās un svētdienās?', es: '¿Qué hace los sábados y domingos?', a: 'Sestdienās es tīru māju un eju uz veikalu. Svētdienās es atpūšos kopā ar ģimeni.', official: true },
      { q: 'Kā jūs parasti atpūšaties atvaļinājuma laikā?', es: '¿Cómo suele descansar en vacaciones?', a: 'Atvaļinājuma laikā es parasti braucu pie jūras vai ceļoju pa Latviju.', official: true },
      { q: 'Kā visbiežāk atpūšas jūsu ģimenes locekļi?', es: '¿Cómo descansan normalmente los miembros de su familia?', a: 'Mana sieva daudz lasa, bet bērni spēlē futbolu un brauc ar velosipēdiem.', alt: 'o bien: Mans vīrs daudz lasa…', official: true },
      { q: 'Kurš sporta veids jums patīk? Kāpēc?', es: '¿Qué deporte le gusta? ¿Por qué?', a: 'Man patīk futbols, jo tā ir interesanta komandas spēle.', official: true },
      { q: 'Kur jūs iegūstat informāciju par aktuālo Latvijā un pasaulē?', es: '¿Dónde se informa de la actualidad de Letonia y del mundo?', a: 'Es lasu ziņas internetā un dažreiz skatos televīziju.', official: true },
      { q: 'Kurš gadalaiks jums vislabāk patīk? Kāpēc?', es: '¿Qué estación le gusta más? ¿Por qué?', a: 'Man vislabāk patīk vasara, jo tad ir silts laiks un var peldēties.' }
    ]
  },
  {
    id: 'celojumi', lv: 'Ceļojumi un ekskursijas', es: 'Viajes y excursiones', emoji: '✈️',
    qs: [
      { q: 'Uz kurieni jūs esat ceļojis?', es: '¿Adónde ha viajado?', a: 'Es esmu ceļojis uz Itāliju, Franciju un Igauniju.', alt: 'a una mujer se le pregunta «…esat ceļojusi?» y responde «Es esmu ceļojusi…»', official: true },
      { q: 'Ar ko kopā jūs ceļojāt?', es: '¿Con quién viajó?', a: 'Es ceļoju kopā ar sievu un bērniem.', alt: 'o bien: …kopā ar vīru un bērniem.', official: true },
      { q: 'Ar kādu transportu jūs braucāt?', es: '¿En qué transporte fue?', a: 'Mēs lidojām ar lidmašīnu un pēc tam braucām ar vilcienu.', official: true },
      { q: 'Cik ilgi jūs bijāt ceļojumā?', es: '¿Cuánto tiempo estuvo de viaje?', a: 'Mēs bijām ceļojumā desmit dienas.', official: true },
      { q: 'Kas jums ceļojumā vislabāk patika? Kāpēc?', es: '¿Qué fue lo que más le gustó del viaje? ¿Por qué?', a: 'Man vislabāk patika vecpilsēta, jo tur ir skaista arhitektūra un garšīgs ēdiens.', official: true },
      { q: 'Kurās Latvijas pilsētās jūs esat bijis?', es: '¿En qué ciudades de Letonia ha estado?', a: 'Es esmu bijis Siguldā, Cēsīs un Liepājā. Man ļoti patika Cēsis.', alt: 'mujer: «…esat bijusi?» → «Es esmu bijusi…»' }
    ]
  },
  {
    id: 'veseliba', lv: 'Veselība un pakalpojumi', es: 'Salud y servicios', emoji: '🏥',
    qs: [
      { q: 'Ko jūs darāt, kad esat slims?', es: '¿Qué hace cuando está enfermo?', a: 'Kad esmu slims, es palieku mājās, dzeru tēju un eju pie ārsta.', alt: 'mujer: «…kad esat slima?» → «Kad esmu slima…»' },
      { q: 'Kur atrodas tuvākā aptieka?', es: '¿Dónde está la farmacia más cercana?', a: 'Tuvākā aptieka atrodas blakus veikalam, netālu no manas mājas.' }
    ]
  }
];

// ------------------------------------------------------------
// 3. uzdevums — «Uzdodiet jautājumus!»: anuncios a los que les falta un dato.
// answers: preguntas aceptadas (la primera es el modelo). Admiten (opcional) y [a/b].
// ------------------------------------------------------------
const LV_ORAL_ADS = [
  { ad: 'Latviešu valodas kursi sāksies … ? … .', ask: 'Uzziniet datumu!', es: 'Averigüe la fecha', answers: ['Kurā datumā sāksies latviešu valodas kursi?', 'Kad sāksies latviešu valodas kursi?'] },
  { ad: 'Koncerts Mazajā ģildē sāksies pulksten … ? … .', ask: 'Uzziniet laiku!', es: 'Averigüe la hora', answers: ['Cikos sāksies koncerts (Mazajā ģildē)?', 'Cikos Mazajā ģildē sāksies koncerts?'] },
  { ad: 'Koncerta biļete maksā … ? … eiro.', ask: 'Uzziniet cenu!', es: 'Averigüe el precio', answers: ['Cik maksā koncerta biļete?', 'Cik maksā biļete uz koncertu?'] },
  { ad: 'Zobārsta kabinets atrodas … ? … stāvā.', ask: 'Uzziniet stāvu!', es: 'Averigüe el piso', answers: ['Kurā stāvā atrodas zobārsta kabinets?', 'Kurā stāvā ir zobārsta kabinets?'] },
  { ad: 'Autobuss uz Liepāju atiet no … ? … platformas.', ask: 'Uzziniet platformu!', es: 'Averigüe el andén', answers: ['No kuras platformas atiet autobuss uz Liepāju?'] },
  { ad: 'Izīrē dzīvokli Rīgas centrā. Istabu skaits: … ? … .', ask: 'Uzziniet istabu skaitu!', es: 'Averigüe el número de habitaciones', answers: ['Cik istabu ir dzīvoklī?', 'Cik istabu ir šajā dzīvoklī?'] },
  { ad: 'Pārdod ziemas jaku. Izmērs: … ? … .', ask: 'Uzziniet izmēru!', es: 'Averigüe la talla', answers: ['Kāds ir jakas izmērs?', 'Kāda izmēra ir jaka?', 'Kāds izmērs ir jakai?', 'Kurš izmērs ir jakai?'] },
  { ad: 'Pārdod suni. Vecums: … ? … .', ask: 'Uzziniet vecumu!', es: 'Averigüe la edad', answers: ['Cik gadu ir sunim?', 'Cik vecs ir suns?'] },
  { ad: 'Ekskursija uz Siguldu. Ekskursijas ilgums: … ? … .', ask: 'Uzziniet ilgumu!', es: 'Averigüe la duración', answers: ['Cik ilga ir ekskursija (uz Siguldu)?', 'Cik ilga būs ekskursija (uz Siguldu)?', 'Cik ilgi ilgst ekskursija (uz Siguldu)?', 'Cik ilgi būs ekskursija (uz Siguldu)?'] },
  { ad: 'Grāmatu veikals “Zvaigzne” atrodas … ? … ielā.', ask: 'Uzziniet adresi!', es: 'Averigüe la dirección', answers: ['Kurā ielā atrodas grāmatu veikals (“Zvaigzne”)?', 'Kur atrodas grāmatu veikals (“Zvaigzne”)?', 'Kāda ir grāmatu veikala (“Zvaigzne”) adrese?'] },
  { ad: 'Aptieka darbdienās strādā līdz pulksten … ? … .', ask: 'Uzziniet laiku!', es: 'Averigüe la hora', answers: ['Līdz cikiem (darbdienās) strādā aptieka?', 'Līdz cikiem aptieka strādā darbdienās?'] },
  { ad: 'Baseina apmeklējums bērniem maksā … ? … .', ask: 'Uzziniet cenu!', es: 'Averigüe el precio', answers: ['Cik maksā baseina apmeklējums bērniem?', 'Cik bērniem maksā baseina apmeklējums?'] },
  { ad: 'Pārdod automašīnu. Krāsa: … ? … .', ask: 'Uzziniet krāsu!', es: 'Averigüe el color', answers: ['Kādā krāsā ir automašīna?', 'Kādas krāsas ir automašīna?'] },
  { ad: 'Izstāde muzejā būs atvērta līdz … ? … .', ask: 'Uzziniet datumu!', es: 'Averigüe la fecha', answers: ['Līdz kuram datumam būs atvērta izstāde (muzejā)?', 'Līdz kuram datumam muzejā būs atvērta izstāde?'] },
  { ad: 'Vilciens no Rīgas līdz Jūrmalai brauc … ? … minūtes.', ask: 'Uzziniet brauciena ilgumu!', es: 'Averigüe cuánto dura el trayecto', answers: ['Cik ilgi brauc vilciens no Rīgas līdz Jūrmalai?', 'Cik minūšu brauc vilciens no Rīgas līdz Jūrmalai?', 'Cik minūtes brauc vilciens no Rīgas līdz Jūrmalai?'] },
  { ad: 'Pavāru kursi notiks … ? … .', ask: 'Uzziniet vietu!', es: 'Averigüe el lugar', answers: ['Kur notiks pavāru kursi?', 'Kurā vietā notiks pavāru kursi?'] },
  { ad: 'Dzimšanas dienas torte. Svars: … ? … kilogrami.', ask: 'Uzziniet svaru!', es: 'Averigüe el peso', answers: ['Cik sver torte?', 'Cik kilogramu sver torte?'] },
  { ad: 'Sporta klubā “Enerģija” jogas nodarbības notiek … ? … reizes nedēļā.', ask: 'Uzziniet nodarbību skaitu!', es: 'Averigüe cuántas clases hay', answers: ['Cik reizes nedēļā notiek jogas nodarbības?', 'Cik reižu nedēļā notiek jogas nodarbības?'] }
];

// Palabras interrogativas clave para la 3.ª tarea
const LV_QUESTION_WORDS = [
  ['Cikos?', '¿a qué hora?'], ['No cikiem? / Līdz cikiem?', '¿desde / hasta qué hora?'], ['Kurā datumā? / Kad?', '¿en qué fecha? / ¿cuándo?'],
  ['Cik maksā…?', '¿cuánto cuesta…?'], ['Kurā stāvā?', '¿en qué piso?'], ['Kur? / Kurā ielā?', '¿dónde? / ¿en qué calle?'],
  ['Cik ilgi?', '¿cuánto tiempo?'], ['Kāds izmērs?', '¿qué talla?'], ['Kādā krāsā?', '¿de qué color?'],
  ['Cik gadu…?', '¿cuántos años…?'], ['Cik sver…?', '¿cuánto pesa…?'], ['No kura / no kuras…?', '¿de cuál…?'], ['Uz kurieni?', '¿adónde?']
];

// Criterios oficiales (programa VIAA 2026) para la autoevaluación
const LV_ORAL_CRITERIA = [
  'Entendí las preguntas sin que me las repitieran más de una vez',
  'Respondí con frases completas, no con palabras sueltas',
  'Describí personas, acciones, lugar y tiempo de las imágenes',
  'Di mi opinión y la justifiqué brevemente (jo…)',
  'Hablé de forma independiente, sin que el examinador me ayudara',
  'Tuve vocabulario suficiente para decir lo que quería'
];

const LV_AI_EXAMINER_PROMPT = `Actúa como examinador de la parte oral (runātprasme) del examen estatal de letón de nivel A2, formato oficial 2026. Habla SOLO en letón, despacio y con frases sencillas, hasta el final del examen.

Estructura (10–15 minutos):
1) Entrevista: hazme 9–10 preguntas personales, una por una, de estos temas: iepazīšanās, ģimene, dzīvesvieta, darbs un mācības, iepirkšanās, atpūta un brīvais laiks, ceļojumi. Espera mi respuesta tras cada una. Si respondo con una sola palabra, pídeme «Lūdzu, atbildiet pilnā teikumā».
2) Imágenes: descríbeme con palabras dos imágenes cotidianas (por ejemplo, una familia cenando en casa y gente en una parada de autobús) y dime «Aprakstiet attēlus!». Debo hablar de personas, acciones, lugar, tiempo y dar mi opinión.
3) Preguntas: léeme tres anuncios cortos a los que les falta un dato (fecha, hora, precio, piso, talla…) y dime «Uzziniet datumu!», «Uzziniet cenu!», etc. Yo debo formular la pregunta completa.

No me corrijas durante el examen. Al terminar, cambia a español y dame:
- una nota estimada sobre 15 (tareas 1 y 2: 12 puntos; tarea 3: 3 puntos; se aprueba con 9),
- mis 5 errores más importantes con su corrección,
- 3 frases que debería memorizar para la próxima vez.`;

if (typeof module === 'object' && module.exports) {
  module.exports = { LV_SCENES, LV_SCENE_PAIRS, LV_SCENE_PHRASES, LV_ORAL_TOPICS, LV_ORAL_ADS, LV_QUESTION_WORDS, LV_ORAL_CRITERIA, LV_AI_EXAMINER_PROMPT };
}
