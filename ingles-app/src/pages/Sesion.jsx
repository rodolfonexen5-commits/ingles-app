import { useState } from 'react'
import { supabase } from '../supabase'

const ejercicios = [
  {
    id: 1,
    fase: 'Contenido nuevo',
    tipo: 'explicacion',
    titulo: 'Cómo saludar en inglés',
    contenido: [
      { es: '🌅 Buenos días',   en: 'Good morning',   pronuncia: 'GOOD MOR-ning' },
      { es: '☀️ Buenas tardes', en: 'Good afternoon', pronuncia: 'GOOD AF-ter-noon' },
      { es: '🌙 Buenas noches', en: 'Good evening',   pronuncia: 'GOOD IVE-ning' },
      { es: '😊 Hola',          en: 'Hello / Hi',     pronuncia: 'HE-llo / Jai' },
    ],
    nota: '💡 "Hi" es más informal, como decir "Qué onda" en lugar de "Hola".',
  },
  {
    id: 2,
    fase: 'Práctica guiada',
    tipo: 'seleccion',
    pregunta: '"Good morning" significa:',
    opciones: ['Buenas noches', 'Buenos días', 'Buenas tardes', 'Hola'],
    correcta: 'Buenos días',
    ayuda: 'Recuerda: "morning" = mañana en inglés.',
  },
  {
    id: 3,
    fase: 'Práctica guiada',
    tipo: 'seleccion',
    pregunta: 'Son las 3 de la tarde. ¿Cómo saludas en inglés?',
    opciones: ['Good morning', 'Good evening', 'Good afternoon', 'Hi'],
    correcta: 'Good afternoon',
    ayuda: '"Afternoon" significa "tarde" — de mediodía en adelante.',
  },
  {
    id: 4,
    fase: 'Práctica independiente',
    tipo: 'seleccion',
    pregunta: 'Tu vecino que habla inglés llega a las 8 de la noche. ¿Qué le dices?',
    opciones: ['Good morning', 'Good afternoon', 'Good evening', 'Goodbye'],
    correcta: 'Good evening',
    ayuda: '"Evening" es la tarde-noche, después de las 6pm aproximadamente.',
  },
  {
    id: 5,
    fase: 'Práctica independiente',
    tipo: 'seleccion',
    pregunta: 'Tu amigo te manda un mensaje por WhatsApp. ¿Cuál es el saludo más casual?',
    opciones: ['Good morning', 'Good afternoon', 'Hello', 'Hi'],
    correcta: 'Hi',
    ayuda: '"Hi" es el saludo más informal y amigable, perfecto para mensajes.',
  },
]

const TOTAL = ejercicios.length

export default function Sesion({ irA, perfil }) {
  const [indice, setIndice] = useState(0)
  const [respuesta, setRespuesta] = useState(null)
  const [mostrarFeedback, setMostrarFeedback] = useState(false)
  const [correctas, setCorrectas] = useState(0)
  const [terminado, setTerminado] = useState(false)

  const ejercicio = ejercicios[indice]
  const progreso = Math.round((indice / TOTAL) * 100)
  const usuarioId = perfil?.usuarioId || null

  const guardarProgreso = async (ejercicioId, correcto) => {
    if (!usuarioId) return
    await supabase.from('progreso').insert([{
      usuario_id:   usuarioId,
      modulo:       'bloque0_modulo1',
      ejercicio_id: ejercicioId,
      correcto,
    }])
  }

  const guardarSesion = async (completada) => {
    if (!usuarioId) return
    await supabase.from('sesiones').insert([{
      usuario_id: usuarioId,
      modulo:     'bloque0_modulo1',
      completada,
    }])
  }

  const elegir = async (opcion) => {
    if (mostrarFeedback) return
    setRespuesta(opcion)
    setMostrarFeedback(true)
    const correcto = opcion === ejercicio.correcta
    if (correcto) setCorrectas(c => c + 1)
    await guardarProgreso(ejercicio.id, correcto)
  }

  const siguiente = async () => {
    setRespuesta(null)
    setMostrarFeedback(false)
    if (indice < TOTAL - 1) {
      setIndice(indice + 1)
    } else {
      await guardarSesion(true)
      setTerminado(true)
    }
  }

  const saltar = () => {
    setRespuesta(null)
    setMostrarFeedback(false)
    if (indice < TOTAL - 1) setIndice(indice + 1)
    else setTerminado(true)
  }

  /* ── Pantalla de cierre ── */
  if (terminado) {
    const motivacion = perfil?.diagnostico?.motivacion || 'personal'
    const mensajeFinal = {
      familia:  'La próxima vez que hables con alguien de tu familia en inglés, ya puedes saludarlos.',
      trabajo:  'Si hoy tienes contacto con alguien en inglés, ya sabes cómo saludar correctamente.',
      viajes:   'En tu próximo viaje, ya puedes saludar a cualquier persona en inglés.',
      medico:   'Si vas al doctor y hay alguien que habla inglés, ya puedes saludarle.',
      personal: 'Ya tienes tu primer logro en inglés. Eso es real y nadie te lo quita.',
    }

    return (
      <div className="pagina aparecer" style={{ textAlign: 'center' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <span className="icono-grande">🎊</span>
          <h1 style={{ marginBottom: 12 }}>¡Completaste tu primera lección!</h1>

          <div className="tarjeta" style={{ marginTop: 24, textAlign: 'left', width: '100%' }}>
            <p style={{ marginBottom: 8, fontWeight: 700, color: 'var(--cafe)' }}>Hoy aprendiste a decir:</p>
            {['Good morning', 'Good afternoon', 'Good evening', 'Hello / Hi'].map(f => (
              <p key={f} style={{ padding: '6px 0', borderBottom: '1px solid var(--crema-oscura)', fontSize: '1.05rem', color: 'var(--texto)', fontWeight: 600 }}>
                ✓ {f}
              </p>
            ))}
          </div>

          <div className="tarjeta-verde" style={{ width: '100%', marginTop: 8 }}>
            <p style={{ color: 'var(--verde)', fontWeight: 600, fontSize: '1rem' }}>
              💚 {mensajeFinal[motivacion]}
            </p>
          </div>

          {correctas >= 3 && (
            <div style={{ marginTop: 16 }}>
              <span className="chip chip-dorado">⭐ {correctas} de {TOTAL - 1} ejercicios correctos</span>
            </div>
          )}
        </div>

        <div className="pagina-footer">
          <p style={{ textAlign: 'center', fontSize: '0.9rem', marginBottom: 4 }}>
            En 2 días: cómo presentarte en inglés
          </p>
          <button className="btn-principal" onClick={() => irA('bienvenida')}>
            Volver al inicio
          </button>
        </div>
      </div>
    )
  }

  /* ── Pantalla de explicación ── */
  if (ejercicio.tipo === 'explicacion') {
    return (
      <div className="pagina aparecer">
        <div className="pagina-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="chip">{ejercicio.fase}</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--texto-suave)' }}>Módulo 0.1</span>
          </div>
          <div className="barra-progreso">
            <div className="barra-progreso-fill" style={{ width: `${progreso}%` }} />
          </div>
        </div>

        <div className="pagina-contenido">
          <h2 style={{ marginBottom: 20 }}>{ejercicio.titulo}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {ejercicio.contenido.map((item, i) => (
              <div
                key={i}
                className="tarjeta aparecer"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', animationDelay: `${i * 0.08}s` }}
              >
                <div>
                  <p style={{ color: 'var(--texto-suave)', fontSize: '0.9rem', marginBottom: 2 }}>{item.es}</p>
                  <p style={{ fontWeight: 700, fontSize: '1.15rem', color: 'var(--cafe)' }}>{item.en}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--texto-suave)', fontStyle: 'italic' }}>se dice:</p>
                  <p style={{ fontSize: '0.9rem', color: 'var(--cafe-claro)', fontWeight: 600 }}>{item.pronuncia}</p>
                </div>
              </div>
            ))}
          </div>
          {ejercicio.nota && (
            <div className="tarjeta-verde" style={{ marginTop: 16 }}>
              <p style={{ color: 'var(--verde)', fontSize: '0.95rem' }}>{ejercicio.nota}</p>
            </div>
          )}
        </div>

        <div className="pagina-footer">
          <button className="btn-principal" onClick={saltar}>
            ¡Entendido, practicar! →
          </button>
        </div>
      </div>
    )
  }

  /* ── Pantalla de ejercicio ── */
  return (
    <div className="pagina aparecer">
      <div className="pagina-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span className="chip">{ejercicio.fase}</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--texto-suave)' }}>{indice} de {TOTAL - 1}</span>
        </div>
        <div className="barra-progreso">
          <div className="barra-progreso-fill" style={{ width: `${progreso}%` }} />
        </div>
      </div>

      <div className="pagina-contenido aparecer" key={indice}>
        <div className="ejercicio-caja">
          <p className="ejercicio-pregunta">{ejercicio.pregunta}</p>
          <div className="opciones-lista">
            {ejercicio.opciones.map((op) => {
              let estilo = {}
              if (mostrarFeedback) {
                if (op === ejercicio.correcta) {
                  estilo = { borderColor: 'var(--verde-claro)', background: '#EAF4EE', fontWeight: 700, color: 'var(--verde)' }
                } else if (op === respuesta && op !== ejercicio.correcta) {
                  estilo = { borderColor: 'var(--dorado)', background: '#FDF3DC', color: '#7A4F0A' }
                }
              }
              return (
                <button
                  key={op}
                  className={`btn-opcion ${respuesta === op && !mostrarFeedback ? 'elegido' : ''}`}
                  style={estilo}
                  onClick={() => elegir(op)}
                  disabled={mostrarFeedback}
                >
                  {op}
                </button>
              )
            })}
          </div>
        </div>

        {mostrarFeedback && respuesta === ejercicio.correcta && (
          <div className="feedback-correcto aparecer">
            <span style={{ fontSize: '1.3rem' }}>✅</span>
            <span>¡Correcto! Muy bien.</span>
          </div>
        )}

        {mostrarFeedback && respuesta !== ejercicio.correcta && (
          <div className="feedback-incorrecto aparecer">
            <span style={{ fontSize: '1.2rem', marginTop: 2 }}>💡</span>
            <span>La respuesta es <strong>{ejercicio.correcta}</strong>. {ejercicio.ayuda}</span>
          </div>
        )}
      </div>

      <div className="pagina-footer">
        {mostrarFeedback && (
          <button className="btn-principal aparecer" onClick={siguiente}>
            {indice < TOTAL - 1 ? 'Siguiente →' : 'Ver mi resultado →'}
          </button>
        )}
      </div>
    </div>
  )
}
