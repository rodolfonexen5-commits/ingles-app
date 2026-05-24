import { useState } from 'react'
import { supabase } from '../supabase'

const preguntas = [
  {
    id: 'motivacion',
    texto: '¿Por qué quieres aprender inglés?',
    subtexto: 'No hay respuesta mala. Cualquier razón es válida.',
    opciones: [
      { valor: 'familia',  etiqueta: '👨‍👩‍👧 Para comunicarme con mi familia' },
      { valor: 'trabajo',  etiqueta: '💼 Para mi trabajo' },
      { valor: 'viajes',   etiqueta: '✈️ Para viajar' },
      { valor: 'medico',   etiqueta: '🏥 Para entenderme con médicos' },
      { valor: 'personal', etiqueta: '⭐ Por superación personal' },
    ],
  },
  {
    id: 'tiempo',
    texto: '¿Cuánto tiempo tienes para practicar cada día?',
    subtexto: 'Sé honesto/a — lo usamos para planear tus sesiones.',
    opciones: [
      { valor: '5',   etiqueta: '⏱ Unos 5 minutos' },
      { valor: '10',  etiqueta: '🕐 Unos 10 minutos' },
      { valor: '20',  etiqueta: '🕑 Unos 20 minutos' },
      { valor: 'mas', etiqueta: '🕒 Más de 20 minutos' },
    ],
  },
  {
    id: 'experiencia',
    texto: '¿Alguna vez estudiaste inglés antes?',
    subtexto: 'Esto nos ayuda a saber por dónde empezar contigo.',
    opciones: [
      { valor: 'nunca',   etiqueta: '❌ Nunca he estudiado inglés' },
      { valor: 'escuela', etiqueta: '🏫 Un poco en la escuela, hace mucho' },
      { valor: 'algo',    etiqueta: '📚 Sé algunas palabras y frases' },
      { valor: 'basico',  etiqueta: '💬 Puedo tener conversaciones muy básicas' },
    ],
  },
  {
    id: 'dificultad',
    texto: '¿Qué es lo que más te cuesta trabajo en inglés?',
    subtexto: 'O lo que más te gustaría mejorar.',
    opciones: [
      { valor: 'entender', etiqueta: '👂 Entender cuando alguien habla en inglés' },
      { valor: 'hablar',   etiqueta: '🗣 Atreverme a hablar en inglés' },
      { valor: 'leer',     etiqueta: '📖 Leer textos en inglés' },
      { valor: 'todo',     etiqueta: '🌀 Todo me cuesta trabajo igual' },
    ],
  },
]

export default function Diagnostico({ irA }) {
  const [preguntaActual, setPreguntaActual] = useState(0)
  const [respuestas, setRespuestas] = useState({})
  const [elegido, setElegido] = useState(null)
  const [terminado, setTerminado] = useState(false)
  const [guardando, setGuardando] = useState(false)

  const pregunta = preguntas[preguntaActual]

  const siguiente = async () => {
    if (!elegido) return
    const nuevasRespuestas = { ...respuestas, [pregunta.id]: elegido }
    setRespuestas(nuevasRespuestas)
    setElegido(null)

    if (preguntaActual < preguntas.length - 1) {
      setPreguntaActual(preguntaActual + 1)
    } else {
      setTerminado(true)
      setGuardando(true)

      // Guardar usuario en Supabase
      const { data, error } = await supabase
        .from('usuarios')
        .insert([{
          motivacion:         nuevasRespuestas.motivacion,
          tiempo_disponible:  nuevasRespuestas.tiempo,
          experiencia:        nuevasRespuestas.experiencia,
          dificultad:         nuevasRespuestas.dificultad,
        }])
        .select()

      setGuardando(false)

      if (error) {
        console.error('Error guardando usuario:', error)
      }

      const usuarioId = data?.[0]?.id || null

      setTimeout(() => {
        irA('sesion', {
          diagnostico: nuevasRespuestas,
          usuarioId,
        })
      }, 2200)
    }
  }

  if (terminado) {
    return (
      <div className="pagina aparecer" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <span className="icono-grande">🎉</span>
        <h2 style={{ marginBottom: 12 }}>¡Listo! Ya sabemos por dónde empezar</h2>
        <p>{guardando ? 'Guardando tu perfil…' : 'Preparando tu primera lección personalizada…'}</p>
        <div style={{ marginTop: 32 }}>
          <div className="barra-progreso">
            <div className="barra-progreso-fill" style={{ width: '100%', transition: 'width 2s ease' }} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pagina aparecer">
      <div className="pagina-header">
        <span className="chip">Cuéntanos sobre ti</span>
        <div className="barra-progreso" style={{ marginTop: 14 }}>
          <div
            className="barra-progreso-fill"
            style={{ width: `${((preguntaActual + 1) / preguntas.length) * 100}%` }}
          />
        </div>
        <p style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--texto-suave)', textAlign: 'right' }}>
          Pregunta {preguntaActual + 1} de {preguntas.length}
        </p>
      </div>

      <div className="pagina-contenido aparecer" key={preguntaActual}>
        <h2 style={{ marginBottom: 8 }}>{pregunta.texto}</h2>
        <p style={{ marginBottom: 24, fontSize: '0.95rem' }}>{pregunta.subtexto}</p>
        <div className="opciones-lista">
          {pregunta.opciones.map((op) => (
            <button
              key={op.valor}
              className={`btn-opcion ${elegido === op.valor ? 'elegido' : ''}`}
              onClick={() => setElegido(op.valor)}
            >
              {op.etiqueta}
            </button>
          ))}
        </div>
      </div>

      <div className="pagina-footer">
        <button
          className="btn-principal"
          onClick={siguiente}
          disabled={!elegido}
          style={{ opacity: elegido ? 1 : 0.45 }}
        >
          {preguntaActual < preguntas.length - 1 ? 'Siguiente →' : 'Ver mi lección →'}
        </button>
      </div>
    </div>
  )
}
