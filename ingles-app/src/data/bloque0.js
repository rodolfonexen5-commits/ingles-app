export const BLOQUE0 = [
  {
    id: 'bloque0_modulo1',
    numero: '0.1',
    titulo: 'Saludos y presentaciones',
    objetivo: 'Saludar, presentarte y despedirte en inglés',
    logros: ['Good morning', 'Good afternoon', 'Good evening', 'Hello / Hi', 'My name is ___', 'Nice to meet you', 'Goodbye / Bye'],
    siguiente: 'En 2 días: los números en inglés — para dar tu teléfono y tu edad',
    mensajesFinal: {
      familia:  'La próxima vez que veas a alguien de tu familia que habla inglés, ya puedes saludarlos.',
      trabajo:  'Si hoy tienes contacto con alguien en inglés, ya sabes cómo saludar correctamente.',
      viajes:   'En tu próximo viaje, ya puedes saludar a cualquier persona en inglés.',
      medico:   'Si vas al doctor y hay alguien que habla inglés, ya puedes saludarle.',
      personal: 'Ya tienes tu primer logro en inglés. Eso es real y nadie te lo quita.',
    },
    ejercicios: [
      {
        id: 1, fase: 'Contenido nuevo', tipo: 'explicacion',
        titulo: 'Cómo saludar en inglés',
        contenido: [
          { es: '🌅 Buenos días',   en: 'Good morning',   pronuncia: 'GOOD MOR-ning' },
          { es: '☀️ Buenas tardes', en: 'Good afternoon', pronuncia: 'GOOD AF-ter-noon' },
          { es: '🌙 Buenas noches', en: 'Good evening',   pronuncia: 'GOOD IVE-ning' },
          { es: '😊 Hola',          en: 'Hello / Hi',     pronuncia: 'HE-llo / Jai' },
        ],
        nota: '💡 "Hi" es más informal, como decir "Qué onda" en lugar de "Hola".',
      },
      { id: 2, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: '"Good morning" significa:', opciones: ['Buenas noches', 'Buenos días', 'Buenas tardes', 'Hola'], correcta: 'Buenos días', ayuda: 'Recuerda: "morning" = mañana en inglés.' },
      { id: 3, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: 'Son las 3 de la tarde. ¿Cómo saludas en inglés?', opciones: ['Good morning', 'Good evening', 'Good afternoon', 'Hi'], correcta: 'Good afternoon', ayuda: '"Afternoon" significa "tarde" — de mediodía en adelante.' },
      { id: 4, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: 'Tu vecino que habla inglés llega a las 8 de la noche. ¿Qué le dices?', opciones: ['Good morning', 'Good afternoon', 'Good evening', 'Goodbye'], correcta: 'Good evening', ayuda: '"Evening" es la tarde-noche, después de las 6pm.' },
      { id: 5, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: 'Tu amigo te escribe por WhatsApp. ¿Cuál es el saludo más casual?', opciones: ['Good morning', 'Good afternoon', 'Hello', 'Hi'], correcta: 'Hi', ayuda: '"Hi" es el saludo más informal y amigable.' },
    ],
  },
  {
    id: 'bloque0_modulo2',
    numero: '0.2',
    titulo: 'Números y datos personales',
    objetivo: 'Dar y entender números, tu teléfono y tu edad en inglés',
    logros: ['One, two, three... twenty', 'I am ___ years old', 'My phone number is ___', 'How old are you?'],
    siguiente: 'En 2 días: cómo pedir lo que necesitas en cualquier lugar',
    mensajesFinal: {
      familia:  'Ya puedes decirle tu número de teléfono a tu familia en inglés.',
      trabajo:  'En cualquier formulario en inglés, ya puedes dar tus datos básicos.',
      viajes:   'En el aeropuerto o el hotel, ya puedes dar tu información sin problema.',
      medico:   'En una cita médica en inglés, ya puedes decir tu edad y tu teléfono.',
      personal: 'Los números son la base de todo — y ya los tienes.',
    },
    ejercicios: [
      {
        id: 6, fase: 'Contenido nuevo', tipo: 'explicacion',
        titulo: 'Los números del 1 al 20',
        contenido: [
          { es: '1 - 5',   en: 'one, two, three, four, five',                    pronuncia: 'wan, tu, thri, for, faiv' },
          { es: '6 - 10',  en: 'six, seven, eight, nine, ten',                   pronuncia: 'siks, SEV-en, eit, nain, ten' },
          { es: '11 - 15', en: 'eleven, twelve, thirteen, fourteen, fifteen',    pronuncia: 'i-LEV-en, twelv, thur-TEEN, for-TEEN, fif-TEEN' },
          { es: '16 - 20', en: 'sixteen, seventeen, eighteen, nineteen, twenty', pronuncia: 'siks-TEEN, sev-TEEN, ei-TEEN, nain-TEEN, TWEN-ti' },
        ],
        nota: '💡 Del 13 al 19 todos terminan en -TEEN. El acento va al final.',
      },
      { id: 7, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: '¿Cómo se dice "siete" en inglés?', opciones: ['six', 'eight', 'seven', 'seventeen'], correcta: 'seven', ayuda: '"Seven" suena como "SEV-en". No confundir con seventeen (17).' },
      { id: 8, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: '¿Qué número es "fifteen"?', opciones: ['5', '50', '15', '14'], correcta: '15', ayuda: '"Fifteen" = quince. Del 13 al 19 terminan en -TEEN.' },
      { id: 9, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: 'Alguien te pregunta "How old are you?" — ¿qué te está preguntando?', opciones: ['¿Cómo te llamas?', '¿Cuántos años tienes?', '¿Dónde vives?', '¿Cómo estás?'], correcta: '¿Cuántos años tienes?', ayuda: '"How old" = qué tan viejo/a = cuántos años.' },
      { id: 10, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: 'Quieres decir que tienes 65 años. ¿Qué dices?', opciones: ['I am sixty-five years old', 'I have sixty-five years', 'My age is sixty-five years', 'I years sixty-five'], correcta: 'I am sixty-five years old', ayuda: 'En inglés: "I am ___ years old", no "I have" como en español.' },
    ],
  },
  {
    id: 'bloque0_modulo3',
    numero: '0.3',
    titulo: 'Pedir lo que necesitas',
    objetivo: 'Pedir cosas, preguntar precios y decir lo que necesitas en inglés',
    logros: ['I need ___', 'Can I have ___?', 'How much?', 'Please / Thank you', 'Where is ___?'],
    siguiente: 'En 2 días: las señales y palabras más importantes en inglés',
    mensajesFinal: {
      familia:  'Si algún familiar te pide algo en inglés, ya puedes responderle.',
      trabajo:  'En cualquier lugar con personas de habla inglesa, ya puedes pedir lo que necesitas.',
      viajes:   'En restaurantes, tiendas y farmacias, ya tienes las frases más importantes.',
      medico:   'En una farmacia o clínica en inglés, ya puedes pedir lo que necesitas.',
      personal: 'Estas frases funcionan en cualquier situación — son las más útiles del inglés básico.',
    },
    ejercicios: [
      {
        id: 11, fase: 'Contenido nuevo', tipo: 'explicacion',
        titulo: 'Frases para pedir lo que necesitas',
        contenido: [
          { es: '🙏 Necesito...',      en: 'I need...',      pronuncia: 'ai NID' },
          { es: '🤲 ¿Me puede dar...?', en: 'Can I have...?', pronuncia: 'kan ai JAV' },
          { es: '❓ ¿Cuánto cuesta?',  en: 'How much?',      pronuncia: 'jau MACH' },
          { es: '📍 ¿Dónde está...?',  en: 'Where is...?',   pronuncia: 'wer IS' },
          { es: '🙂 Por favor',         en: 'Please',         pronuncia: 'PLIS' },
          { es: '😊 Gracias',           en: 'Thank you',      pronuncia: 'ZANK yu' },
        ],
        nota: '💡 "Please" al final hace cualquier pedido más amable: "Can I have water, please?"',
      },
      { id: 12, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: 'Estás en una farmacia y necesitas medicina. ¿Qué dices?', opciones: ['How much medicine?', 'I need medicine, please', 'Where is medicine?', 'Thank you medicine'], correcta: 'I need medicine, please', ayuda: '"I need" = necesito. Añadir "please" lo hace más amable.' },
      { id: 13, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: 'Quieres saber cuánto cuesta algo. ¿Qué preguntas?', opciones: ['Where is it?', 'I need this', 'How much?', 'Can I have please?'], correcta: 'How much?', ayuda: '"How much?" es la forma más directa de preguntar el precio.' },
      { id: 14, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: 'Buscas el baño en un restaurante. ¿Qué dices?', opciones: ['I need bathroom', 'How much is the bathroom?', 'Where is the bathroom, please?', 'Can I have the bathroom?'], correcta: 'Where is the bathroom, please?', ayuda: '"Where is" = ¿dónde está?' },
      { id: 15, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: 'El mesero te trae tu comida. ¿Qué le dices?', opciones: ['How much?', 'I need more', 'Where is it?', 'Thank you'], correcta: 'Thank you', ayuda: '"Thank you" = gracias.' },
    ],
  },
  {
    id: 'bloque0_modulo4',
    numero: '0.4',
    titulo: 'Señales e instrucciones',
    objetivo: 'Entender las señales y palabras de acción más comunes en inglés',
    logros: ['STOP / GO', 'OPEN / CLOSED', 'PUSH / PULL', 'EXIT / ENTRANCE', 'WAIT / CAUTION'],
    siguiente: 'En 2 días: el tiempo, los días de la semana y cómo agendar citas',
    mensajesFinal: {
      familia:  'Ahora puedes leer señales en inglés cuando visites a tu familia en otro país.',
      trabajo:  'En cualquier entorno con señales en inglés, ya sabes qué hacer.',
      viajes:   'En aeropuertos y hoteles, ya puedes moverte con confianza.',
      medico:   'En hospitales en inglés, ya entiendes las instrucciones básicas.',
      personal: 'Estas palabras están en todas partes — y ahora las reconoces todas.',
    },
    ejercicios: [
      {
        id: 16, fase: 'Contenido nuevo', tipo: 'explicacion',
        titulo: 'Señales importantes en inglés',
        contenido: [
          { es: '🛑 Alto / Pare',   en: 'STOP',    pronuncia: 'stop' },
          { es: '🚪 Abierto',       en: 'OPEN',    pronuncia: 'O-pen' },
          { es: '🔒 Cerrado',       en: 'CLOSED',  pronuncia: 'CLOZD' },
          { es: '🚪 Empuje',        en: 'PUSH',    pronuncia: 'push' },
          { es: '🚪 Jale',          en: 'PULL',    pronuncia: 'pul' },
          { es: '🚶 Salida',        en: 'EXIT',    pronuncia: 'EK-sit' },
          { es: '⚠️ Precaución',    en: 'CAUTION', pronuncia: 'KAW-shon' },
          { es: '⏳ Espere',        en: 'WAIT',    pronuncia: 'weit' },
        ],
        nota: '💡 EXIT es la palabra más importante en un edificio — siempre busca esta señal en emergencias.',
      },
      { id: 17, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: 'Ves una señal que dice "PUSH" en una puerta. ¿Qué haces?', opciones: ['Jalar la puerta', 'Empujar la puerta', 'Esperar', 'Buscar otra entrada'], correcta: 'Empujar la puerta', ayuda: '"PUSH" = empujar. "PULL" = jalar.' },
      { id: 18, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: 'Hay una emergencia. ¿Qué señal buscas?', opciones: ['OPEN', 'WAIT', 'EXIT', 'CAUTION'], correcta: 'EXIT', ayuda: '"EXIT" = salida. Siempre busca esta señal en emergencias.' },
      { id: 19, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: 'La tienda tiene una señal que dice "CLOSED". ¿Qué significa?', opciones: ['Está abierta', 'Está cerrada', 'Está en oferta', 'Es de paso'], correcta: 'Está cerrada', ayuda: '"CLOSED" = cerrado. Lo opuesto es "OPEN" = abierto.' },
      { id: 20, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: 'El doctor te dice "WAIT HERE". ¿Qué debes hacer?', opciones: ['Salir del cuarto', 'Sentarte y esperar ahí', 'Buscar a alguien', 'Ir al baño'], correcta: 'Sentarte y esperar ahí', ayuda: '"WAIT" = esperar. "HERE" = aquí.' },
    ],
  },
  {
    id: 'bloque0_modulo5',
    numero: '0.5',
    titulo: 'Días y tiempo',
    objetivo: 'Entender y comunicar días de la semana, hoy/mañana y horas básicas',
    logros: ['Monday, Tuesday... Sunday', 'Today / Tomorrow / Yesterday', "What time? / At ___ o'clock"],
    siguiente: '¡Completaste el Bloque 0! Pronto: presentarte con más detalle en inglés',
    mensajesFinal: {
      familia:  'Ahora puedes coordinar una llamada con tu familia en inglés.',
      trabajo:  'Ya puedes entender y agendar reuniones o citas en inglés.',
      viajes:   'Reservar hoteles y transporte en inglés ya no es un problema.',
      medico:   'Agendar citas médicas en inglés — ya puedes hacerlo.',
      personal: 'Completaste el Bloque 0. Eso es un logro real que pocos alcanzan.',
    },
    ejercicios: [
      {
        id: 21, fase: 'Contenido nuevo', tipo: 'explicacion',
        titulo: 'Los días de la semana',
        contenido: [
          { es: 'Lunes / Martes',     en: 'Monday / Tuesday',     pronuncia: 'MON-dei / TYUS-dei' },
          { es: 'Miércoles / Jueves', en: 'Wednesday / Thursday', pronuncia: 'WENS-dei / THURS-dei' },
          { es: 'Viernes / Sábado',   en: 'Friday / Saturday',    pronuncia: 'FRAI-dei / SAT-ur-dei' },
          { es: 'Domingo',            en: 'Sunday',               pronuncia: 'SUN-dei' },
          { es: 'Hoy / Mañana / Ayer', en: 'Today / Tomorrow / Yesterday', pronuncia: 'tu-DEI / tu-MOR-o / YES-ter-dei' },
        ],
        nota: '💡 Todos los días terminan en -day. Wednesday se pronuncia "WENS-dei".',
      },
      { id: 22, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: '¿Cómo se dice "miércoles" en inglés?', opciones: ['Thursday', 'Tuesday', 'Wednesday', 'Friday'], correcta: 'Wednesday', ayuda: 'Wednesday = miércoles. Se pronuncia "WENS-dei".' },
      { id: 23, fase: 'Práctica guiada', tipo: 'seleccion', pregunta: 'El doctor dice: "Your appointment is tomorrow." ¿Cuándo es tu cita?', opciones: ['Hoy', 'Mañana', 'La próxima semana', 'Ayer'], correcta: 'Mañana', ayuda: '"Tomorrow" = mañana. "Today" = hoy. "Yesterday" = ayer.' },
      { id: 24, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: "Tu cita es 'on Friday at 3 o'clock'. ¿Cuándo es?", opciones: ['El jueves a las 3', 'El viernes a las 3', 'El sábado a las 3', 'El lunes a las 3'], correcta: 'El viernes a las 3', ayuda: '"Friday" = viernes. "At 3 o\'clock" = a las 3.' },
      { id: 25, fase: 'Práctica independiente', tipo: 'seleccion', pregunta: 'Alguien te pregunta: "What day is today?" ¿Qué te están preguntando?', opciones: ['¿Cómo estás hoy?', '¿Qué día es hoy?', '¿Tienes planes hoy?', '¿Trabajas hoy?'], correcta: '¿Qué día es hoy?', ayuda: '"What day" = qué día. "Today" = hoy.' },
    ],
  },
]

export function getModulo(id) {
  return BLOQUE0.find(m => m.id === id) || null
}

export function getSiguienteModulo(idActual) {
  const idx = BLOQUE0.findIndex(m => m.id === idActual)
  return idx >= 0 && idx < BLOQUE0.length - 1 ? BLOQUE0[idx + 1] : null
}

export const IDS_BLOQUE0 = BLOQUE0.map(m => m.id)

export const REVISION_MAP = {
  'bloque0_modulo1_ej2': { pregunta: '¿Cómo se dice "Buenos días" en inglés?', opciones: ['Good night', 'Good morning', 'Good afternoon', 'Hello'], respuesta_correcta: 'Good morning', ayuda: '"Morning" = mañana.' },
  'bloque0_modulo1_ej3': { pregunta: 'Son las 3pm. ¿Cómo saludas en inglés?', opciones: ['Good morning', 'Good evening', 'Good afternoon', 'Hi'], respuesta_correcta: 'Good afternoon', ayuda: '"Afternoon" = tarde.' },
  'bloque0_modulo1_ej4': { pregunta: 'Son las 8pm. ¿Cómo saludas?', opciones: ['Good morning', 'Good afternoon', 'Good evening', 'Goodbye'], respuesta_correcta: 'Good evening', ayuda: '"Evening" = noche.' },
  'bloque0_modulo1_ej5': { pregunta: '¿Cuál es el saludo más casual?', opciones: ['Good morning', 'Hello', 'Hi', 'Good afternoon'], respuesta_correcta: 'Hi', ayuda: '"Hi" es el más informal.' },
  'bloque0_modulo2_ej7': { pregunta: '¿Cómo se dice "siete"?', opciones: ['six', 'eight', 'seven', 'seventeen'], respuesta_correcta: 'seven', ayuda: 'Seven = 7.' },
  'bloque0_modulo2_ej8': { pregunta: '"Fifteen" en español es:', opciones: ['5', '50', '15', '14'], respuesta_correcta: '15', ayuda: 'Fifteen = quince.' },
  'bloque0_modulo2_ej9': { pregunta: '"How old are you?" significa:', opciones: ['¿Cómo te llamas?', '¿Cuántos años tienes?', '¿Dónde vives?', '¿Cómo estás?'], respuesta_correcta: '¿Cuántos años tienes?', ayuda: '"How old" = cuántos años.' },
  'bloque0_modulo2_ej10': { pregunta: '¿Cómo se dice "Tengo 65 años"?', opciones: ['I have 65 years', 'I am 65 years old', 'My age is 65', 'I years 65'], respuesta_correcta: 'I am 65 years old', ayuda: '"I am ___ years old", no "I have".' },
  'bloque0_modulo3_ej12': { pregunta: 'Necesitas medicina. ¿Qué dices?', opciones: ['How much medicine?', 'I need medicine, please', 'Where is medicine?', 'Thank you medicine'], respuesta_correcta: 'I need medicine, please', ayuda: '"I need" = necesito.' },
  'bloque0_modulo3_ej13': { pregunta: '¿Cómo preguntas el precio?', opciones: ['Where is it?', 'I need this', 'How much?', 'Thank you'], respuesta_correcta: 'How much?', ayuda: '"How much?" = ¿cuánto cuesta?' },
  'bloque0_modulo3_ej14': { pregunta: 'Buscas el baño. ¿Qué dices?', opciones: ['I need bathroom', 'How much is the bathroom?', 'Where is the bathroom, please?', 'Thank you bathroom'], respuesta_correcta: 'Where is the bathroom, please?', ayuda: '"Where is" = ¿dónde está?' },
  'bloque0_modulo3_ej15': { pregunta: 'Alguien te ayuda. ¿Qué dices?', opciones: ['How much?', 'I need more', 'Where is it?', 'Thank you'], respuesta_correcta: 'Thank you', ayuda: '"Thank you" = gracias.' },
  'bloque0_modulo4_ej17': { pregunta: 'Ves "PUSH" en una puerta. ¿Qué haces?', opciones: ['Jalar', 'Empujar', 'Esperar', 'Buscar otra puerta'], respuesta_correcta: 'Empujar', ayuda: '"PUSH" = empujar.' },
  'bloque0_modulo4_ej18': { pregunta: '¿Qué señal buscas en emergencia?', opciones: ['OPEN', 'WAIT', 'EXIT', 'CAUTION'], respuesta_correcta: 'EXIT', ayuda: '"EXIT" = salida.' },
  'bloque0_modulo4_ej19': { pregunta: '"CLOSED" significa:', opciones: ['Abierto', 'Cerrado', 'En oferta', 'Entrada'], respuesta_correcta: 'Cerrado', ayuda: '"CLOSED" = cerrado.' },
  'bloque0_modulo4_ej20': { pregunta: 'El doctor dice "WAIT HERE". ¿Qué haces?', opciones: ['Salir', 'Esperar ahí', 'Buscar a alguien', 'Ir al baño'], respuesta_correcta: 'Esperar ahí', ayuda: '"WAIT" = esperar.' },
  'bloque0_modulo5_ej22': { pregunta: '¿Cómo se dice "miércoles"?', opciones: ['Thursday', 'Tuesday', 'Wednesday', 'Friday'], respuesta_correcta: 'Wednesday', ayuda: 'Wednesday = miércoles.' },
  'bloque0_modulo5_ej23': { pregunta: '"Tomorrow" significa:', opciones: ['Hoy', 'Mañana', 'La próxima semana', 'Ayer'], respuesta_correcta: 'Mañana', ayuda: '"Tomorrow" = mañana.' },
  'bloque0_modulo5_ej24': { pregunta: '"On Friday at 3 o\'clock" es:', opciones: ['El jueves a las 3', 'El viernes a las 3', 'El sábado a las 3', 'El lunes a las 3'], respuesta_correcta: 'El viernes a las 3', ayuda: '"Friday" = viernes.' },
  'bloque0_modulo5_ej25': { pregunta: '"What day is today?" pregunta:', opciones: ['¿Cómo estás?', '¿Qué día es hoy?', '¿Tienes planes?', '¿Trabajas hoy?'], respuesta_correcta: '¿Qué día es hoy?', ayuda: '"What day" = qué día.' },
}

export function enriquecerItemSR(item) {
  const revision = REVISION_MAP[item.item_id]
  if (!revision) return null
  return { ...item, ...revision }
}