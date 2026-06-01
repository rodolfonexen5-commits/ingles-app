import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { BLOQUE0 } from '../data/bloque0'

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard.jsx — Pantalla principal del usuario autenticado
//
// Muestra:
//   1. Saludo personalizado con nombre y hora del día
//   2. Racha de días consecutivos
//   3. Módulo actual + botón de inicio de sesión
//   4. Progreso en el Bloque 0 (módulos completados)
//   5. Ítems de SR pendientes hoy (si hay)
//   6. Logros recientes
//
// PRINCIPIO PEDAGÓGICO:
//   El progreso se muestra en capacidades ("puedes decir 47 frases"),
//   no en puntos ni porcentajes abstractos.
// ─────────────────────────────────────────────────────────────────────────────

// Saludo según la hora del día — en español
function saludoPorHora(nombre) {
  const hora = new Date().getHours()
  const primerNombre = nombre?.split(' ')[0] || ''
  if (hora < 12) return `Buenos días${primerNombre ? ', ' + primerNombre : ''} 🌅`
  if (hora < 19) return `Buenas tardes${primerNombre ? ', ' + primerNombre : ''} ☀️`
  return `Buenas noches${primerNombre ? ', ' + primerNombre : ''} 🌙`
}

// Calcular racha de días consecutivos desde el array de sesiones
function calcularRacha(sesiones) {
  if (!sesiones || sesiones.length === 0) return 0

  // Obtener fechas únicas (solo la parte de la fecha, sin hora)
  const fechas = [...new Set(
    sesiones
      .filter(s => s.completada)
      .map(s => s.created_at?.split('T')[0])
      .filter(Boolean)
  )].sort().reverse()

  if (fechas.length === 0) return 0

  const hoy = new Date().toISOString().split('T')[0]
  const ayer = new Date(Date.now() - 86400000).toISOString().split('T')[0]

  // Si no practicó hoy ni ayer, la racha es 0
  if (fechas[0] !== hoy && fechas[0] !== ayer) return 0

  let racha = 1
  for (let i = 1; i < fechas.length; i++) {
    const diff = new Date(fechas[i - 1]) - new Date(fechas[i])
    if (diff === 86400000) { // exactamente 1 día de diferencia
      racha++
    } else {
      break
    }
  }
  return racha
}

// Módulos completados = módulos cuya última sesión fue completada
function calcularModulosCompletados(sesiones) {
  const completados = new Set(
    sesiones.filter(s => s.completada).map(s => s.modulo)
  )
  return completados.size
}

// Total de frases aprendidas según módulos completados
function calcularFrasesAprendidas(modulosCompletados) {
  return BLOQUE0
    .slice(0, modulosCompletados)
    .reduce((total, m) => total + m.logros.length, 0)
}

export default function Dashboard({ perfil, irA, onCerrarSesion }) {
  const [datos, setDatos]           = useState(null)
  const [cargando, setCargando]     = useState(true)
  const [pendientesSR, setPendientesSR] = useState(0)

  const usuarioId    = perfil?.usuarioId || perfil?.id
  const moduloActual = perfil?.moduloActual || 'bloque0_modulo1'
  const moduloInfo   = BLOQUE0.find(m => m.id === moduloActual)
  const nombreUsuario = perfil?.nombre || perfil?.user_metadata?.nombre_display || ''

  useEffect(() => {
    const cargar = async () => {
      if (!usuarioId) { setCargando(false); return }

      // Cargar sesiones y pendientes de SR en paralelo
      const [{ data: sesiones }, { count: srPendientes }] = await Promise.all([
        supabase
          .from('sesiones')
          .select('modulo, completada, created_at')
          .eq('usuario_id', usuarioId)
          .order('created_at', { ascending: false }),

        supabase
          .from('spaced_repetition')
          .select('id', { count: 'exact', head: true })
          .eq('usuario_id', usuarioId)
          .lte('siguiente_repaso', new Date().toISOString().split('T')[0]),
      ])

      const racha             = calcularRacha(sesiones || [])
      const modulosCompletados = calcularModulosCompletados(sesiones || [])
      const frases            = calcularFrasesAprendidas(modulosCompletados)
      const practicoHoy       = (sesiones || []).some(
        s => s.created_at?.startsWith(new Date().toISOString().split('T')[0])
      )

      setDatos({ racha, modulosCompletados, frases, practicoHoy })
      setPendientesSR(srPendientes || 0)
      setCargando(false)
    }
    cargar()
  }, [usuarioId])

  if (cargando) {
    return (
      <div className="pagina aparecer" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <span className="icono-grande">⏳</span>
        <p>Cargando tu progreso…</p>
      </div>
    )
  }

  const { racha, modulosCompletados, frases, practicoHoy } = datos || {}
  const bloqueTerminado = modulosCompletados >= BLOQUE0.length

  return (
    <div className="pagina aparecer" style={{ gap: 0 }}>

      {/* ── Header con saludo y cerrar sesión ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', marginBottom: 2 }}>
            {saludoPorHora(nombreUsuario)}
          </h2>
          <p style={{ fontSize: '0.85rem' }}>
            {practicoHoy ? '✅ Ya practicaste hoy' : '¡Es un buen momento para practicar!'}
          </p>
        </div>
        <button
          onClick={onCerrarSesion}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '0.8rem', color: 'var(--texto-suave)', padding: '6px 10px',
          }}
          aria-label="Cerrar sesión"
        >
          Salir
        </button>
      </div>

      <div className="pagina-contenido" style={{ gap: 16, display: 'flex', flexDirection: 'column' }}>

        {/* ── Racha de días ── */}
        <div className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px' }}>
          <div style={{ textAlign: 'center', minWidth: 60 }}>
            <div style={{ fontSize: '2.4rem', lineHeight: 1 }}>🔥</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--dorado)', lineHeight: 1.2 }}>
              {racha}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--texto-suave)' }}>
              {racha === 1 ? 'día' : 'días'}
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, color: 'var(--cafe)', marginBottom: 4 }}>
              {racha === 0 && 'Empieza tu racha hoy'}
              {racha === 1 && '¡Primer día! Vuelve mañana.'}
              {racha >= 2 && racha < 7 && `¡${racha} días seguidos!`}
              {racha >= 7 && racha < 30 && `¡${racha} días — estás en racha! 🌟`}
              {racha >= 30 && `¡${racha} días! Eso es dedicación real. ⭐`}
            </p>
            <p style={{ fontSize: '0.85rem' }}>
              {racha === 0
                ? 'Practicar un poquito cada día hace una gran diferencia.'
                : 'Cada día que practicas, tu inglés mejora — aunque sea poco.'}
            </p>
          </div>
        </div>

        {/* ── Módulo actual — el corazón del dashboard ── */}
        {!bloqueTerminado && moduloInfo && (
          <div style={{
            background: 'var(--cafe)',
            borderRadius: 'var(--radio-grande)',
            padding: '24px',
            color: 'var(--crema)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <span style={{
                fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.06em',
                textTransform: 'uppercase', color: 'var(--dorado-claro)',
              }}>
                Tu próxima lección
              </span>
              <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
                Módulo {moduloInfo.numero}
              </span>
            </div>
            <p style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--crema)', marginBottom: 6 }}>
              {moduloInfo.titulo}
            </p>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)', marginBottom: 20 }}>
              {moduloInfo.objetivo}
            </p>

            {/* Pendientes de SR dentro del módulo */}
            {pendientesSR > 0 && (
              <div style={{
                background: 'rgba(255,255,255,0.12)',
                borderRadius: 10,
                padding: '8px 14px',
                marginBottom: 16,
                fontSize: '0.85rem',
                color: 'rgba(255,255,255,0.85)',
              }}>
                🔄 {pendientesSR} {pendientesSR === 1 ? 'cosa para repasar' : 'cosas para repasar'} de lecciones anteriores
              </div>
            )}

            <button
              className="btn-principal"
              onClick={() => irA('sesion', { moduloActual })}
              style={{ background: 'var(--dorado)', color: 'var(--cafe)', fontWeight: 700 }}
            >
              {practicoHoy ? 'Continuar lección →' : 'Comenzar lección →'}
            </button>
          </div>
        )}

        {/* ── Bloque completado ── */}
        {bloqueTerminado && (
          <div className="tarjeta-verde" style={{ textAlign: 'center', padding: 28 }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: 8 }}>🎊</span>
            <p style={{ fontWeight: 700, color: 'var(--verde)', fontSize: '1.1rem', marginBottom: 4 }}>
              ¡Completaste el Bloque 0!
            </p>
            <p style={{ fontSize: '0.9rem', color: 'var(--verde)' }}>
              Pronto habilitaremos el Bloque 1. Sigue repasando lo aprendido.
            </p>
          </div>
        )}

        {/* ── Progreso del Bloque 0 ── */}
        <div className="tarjeta">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <p style={{ fontWeight: 700, color: 'var(--cafe)' }}>Tu progreso — Bloque 0</p>
            <span className="chip">
              {modulosCompletados}/{BLOQUE0.length} módulos
            </span>
          </div>

          {/* Barra de progreso del bloque */}
          <div className="barra-progreso" style={{ marginBottom: 16 }}>
            <div
              className="barra-progreso-fill"
              style={{ width: `${(modulosCompletados / BLOQUE0.length) * 100}%` }}
            />
          </div>

          {/* Lista de módulos */}
          {BLOQUE0.map((m, i) => {
            const completado = i < modulosCompletados
            const activo     = m.id === moduloActual && !bloqueTerminado
            return (
              <div key={m.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 0',
                borderBottom: i < BLOQUE0.length - 1 ? '1px solid var(--crema-oscura)' : 'none',
                opacity: completado || activo ? 1 : 0.45,
              }}>
                <span style={{ fontSize: '1.2rem', minWidth: 28 }}>
                  {completado ? '✅' : activo ? '📍' : '⬜'}
                </span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.9rem', fontWeight: completado || activo ? 700 : 400, color: 'var(--texto)', marginBottom: 0 }}>
                    {m.numero} · {m.titulo}
                  </p>
                </div>
                {completado && (
                  <span className="chip chip-dorado" style={{ fontSize: '0.7rem' }}>✓</span>
                )}
                {activo && (
                  <span className="chip" style={{ fontSize: '0.7rem' }}>Ahora</span>
                )}
              </div>
            )
          })}
        </div>

        {/* ── Frases aprendidas ── */}
        {frases > 0 && (
          <div className="tarjeta" style={{ textAlign: 'center', padding: '20px 24px' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--cafe)', lineHeight: 1 }}>
              {frases}
            </div>
            <p style={{ fontSize: '0.9rem', marginTop: 4 }}>
              frases que ya puedes decir en inglés
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
