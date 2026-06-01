import { useState } from 'react'
import { supabase } from '../supabase'

// ─────────────────────────────────────────────────────────────────────────────
// Auth.jsx — Registro y login con Supabase Auth
//
// FLUJO:
//   - Usuario nuevo: registro con email + contraseña → onboarding
//   - Usuario existente: login → dashboard
//   - Olvidé mi contraseña: email de recuperación
//
// DISEÑO PARA ADULTOS MAYORES:
//   - Fuente grande, instrucciones claras en español
//   - Sin jerga técnica ("correo electrónico", no "email")
//   - Error messages en lenguaje humano
//   - Un campo por vez en mobile-first
// ─────────────────────────────────────────────────────────────────────────────

const ERRORES = {
  'Invalid login credentials':      'El correo o la contraseña no son correctos. Intenta de nuevo.',
  'Email not confirmed':            'Necesitas confirmar tu correo antes de entrar. Revisa tu bandeja de entrada.',
  'User already registered':        'Ya existe una cuenta con ese correo. ¿Quieres iniciar sesión?',
  'Password should be at least 6':  'La contraseña debe tener al menos 6 caracteres.',
  'Unable to validate email':       'El correo que ingresaste no parece válido. Revísalo.',
  'Email rate limit exceeded':      'Demasiados intentos. Espera unos minutos e intenta de nuevo.',
  'default':                        'Algo salió mal. Intenta de nuevo en un momento.',
}

function traducirError(msg) {
  for (const [clave, traduccion] of Object.entries(ERRORES)) {
    if (msg?.includes(clave)) return traduccion
  }
  return ERRORES.default
}

export default function Auth({ onAuth }) {
  const [modo, setModo]         = useState('login')     // login | registro | recuperar
  const [correo, setCorreo]     = useState('')
  const [password, setPassword] = useState('')
  const [nombre, setNombre]     = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError]       = useState(null)
  const [exito, setExito]       = useState(null)

  const limpiar = () => { setError(null); setExito(null) }

  // ── Registro ──
  const registrar = async () => {
    if (!correo || !password) {
      setError('Por favor llena todos los campos.')
      return
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    setCargando(true)
    limpiar()

    const { data, error: err } = await supabase.auth.signUp({
      email:    correo.trim().toLowerCase(),
      password,
      options: {
        data: { nombre_display: nombre.trim() || null },
      },
    })

    setCargando(false)
    if (err) { setError(traducirError(err.message)); return }

    // Si Supabase requiere confirmación de email
    if (data.user && !data.session) {
      setExito('Te enviamos un correo de confirmación. Revisa tu bandeja de entrada y haz clic en el enlace.')
      return
    }

    // Registro exitoso con sesión activa → ir a onboarding
    onAuth(data.session, 'nuevo')
  }

  // ── Login ──
  const entrar = async () => {
    if (!correo || !password) {
      setError('Por favor llena todos los campos.')
      return
    }
    setCargando(true)
    limpiar()

    const { data, error: err } = await supabase.auth.signInWithPassword({
      email:    correo.trim().toLowerCase(),
      password,
    })

    setCargando(false)
    if (err) { setError(traducirError(err.message)); return }

    // Login exitoso → ir al dashboard
    onAuth(data.session, 'existente')
  }

  // ── Recuperar contraseña ──
  const recuperar = async () => {
    if (!correo) { setError('Escribe tu correo para recuperar tu contraseña.'); return }
    setCargando(true)
    limpiar()

    const { error: err } = await supabase.auth.resetPasswordForEmail(
      correo.trim().toLowerCase(),
      { redirectTo: window.location.origin }
    )

    setCargando(false)
    if (err) { setError(traducirError(err.message)); return }
    setExito('Te enviamos un correo para restablecer tu contraseña. Revisa tu bandeja de entrada.')
  }

  const enviar = modo === 'login' ? entrar : modo === 'registro' ? registrar : recuperar

  // ── Render ──
  return (
    <div className="pagina aparecer">
      <div className="pagina-header" style={{ textAlign: 'center' }}>
        <span style={{ fontSize: '2.8rem', display: 'block', marginBottom: 8 }}>📖</span>
        <h2 style={{ marginBottom: 4 }}>
          {modo === 'login'     && 'Bienvenido de vuelta'}
          {modo === 'registro'  && 'Crear tu cuenta'}
          {modo === 'recuperar' && 'Recuperar contraseña'}
        </h2>
        <p style={{ fontSize: '0.9rem' }}>
          {modo === 'login'     && 'Entra para continuar tu lección de inglés'}
          {modo === 'registro'  && 'Es gratis y toma menos de un minuto'}
          {modo === 'recuperar' && 'Te enviamos un correo con instrucciones'}
        </p>
      </div>

      <div className="pagina-contenido" style={{ display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'center' }}>

        {/* Nombre — solo en registro */}
        {modo === 'registro' && (
          <div>
            <label style={estiloLabel}>Tu nombre (opcional)</label>
            <input
              style={estiloInput}
              type="text"
              placeholder="Ej: Rosa, Don Carlos…"
              value={nombre}
              onChange={e => { setNombre(e.target.value); limpiar() }}
              autoComplete="given-name"
            />
          </div>
        )}

        {/* Correo */}
        <div>
          <label style={estiloLabel}>Tu correo electrónico</label>
          <input
            style={estiloInput}
            type="email"
            placeholder="ejemplo@correo.com"
            value={correo}
            onChange={e => { setCorreo(e.target.value); limpiar() }}
            autoComplete="email"
            inputMode="email"
          />
        </div>

        {/* Contraseña — no en recuperar */}
        {modo !== 'recuperar' && (
          <div>
            <label style={estiloLabel}>Contraseña</label>
            <input
              style={estiloInput}
              type="password"
              placeholder={modo === 'registro' ? 'Mínimo 6 caracteres' : '••••••••'}
              value={password}
              onChange={e => { setPassword(e.target.value); limpiar() }}
              autoComplete={modo === 'registro' ? 'new-password' : 'current-password'}
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="feedback-incorrecto aparecer" style={{ alignItems: 'flex-start' }}>
            <span style={{ fontSize: '1.1rem' }}>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Éxito */}
        {exito && (
          <div className="feedback-correcto aparecer">
            <span style={{ fontSize: '1.1rem' }}>✉️</span>
            <span>{exito}</span>
          </div>
        )}

        {/* Link olvidé contraseña — solo en login */}
        {modo === 'login' && (
          <button
            onClick={() => { setModo('recuperar'); limpiar() }}
            style={{ background: 'none', border: 'none', color: 'var(--cafe-claro)', fontSize: '0.9rem', cursor: 'pointer', textAlign: 'left', padding: 0 }}
          >
            ¿Olvidaste tu contraseña?
          </button>
        )}
      </div>

      <div className="pagina-footer">
        {/* Botón principal */}
        <button
          className="btn-principal"
          onClick={enviar}
          disabled={cargando}
          style={{ opacity: cargando ? 0.7 : 1 }}
        >
          {cargando ? 'Un momento…' : (
            modo === 'login'     ? 'Entrar →' :
            modo === 'registro'  ? 'Crear mi cuenta →' :
                                   'Enviar correo de recuperación →'
          )}
        </button>

        {/* Toggle login/registro */}
        {modo !== 'recuperar' && (
          <button
            className="btn-secundario"
            onClick={() => { setModo(modo === 'login' ? 'registro' : 'login'); limpiar() }}
          >
            {modo === 'login'
              ? '¿No tienes cuenta? Créala gratis'
              : '¿Ya tienes cuenta? Entra aquí'}
          </button>
        )}

        {/* Volver al login desde recuperar */}
        {modo === 'recuperar' && (
          <button
            className="btn-secundario"
            onClick={() => { setModo('login'); limpiar() }}
          >
            ← Volver
          </button>
        )}
      </div>
    </div>
  )
}

// ── Estilos inline para los inputs ──
// Se mantienen inline para no requerir cambios en App.css
const estiloLabel = {
  display: 'block',
  fontSize: '0.9rem',
  fontWeight: 700,
  color: 'var(--texto-suave)',
  marginBottom: 8,
}

const estiloInput = {
  display: 'block',
  width: '100%',
  padding: '16px 18px',
  fontSize: '1rem',
  fontFamily: 'Nunito, sans-serif',
  color: 'var(--texto)',
  background: 'var(--crema)',
  border: '2px solid var(--crema-oscura)',
  borderRadius: 'var(--radio)',
  outline: 'none',
  transition: 'border-color 0.15s',
  minHeight: '56px',
}
