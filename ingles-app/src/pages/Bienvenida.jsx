import { useState } from 'react'

const pasos = [
  {
    icono: '👋',
    titulo: 'Bienvenido a tu clase de inglés',
    texto: 'Aprende inglés a tu ritmo, sin presión y en español. Sesiones de 10 minutos que puedes hacer cuando quieras.',
    boton: 'Siguiente',
  },
  {
    icono: '🕐',
    titulo: 'Solo 10 minutos al día',
    texto: 'No necesitas mucho tiempo. Con practicar un poquito cada día vas a ver resultados reales en pocas semanas.',
    boton: 'Siguiente',
  },
  {
    icono: '🤝',
    titulo: 'Sin exámenes, sin presión',
    texto: 'Aquí no hay calificaciones ni errores malos. Todo lo que hagas está bien — estamos aprendiendo juntos.',
    boton: 'Empezar',
  },
]

export default function Bienvenida({ irA }) {
  const [paso, setPaso] = useState(0)

  const siguiente = () => {
    if (paso < pasos.length - 1) {
      setPaso(paso + 1)
    } else {
      irA('diagnostico')
    }
  }

  const actual = pasos[paso]

  return (
    <div className="pagina aparecer">
      <div className="pagina-header">
        <div className="barra-progreso">
          <div
            className="barra-progreso-fill"
            style={{ width: `${((paso + 1) / pasos.length) * 100}%` }}
          />
        </div>
        <p style={{ marginTop: 10, fontSize: '0.85rem', color: 'var(--texto-suave)', textAlign: 'right' }}>
          {paso + 1} de {pasos.length}
        </p>
      </div>

      <div className="pagina-contenido" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <span className="icono-grande" key={paso} style={{ animation: 'aparecer 0.3s ease' }}>
          {actual.icono}
        </span>
        <h1 style={{ marginBottom: 16 }}>{actual.titulo}</h1>
        <p style={{ fontSize: '1.1rem' }}>{actual.texto}</p>

        {paso === 2 && (
          <div className="tarjeta-verde aparecer" style={{ marginTop: 28 }}>
            <p style={{ color: 'var(--verde)', fontWeight: 600 }}>
              📱 Funciona en tu teléfono, en tu computadora, o en cualquier dispositivo que uses.
            </p>
          </div>
        )}
      </div>

      <div className="pagina-footer">
        <button className="btn-principal" onClick={siguiente}>
          {actual.boton} →
        </button>
        {paso > 0 && (
          <button className="btn-secundario" onClick={() => setPaso(paso - 1)}>
            ← Regresar
          </button>
        )}
      </div>
    </div>
  )
}
