import { useState } from 'react'

const pasos = [
  {
    id: 'boton',
    icono: '👆',
    titulo: 'Primero, vamos a practicar cómo usar la app',
    instruccion: 'Toca el botón grande de abajo para continuar. Así es como avanzas en cada lección.',
    accion: 'Toca aquí para practicar →',
    confirmacion: '¡Perfecto! Así de fácil. Cada vez que termines algo, habrá un botón así para seguir.',
  },
  {
    id: 'opciones',
    icono: '☑️',
    titulo: 'En las lecciones vas a elegir respuestas',
    instruccion: 'Practica tocando UNA de estas opciones. No te preocupes — aquí no hay respuestas incorrectas todavía.',
    opciones: ['Opción A', 'Opción B', 'Opción C'],
    confirmacion: '¡Muy bien! Así es como vas a responder las preguntas — tocas la que crees que es correcta.',
  },
  {
    id: 'progreso',
    icono: '📊',
    titulo: 'Esta barrita te muestra cómo vas',
    instruccion: 'La barra de arriba se va llenando conforme avanzas en cada lección. Cuando llegue al final, ¡terminaste!',
    accion: 'Entendido, ¡empecemos! →',
    confirmacion: null,
    esUltimo: true,
  },
]

export default function OnboardingTech({ irA }) {
  const [pasoActual, setPasoActual] = useState(0)
  const [confirmado, setConfirmado] = useState(false)
  const [opcionElegida, setOpcionElegida] = useState(null)

  const paso = pasos[pasoActual]

  const confirmar = () => {
    if (paso.esUltimo) { irA('diagnostico'); return }
    setConfirmado(true)
  }

  const avanzar = () => {
    setConfirmado(false)
    setOpcionElegida(null)
    setPasoActual(pasoActual + 1)
  }

  const elegirOpcion = (op) => {
    setOpcionElegida(op)
    setTimeout(() => setConfirmado(true), 400)
  }

  const progreso = Math.round(((pasoActual + 1) / pasos.length) * 100)

  return (
    <div className="pagina aparecer">
      <div className="pagina-header">
        <span className="chip">Cómo usar la app</span>
        <div className="barra-progreso" style={{ marginTop: 14 }}>
          <div className="barra-progreso-fill" style={{ width: `${progreso}%` }} />
        </div>
        <p style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--texto-suave)', textAlign: 'right' }}>
          Paso {pasoActual + 1} de {pasos.length}
        </p>
      </div>

      <div className="pagina-contenido aparecer" key={pasoActual} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <span className="icono-grande">{paso.icono}</span>
        <h2 style={{ marginBottom: 12 }}>{paso.titulo}</h2>
        <p style={{ marginBottom: 28, fontSize: '1rem' }}>{paso.instruccion}</p>

        {paso.id === 'opciones' && !confirmado && (
          <div className="opciones-lista">
            {paso.opciones.map(op => (
              <button
                key={op}
                className={`btn-opcion ${opcionElegida === op ? 'elegido' : ''}`}
                onClick={() => elegirOpcion(op)}
              >
                {op}
              </button>
            ))}
          </div>
        )}

        {confirmado && paso.confirmacion && (
          <div className="tarjeta-verde aparecer">
            <p style={{ color: 'var(--verde)', fontWeight: 600, fontSize: '1rem' }}>
              ✅ {paso.confirmacion}
            </p>
          </div>
        )}

        {paso.id === 'progreso' && (
          <div className="tarjeta aparecer" style={{ marginTop: 8 }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--texto-suave)', marginBottom: 12 }}>
              Así se ve cuando vas a la mitad:
            </p>
            <div className="barra-progreso">
              <div className="barra-progreso-fill" style={{ width: '50%' }} />
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--texto-suave)', marginTop: 12 }}>
              Y así cuando casi terminas:
            </p>
            <div className="barra-progreso" style={{ marginTop: 8 }}>
              <div className="barra-progreso-fill" style={{ width: '85%' }} />
            </div>
          </div>
        )}
      </div>

      <div className="pagina-footer">
        {paso.id === 'boton' && !confirmado && (
          <button className="btn-principal" onClick={confirmar}>{paso.accion}</button>
        )}
        {paso.id === 'progreso' && (
          <button className="btn-principal" onClick={confirmar}>{paso.accion}</button>
        )}
        {confirmado && !paso.esUltimo && (
          <button className="btn-principal aparecer" onClick={avanzar}>Siguiente →</button>
        )}
      </div>
    </div>
  )
}