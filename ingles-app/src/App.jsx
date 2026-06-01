import { useState, useEffect } from 'react'
import { supabase }       from './supabase'
import Auth               from './pages/Auth'
import Bienvenida         from './pages/Bienvenida'
import OnboardingTech     from './pages/OnboardingTech'
import Diagnostico        from './pages/Diagnostico2'
import Sesion             from './pages/Sesion2'
import Dashboard          from './pages/Dashboard'
import Notificaciones     from './pages/Notificaciones'
import './App.css'

// ─────────────────────────────────────────────────────────────────────────────
// App.jsx — Router principal con autenticación real
//
// FLUJO COMPLETO:
//   Usuario NUEVO:
//     auth → bienvenida → onboardingTech → diagnostico
//     → sesion → notificaciones → dashboard
//
//   Usuario EXISTENTE:
//     auth → dashboard → sesion → dashboard
//
//   Sesión activa (mismo navegador):
//     carga automática → dashboard
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  const [sesionAuth, setSesionAuth] = useState(undefined) // undefined=cargando, null=no auth
  const [pantalla, setPantalla]     = useState('auth')
  const [perfil, setPerfil]         = useState(null)
  const [primeraVez, setPrimeraVez] = useState(false)

  // ── Restaurar sesión al cargar ──
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSesionAuth(session)
      if (session) cargarPerfilUsuario(session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_evento, session) => {
        setSesionAuth(session)
        if (!session) { setPantalla('auth'); setPerfil(null) }
      }
    )
    return () => subscription.unsubscribe()
  }, [])

  // ── Cargar perfil desde Supabase ──
  const cargarPerfilUsuario = async (session) => {
    const { data: usuario } = await supabase
      .from('usuarios')
      .select('id, modulo_actual, motivacion, experiencia, nivel_inicial')
      .eq('auth_user_id', session.user.id)
      .single()

    if (usuario) {
      setPerfil({
        usuarioId:    usuario.id,
        moduloActual: usuario.modulo_actual || 'bloque0_modulo1',
        nombre:       session.user.user_metadata?.nombre_display || '',
        diagnostico:  { motivacion: usuario.motivacion },
        id:           session.user.id,
        user_metadata: session.user.user_metadata,
      })
      setPantalla('dashboard')
    } else {
      setPerfil({
        usuarioId: null, moduloActual: 'bloque0_modulo1',
        nombre: session.user.user_metadata?.nombre_display || '',
        id: session.user.id, user_metadata: session.user.user_metadata,
      })
      setPrimeraVez(true)
      setPantalla('bienvenida')
    }
  }

  // ── Callback de Auth ──
  const onAuth = async (session, tipo) => {
    setSesionAuth(session)
    if (tipo === 'nuevo') {
      setPrimeraVez(true)
      setPerfil({
        usuarioId: null, moduloActual: 'bloque0_modulo1',
        nombre: session.user.user_metadata?.nombre_display || '',
        id: session.user.id, user_metadata: session.user.user_metadata,
      })
      setPantalla('bienvenida')
    } else {
      await cargarPerfilUsuario(session)
    }
  }

  const cerrarSesion = async () => {
    await supabase.auth.signOut()
    setSesionAuth(null); setPerfil(null); setPantalla('auth')
  }

  const irA = (destino, datos) => {
    if (datos) setPerfil(prev => ({ ...prev, ...datos }))
    setPantalla(destino)
  }

  // ── Carga inicial ──
  if (sesionAuth === undefined) {
    return (
      <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: 12 }}>📖</span>
          <p style={{ color: 'var(--texto-suave)' }}>Cargando…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">

      {pantalla === 'auth' && !sesionAuth &&
        <Auth onAuth={onAuth} />}

      {pantalla === 'bienvenida' &&
        <Bienvenida irA={irA} />}

      {pantalla === 'onboardingTech' &&
        <OnboardingTech irA={irA} />}

      {pantalla === 'diagnostico' &&
        <Diagnostico irA={irA} perfil={perfil} authUserId={sesionAuth?.user?.id} />}

      {pantalla === 'sesion' &&
        <Sesion
          perfil={perfil}
          irA={(destino, datos) => {
            // Primera sesión completada → ir a notificaciones antes del dashboard
            if (destino === 'dashboard' && primeraVez) {
              setPrimeraVez(false)
              irA('notificaciones', datos)
            } else {
              irA(destino, datos)
            }
          }}
        />}

      {pantalla === 'notificaciones' &&
        <Notificaciones perfil={perfil} irA={irA} soloConfiguracion={false} />}

      {pantalla === 'dashboard' &&
        <Dashboard perfil={perfil} irA={irA} onCerrarSesion={cerrarSesion} />}

      {pantalla === 'configurarNotificaciones' &&
        <Notificaciones perfil={perfil} irA={irA} soloConfiguracion={true} />}

    </div>
  )
}
