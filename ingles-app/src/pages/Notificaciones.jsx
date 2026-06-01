import { useState, useEffect } from 'react'
import { supabase } from '../supabase'

// ─────────────────────────────────────────────────────────────────────────────
// Notificaciones.jsx — Configuración de recordatorios de práctica
//
// CUÁNDO SE MUESTRA:
//   - Después de completar la primera sesión (invitación, no obligación)
//   - Desde el dashboard (ajustes)
//
// PRINCIPIOS DE DISEÑO:
//   - Consentimiento explícito — nunca activar sin permiso
//   - El usuario configura su hora preferida
//   - Mensaje de ejemplo para que entienda cómo serán las notificaciones
//   - Puede desactivar en cualquier momento
//
// NOTA TÉCNICA:
//   Las notificaciones push reales requieren Service Worker + backend.
//   Esta pantalla captura la preferencia del usuario y solicita permiso
//   al navegador. La integración con el backend de push se hace
//   separado (ver README — Fase 4).
//
//   Para MVP: se guarda la preferencia en Supabase y se puede usar
//   para enviar recordatorios manuales o por email como alternativa.
// ─────────────────────────────────────────────────────────────────────────────

const HORAS = [
  { valor: '07:00', etiqueta: '7:00 am — Al despertar' },
  { valor: '09:00', etiqueta: '9:00 am — Media mañana' },
  { valor: '12:00', etiqueta: '12:00 pm — Al mediodía' },
  { valor: '15:00', etiqueta: '3:00 pm — Media tarde' },
  { valor: '18:00', etiqueta: '6:00 pm — Al atardecer' },
  { valor: '20:00', etiqueta: '8:00 pm — Por la noche' },
]

// Detectar si el navegador soporta notificaciones push
const soportaNotificaciones = typeof window !== 'undefined' && 'Notification' in window

export default function Notificaciones({ perfil, irA, soloConfiguracion = false }) {
  const [horaElegida, setHoraElegida]   = useState('09:00')
  const [permisoActual, setPermisoActual] = useState(
    soportaNotificaciones ? Notification.permission : 'unsupported'
  )
  const [guardando, setGuardando]       = useState(false)
  const [guardado, setGuardado]         = useState(false)
  const [activadas, setActivadas]       = useState(false)

  const usuarioId = perfil?.usuarioId || perfil?.id

  // Cargar preferencia guardada
  useEffect(() => {
    const cargar = async () => {
      if (!usuarioId) return
      const { data } = await supabase
        .from('preferencias_notificacion')
        .select('hora_preferida, activas')
        .eq('usuario_id', usuarioId)
        .single()
      if (data) {
        setHoraElegida(data.hora_preferida || '09:00')
        setActivadas(data.activas || false)
      }
    }
    cargar()
  }, [usuarioId])

  // Solicitar permiso al navegador
  const solicitarPermiso = async () => {
    if (!soportaNotificaciones) return 'unsupported'
    const permiso = await Notification.requestPermission()
    setPermisoActual(permiso)
    return permiso
  }

  // Guardar preferencia en Supabase
  const guardarPreferencia = async (activas, hora) => {
    if (!usuarioId) return
    await supabase
      .from('preferencias_notificacion')
      .upsert([{
        usuario_id:    usuarioId,
        hora_preferida: hora,
        activas,
        updated_at:    new Date().toISOString(),
      }], { onConflict: 'usuario_id' })
  }

  const activar = async () => {
    setGuardando(true)
    const permiso = await solicitarPermiso()

    if (permiso === 'granted') {
      await guardarPreferencia(true, horaElegida)
      setActivadas(true)
      setGuardado(true)

      // Mostrar notificación de prueba inmediata
      new Notification('¡Listo! 📖', {
        body: 'Te avisaremos cada día a tu hora para practicar inglés.',
        icon: '/icon-192.png',
      })
    } else if (permiso === 'denied') {
      // Si el navegador bloqueó las notificaciones, guardar preferencia
      // de email como alternativa
      await guardarPreferencia(false, horaElegida)
      setGuardado(true)
    }
    setGuardando(false)
  }

  const desactivar = async () => {
    setGuardando(true)
    await guardarPreferencia(false, horaElegida)
    setActivadas(false)
    setGuardado(true)
    setGuardando(false)
  }

  const guardarHora = async () => {
    setGuardando(true)
    await guardarPreferencia(activadas, horaElegida)
    setGuardado(true)
    setGuardando(false)
    setTimeout(() => setGuardado(false), 2000)
  }

  const continuar = () => irA('dashboard')

  // ── Render ──
  return (
    <div className="pagina aparecer">
      <div className="pagina-header">
        <span className="chip">Recordatorios</span>
      </div>

      <div className="pagina-contenido" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {!soloConfiguracion && (
          <>
            <span className="icono-grande">⏰</span>
            <h2 style={{ marginBottom: 8 }}>¿Quieres que te avisemos?</h2>
            <p style={{ fontSize: '1rem', marginBottom: 8 }}>
              Practicar un poco cada día es la clave para aprender inglés. Podemos enviarte un recordatorio diario para que no se te olvide.
            </p>
          </>
        )}

        {soloConfiguracion && (
          <h2 style={{ marginBottom: 4 }}>Recordatorios de práctica</h2>
        )}

        {/* Estado actual */}
        {activadas && (
          <div className="tarjeta-verde">
            <p style={{ color: 'var(--verde)', fontWeight: 600 }}>
              ✅ Recordatorios activos — te avisamos a las {
                HORAS.find(h => h.valor === horaElegida)?.etiqueta.split(' — ')[0]
              }
            </p>
          </div>
        )}

        {/* Selección de hora */}
        <div className="tarjeta">
          <p style={{ fontWeight: 700, color: 'var(--cafe)', marginBottom: 14 }}>
            ¿A qué hora prefieres practicar?
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {HORAS.map(h => (
              <button
                key={h.valor}
                className={`btn-opcion ${horaElegida === h.valor ? 'elegido' : ''}`}
                onClick={() => { setHoraElegida(h.valor); setGuardado(false) }}
              >
                {h.etiqueta}
              </button>
            ))}
          </div>
        </div>

        {/* Ejemplo de cómo será el recordatorio */}
        <div className="tarjeta" style={{ background: 'var(--crema)' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--texto-suave)', marginBottom: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Así se verá tu recordatorio:
          </p>
          <div style={{
            background: 'var(--blanco)',
            borderRadius: 12,
            padding: '14px 16px',
            boxShadow: '0 2px 8px var(--sombra)',
          }}>
            <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--texto)', marginBottom: 4 }}>
              📖 Es hora de practicar inglés
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--texto-suave)' }}>
              {HORAS.find(h => h.valor === horaElegida)?.etiqueta.split(' — ')[1]} — tu lección de hoy está lista. ¡Solo 10 minutos!
            </p>
          </div>
        </div>

        {/* Navegador no soporta notificaciones */}
        {permisoActual === 'unsupported' && (
          <div className="feedback-incorrecto">
            <span>⚠️</span>
            <span>Tu navegador no soporta notificaciones. Guardaremos tu hora preferida y te recordaremos por correo.</span>
          </div>
        )}

        {/* Notificaciones bloqueadas */}
        {permisoActual === 'denied' && (
          <div className="feedback-incorrecto">
            <span>⚠️</span>
            <span>Las notificaciones están bloqueadas en tu navegador. Para activarlas, ve a la configuración de tu dispositivo y permite notificaciones para esta app.</span>
          </div>
        )}

        {/* Confirmación de guardado */}
        {guardado && (
          <div className="feedback-correcto aparecer">
            <span>✅</span>
            <span>
              {activadas
                ? 'Listo — te avisaremos cada día a tu hora.'
                : 'Preferencia guardada.'}
            </span>
          </div>
        )}
      </div>

      <div className="pagina-footer">
        {/* Botón principal según estado */}
        {!activadas && permisoActual !== 'denied' && (
          <button
            className="btn-principal"
            onClick={activar}
            disabled={guardando}
            style={{ opacity: guardando ? 0.7 : 1 }}
          >
            {guardando ? 'Activando…' : 'Activar recordatorio diario →'}
          </button>
        )}

        {activadas && (
          <>
            <button
              className="btn-principal"
              onClick={guardarHora}
              disabled={guardando}
            >
              {guardando ? 'Guardando…' : guardado ? '✓ Guardado' : 'Guardar hora →'}
            </button>
            <button
              className="btn-secundario"
              onClick={desactivar}
              disabled={guardando}
            >
              Desactivar recordatorios
            </button>
          </>
        )}

        {/* Saltar — siempre disponible */}
        {!soloConfiguracion && (
          <button
            className="btn-secundario"
            onClick={continuar}
            style={{ marginTop: 4 }}
          >
            {activadas ? 'Ir a mi lección →' : 'Ahora no, tal vez después'}
          </button>
        )}

        {soloConfiguracion && (
          <button className="btn-secundario" onClick={() => irA('dashboard')}>
            ← Volver
          </button>
        )}
      </div>
    </div>
  )
}
