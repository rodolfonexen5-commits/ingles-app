import { useState } from 'react'
import { supabase } from '../supabase'

// ─────────────────────────────────────────────────────────────────────────────
// Diagnostico2.jsx
// Diagnóstico inicial — Fases A y B del diseño pedagógico:
//   Fase A: contexto y motivación (4 preguntas)
//   Fase B: nivel lingüístico real (3 ejercicios cortos)
//
// Al terminar guarda en Supabase tabla 'usuarios' y navega a la sesión
// con el moduloActual correcto según el nivel detectado.
// ─────────────────────────────────────────────────────────────────────────────

// ── Fase A: preguntas de contexto ──
const preguntasContexto = [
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

// ── Fase B: nivel lingüístico real (3 preguntas rápidas) ──
// Sirve para estimar el punto de partida con evidencia real
const preguntasNivel = [
  {
    id: 'nivel_1',
    texto: '¿Sabes qué significa esta palabra en inglés?',
    palabra: 'WATER',
    opciones: ['Agua', 'Fuego', 'Tierra', 'No sé'],
    correcta: 'Agua',
    puntos: 1,
  },
  {
    id: 'nivel_2',
    texto: '¿Cuál de estas frases significa "Buenos días"?',
    opciones: ['Good night', 'Good morning', 'Good afternoon', 'No sé'],
    correcta: 'Good morning',
    puntos: 1,
  },
  {
    id: 'nivel_3',
    texto: '¿Cómo se dice "Necesito ayuda" en inglés?',
    opciones: ['I want help', 'I need help', 'Help I need', 'No sé'],
    correcta: 'I need help',
    puntos: 2,
  },
]

// Determina el módulo de inicio según la experiencia declarada y el nivel real
function determinarModuloInicial(respuestasContexto, puntajeNivel) {
  const experiencia = respuestasContexto.experiencia

  // Si nunca estudió o puntaje muy bajo → desde el principio
  if (experiencia === 'nunca' || puntajeNivel === 0) {
    return 'bloque0_modulo1'
  }
  // Si tiene base escolar y puntaje medio → módulo 1 igualmente (refuerzo)
  if (experiencia === 'escuela' || puntajeNivel <= 2) {
    return 'bloque0_modulo1'
  }
  // Si sabe algo y puntaje alto → puede empezar en módulo 2
  if ((experiencia === 'algo' || experiencia === 'basico') && puntajeNivel >= 3) {
    return 'bloque0_modulo2'
  }
  return 'bloque0_modulo1'
}

export default function Diagnostico({ irA, authUserId = null }) {
  // Fase A: contexto
  const [etapa, setEtapa]                   = useState('contexto') // contexto | nivel | procesando
  const [preguntaActual, setPreguntaActual] = useState(0)
  const [respuestas, setRespuestas]         = useState({})
  const [elegido, setElegido]               = useState(null)

  // Fase B: nivel
  const [preguntaNivel, setPreguntaNivel]   = useState(0)
  const [respuestasNivel, setRespuestasNivel] = useState([])
  const [elegidoNivel, setElegidoNivel]     = useState(null)
  const [mostrarFeedbackNivel, setMostrarFeedbackNivel] = useState(false)

  const pregunta     = preguntasContexto[preguntaActual]
  const preguntaN    = preguntasNivel[preguntaNivel]
  const totalContexto = preguntasContexto.length
  const totalNivel    = preguntasNivel.length

  // ── Progreso visual combinado ──
  const progresoTotal = etapa === 'contexto'
    ? Math.round(((preguntaActual + 1) / (totalContexto + totalNivel)) * 100)
    : Math.round(((totalContexto + preguntaNivel + 1) / (totalContexto + totalNivel)) * 100)

  // ── Fase A: avanzar por preguntas de contexto ──
  const siguienteContexto = () => {
    if (!elegido) return
    const nuevas = { ...respuestas, [pregunta.id]: elegido }
    setRespuestas(nuevas)
    setElegido(null)

    if (preguntaActual < totalContexto - 1) {
      setPreguntaActual(preguntaActual + 1)
    } else {
      // Terminó el contexto → pasar a nivel
      setEtapa('nivel')
    }
  }

  // ── Fase B: responder preguntas de nivel ──
  const elegirNivel = (opcion) => {
    if (mostrarFeedbackNivel) return
    setElegidoNivel(opcion)
    setMostrarFeedbackNivel(true)
  }

  const siguienteNivel = async () => {
    const correcta = elegidoNivel === preguntaN.correcta
    const nuevas   = [...respuestasNivel, { id: preguntaN.id, correcto: correcta, puntos: correcta ? preguntaN.puntos : 0 }]
    setRespuestasNivel(nuevas)
    setElegidoNivel(null)
    setMostrarFeedbackNivel(false)

    if (preguntaNivel < totalNivel - 1) {
      setPreguntaNivel(preguntaNivel + 1)
    } else {
      // Terminó el nivel → guardar y navegar
      await finalizarDiagnostico(respuestas, nuevas)
    }
  }

  // ── Guardar y navegar ──
  const finalizarDiagnostico = async (ctx, nivel) => {
    setEtapa('procesando')

    const puntajeNivel  = nivel.reduce((sum, r) => sum + (r.correcto ? r.puntos : 0), 0)
    const moduloInicial = determinarModuloInicial(ctx, puntajeNivel)

    const { data, error } = await supabase
      .from('usuarios')
      .insert([{
        motivacion:        ctx.motivacion,
        tiempo_disponible: ctx.tiempo,
        experiencia:       ctx.experiencia,
        dificultad:        ctx.dificultad,
        nivel_inicial:     puntajeNivel >= 3 ? 'a1' : 'pre_a1',
        modulo_actual:     moduloInicial,
        // Vincular con Supabase Auth si el usuario está autenticado
        auth_user_id:      authUserId || null,
      }])
      .select()

    if (error) console.error('Error guardando usuario:', error)

    const usuarioId = data?.[0]?.id || null

    setTimeout(() => {
      irA('sesion', {
        diagnostico:  ctx,
        usuarioId,
        moduloActual: moduloInicial,
      })
    }, 1800)
  }

  // ════════════════════════════════════════════
  // PANTALLA: PROCESANDO
  // ════════════════════════════════════════════
  if (etapa === 'procesando') {
    return (
      <div className="pagina aparecer" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <span className="icono-grande">🎉</span>
        <h2 style={{ marginBottom: 12 }}>¡Listo! Ya sabemos por dónde empezar</h2>
        <p>Preparando tu primera lección personalizada…</p>
        <div style={{ marginTop: 32 }}>
          <div className="barra-progreso">
            <div className="barra-progreso-fill" style={{ width: '100%', transition: 'width 1.6s ease' }} />
          </div>
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════
  // PANTALLA: FASE B — NIVEL LINGÜÍSTICO
  // ════════════════════════════════════════════
  if (etapa === 'nivel') {
    const esCorrecta = elegidoNivel === preguntaN.correcta

    return (
      <div className="pagina aparecer">
        <div className="pagina-header">
          <span className="chip">Cuéntanos sobre ti</span>
          <div className="barra-progreso" style={{ marginTop: 14 }}>
            <div className="barra-progreso-fill" style={{ width: `${progresoTotal}%` }} />
          </div>
          <p style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--texto-suave)', textAlign: 'right' }}>
            Pregunta {totalContexto + preguntaNivel + 1} de {totalContexto + totalNivel}
          </p>
        </div>

        <div className="pagina-contenido aparecer" key={`nivel_${preguntaNivel}`}>
          {/* Introducción solo en la primera pregunta de nivel */}
          {preguntaNivel === 0 && (
            <div className="tarjeta-verde" style={{ marginBottom: 20 }}>
              <p style={{ color: 'var(--verde)', fontSize: '0.95rem', fontWeight: 600 }}>
                💡 Ahora unas preguntas rápidas de inglés. Son solo para saber por dónde empezar — no hay calificación.
              </p>
            </div>
          )}

          <h2 style={{ marginBottom: 8 }}>{preguntaN.texto}</h2>

          {preguntaN.palabra && (
            <div style={{ textAlign: 'center', margin: '16px 0 24px' }}>
              <span style={{
                fontSize: '2.2rem',
                fontWeight: 700,
                color: 'var(--cafe)',
                letterSpacing: '0.05em',
                fontFamily: 'Fraunces, serif',
              }}>
                {preguntaN.palabra}
              </span>
            </div>
          )}

          {!preguntaN.palabra && (
            <p style={{ marginBottom: 24, fontSize: '0.9rem', color: 'var(--texto-suave)' }}>
              Elige la respuesta que crees correcta. Si no sabes, elige "No sé".
            </p>
          )}

          <div className="opciones-lista">
            {preguntaN.opciones.map((op) => {
              let estilo = {}
              if (mostrarFeedbackNivel) {
                if (op === preguntaN.correcta) {
                  estilo = { borderColor: 'var(--verde-claro)', background: '#EAF4EE', fontWeight: 700, color: 'var(--verde)' }
                } else if (op === elegidoNivel && !esCorrecta) {
                  estilo = { borderColor: 'var(--dorado)', background: '#FDF3DC', color: '#7A4F0A' }
                }
              }
              return (
                <button
                  key={op}
                  className={`btn-opcion ${elegidoNivel === op && !mostrarFeedbackNivel ? 'elegido' : ''}`}
                  style={estilo}
                  onClick={() => elegirNivel(op)}
                  disabled={mostrarFeedbackNivel}
                >
                  {op}
                </button>
              )
            })}
          </div>

          {mostrarFeedbackNivel && (
            <div className={esCorrecta ? 'feedback-correcto aparecer' : 'feedback-incorrecto aparecer'}>
              <span style={{ fontSize: '1.2rem' }}>{esCorrecta ? '✅' : '💡'}</span>
              <span>
                {esCorrecta
                  ? '¡Correcto!'
                  : <>La respuesta es <strong>{preguntaN.correcta}</strong>.</>
                }
              </span>
            </div>
          )}
        </div>

        <div className="pagina-footer">
          {mostrarFeedbackNivel && (
            <button className="btn-principal aparecer" onClick={siguienteNivel}>
              {preguntaNivel < totalNivel - 1 ? 'Siguiente →' : 'Ver mi lección →'}
            </button>
          )}
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════
  // PANTALLA: FASE A — CONTEXTO Y MOTIVACIÓN
  // ════════════════════════════════════════════
  return (
    <div className="pagina aparecer">
      <div className="pagina-header">
        <span className="chip">Cuéntanos sobre ti</span>
        <div className="barra-progreso" style={{ marginTop: 14 }}>
          <div className="barra-progreso-fill" style={{ width: `${progresoTotal}%` }} />
        </div>
        <p style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--texto-suave)', textAlign: 'right' }}>
          Pregunta {preguntaActual + 1} de {totalContexto + totalNivel}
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
          onClick={siguienteContexto}
          disabled={!elegido}
          style={{ opacity: elegido ? 1 : 0.45 }}
        >
          {preguntaActual < totalContexto - 1 ? 'Siguiente →' : 'Unas preguntas rápidas de inglés →'}
        </button>
      </div>
    </div>
  )
}
