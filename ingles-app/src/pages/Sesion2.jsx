import { useState, useEffect, useRef } from 'react'
import { supabase } from '../supabase'
import { getModulo, getSiguienteModulo } from '../data/bloque0'
import {
  crearItem, calcularSiguienteRepaso, mapearCalidad,
  obtenerPendientesHoy, guardarItemSR, limiteRevisionPorSesion,
} from '../spaced-repetition'

const MAX_REVISION = 8

export default function Sesion({ irA, perfil }) {
  const moduloId  = perfil?.moduloActual || 'bloque0_modulo1'
  const modulo    = getModulo(moduloId)
  const usuarioId = perfil?.usuarioId || null

  const [fase, setFase]                 = useState('cargando')
  const [moduloSiguiente, setModuloSiguiente] = useState(null)
  const [guardando, setGuardando]       = useState(false)
  const [correctas, setCorrectas]       = useState(0)
  const [itemsRevision, setItemsRevision]     = useState([])
  const [indiceRevision, setIndiceRevision]   = useState(0)
  const [respuestaRevision, setRespuestaRevision] = useState(null)
  const [feedbackRevision, setFeedbackRevision]   = useState(false)
  const [indice, setIndice]             = useState(0)
  const [respuesta, setRespuesta]       = useState(null)
  const [mostrarFeedback, setMostrarFeedback] = useState(false)
  const [tiemposRespuesta, setTiemposRespuesta] = useState([])
  const tiempoInicioRevision  = useRef(null)
  const tiempoInicioEjercicio = useRef(null)

  if (!modulo) {
    return (
      <div className="pagina aparecer" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <span className="icono-grande">⚠️</span>
        <h2>No encontramos tu lección</h2>
        <p style={{ marginBottom: 24 }}>Regresa al inicio e inténtalo de nuevo.</p>
        <button className="btn-principal" onClick={() => irA('bienvenida')}>Volver al inicio</button>
      </div>
    )
  }

  const ejercicios = modulo.ejercicios
  const TOTAL      = ejercicios.length
  const ejercicio  = ejercicios[indice]
  const totalPasos = itemsRevision.length + TOTAL
  const pasoActual = fase === 'revision' ? indiceRevision : itemsRevision.length + indice
  const progreso   = totalPasos > 0 ? Math.round((pasoActual / totalPasos) * 100) : Math.round((indice / TOTAL) * 100)

  useEffect(() => {
    const iniciar = async () => {
      setModuloSiguiente(getSiguienteModulo(moduloId))
      if (usuarioId) {
        const pendientes = await obtenerPendientesHoy(supabase, usuarioId)
        setItemsRevision(limiteRevisionPorSesion(pendientes, MAX_REVISION))
      }
      setFase('bienvenida')
    }
    iniciar()
  }, [moduloId, usuarioId])

  const guardarProgreso = async (ejercicioId, correcto, tiempoMs) => {
    if (!usuarioId) return
    await supabase.from('progreso').insert([{ usuario_id: usuarioId, modulo: modulo.id, ejercicio_id: ejercicioId, correcto, tiempo_respuesta_ms: tiempoMs || null }])
  }

  const guardarSesion = async (completada) => {
    if (!usuarioId) return
    await supabase.from('sesiones').insert([{ usuario_id: usuarioId, modulo: modulo.id, completada }])
  }

  const actualizarModuloUsuario = async (nuevoModuloId) => {
    if (!usuarioId) return
    await supabase.from('usuarios').update({ modulo_actual: nuevoModuloId }).eq('id', usuarioId)
  }

  const promedioMs = () => tiemposRespuesta.length > 0 ? tiemposRespuesta.reduce((a, b) => a + b, 0) / tiemposRespuesta.length : 4000

  const registrarItemSR = async (itemId, esCorrecta, tiempoMs) => {
    if (!usuarioId) return
    const calidad    = mapearCalidad(esCorrecta, tiempoMs, promedioMs())
    const itemNuevo  = crearItem(itemId, 'vocabulary', modulo.id)
    const actualizado = calcularSiguienteRepaso(itemNuevo, calidad, tiempoMs)
    await guardarItemSR(supabase, usuarioId, actualizado)
  }

  const actualizarItemSR = async (item, esCorrecta, tiempoMs) => {
    if (!usuarioId) return
    const calidad    = mapearCalidad(esCorrecta, tiempoMs, promedioMs())
    const actualizado = calcularSiguienteRepaso(item, calidad, tiempoMs)
    await guardarItemSR(supabase, usuarioId, actualizado)
  }

  // ── Revisión ──
  const elegirRevision = async (opcion) => {
    if (feedbackRevision) return
    const tiempoMs = tiempoInicioRevision.current ? Date.now() - tiempoInicioRevision.current : null
    if (tiempoMs) setTiemposRespuesta(prev => [...prev, tiempoMs])
    setRespuestaRevision(opcion)
    setFeedbackRevision(true)
    const itemActual = itemsRevision[indiceRevision]
    const esCorrecta = opcion === itemActual.respuesta_correcta
    if (esCorrecta) setCorrectas(c => c + 1)
    await actualizarItemSR(itemActual, esCorrecta, tiempoMs)
  }

  const siguienteRevision = () => {
    setRespuestaRevision(null)
    setFeedbackRevision(false)
    tiempoInicioRevision.current = Date.now()
    if (indiceRevision < itemsRevision.length - 1) {
      setIndiceRevision(indiceRevision + 1)
    } else {
      setFase('ejercicios')
      tiempoInicioEjercicio.current = Date.now()
    }
  }

  // ── Ejercicios nuevos ──
  const elegir = async (opcion) => {
    if (mostrarFeedback) return
    const tiempoMs = tiempoInicioEjercicio.current ? Date.now() - tiempoInicioEjercicio.current : null
    if (tiempoMs) setTiemposRespuesta(prev => [...prev, tiempoMs])
    setRespuesta(opcion)
    setMostrarFeedback(true)
    const correcto = opcion === ejercicio.correcta
    if (correcto) setCorrectas(c => c + 1)
    await guardarProgreso(ejercicio.id, correcto, tiempoMs)
    await registrarItemSR(`${modulo.id}_ej${ejercicio.id}`, correcto, tiempoMs)
  }

  const saltar = () => {
    setRespuesta(null); setMostrarFeedback(false)
    tiempoInicioEjercicio.current = Date.now()
    if (indice < TOTAL - 1) setIndice(indice + 1)
    else terminarSesion()
  }

  const siguiente = () => {
    setRespuesta(null); setMostrarFeedback(false)
    tiempoInicioEjercicio.current = Date.now()
    if (indice < TOTAL - 1) setIndice(indice + 1)
    else terminarSesion()
  }

  const terminarSesion = async () => {
    setGuardando(true)
    await guardarSesion(true)
    if (moduloSiguiente) await actualizarModuloUsuario(moduloSiguiente.id)
    setGuardando(false)
    setFase('cierre')
  }

  const irAlSiguienteModulo = () => {
    if (moduloSiguiente) irA('sesion', { moduloActual: moduloSiguiente.id })
    else irA('bienvenida')
  }

  // ── Cargando ──
  if (fase === 'cargando') {
    return (
      <div className="pagina aparecer" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <span className="icono-grande">⏳</span>
        <p>Preparando tu lección…</p>
      </div>
    )
  }

  // ── Bienvenida ──
  if (fase === 'bienvenida') {
    const hayRevision = itemsRevision.length > 0
    return (
      <div className="pagina aparecer">
        <div className="pagina-header">
          <span className="chip">{modulo.numero} · {modulo.titulo}</span>
        </div>
        <div className="pagina-contenido" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span className="icono-grande">📚</span>
          <h2 style={{ marginBottom: 12 }}>Hoy aprendemos:</h2>
          <h1 style={{ marginBottom: 20, fontSize: '1.6rem' }}>{modulo.objetivo}</h1>
          <div className="tarjeta" style={{ marginTop: 8 }}>
            <p style={{ fontSize: '0.95rem', color: 'var(--texto-suave)', marginBottom: 12 }}>Al terminar podrás decir:</p>
            {modulo.logros.map((logro, i) => (
              <p key={i} style={{ padding: '6px 0', borderBottom: i < modulo.logros.length - 1 ? '1px solid var(--crema-oscura)' : 'none', fontWeight: 600, color: 'var(--cafe)', fontSize: '1rem' }}>✦ {logro}</p>
            ))}
          </div>
          {hayRevision && (
            <div className="tarjeta-verde aparecer" style={{ marginTop: 12 }}>
              <p style={{ color: 'var(--verde)', fontWeight: 600, fontSize: '0.95rem' }}>
                🔄 Primero repasaremos {itemsRevision.length} {itemsRevision.length === 1 ? 'cosa' : 'cosas'} de lecciones anteriores.
              </p>
            </div>
          )}
        </div>
        <div className="pagina-footer">
          <button className="btn-principal" onClick={() => {
            if (hayRevision) { setFase('revision'); tiempoInicioRevision.current = Date.now() }
            else { setFase('ejercicios'); tiempoInicioEjercicio.current = Date.now() }
          }}>¡Empecemos! →</button>
        </div>
      </div>
    )
  }

  // ── Revisión ──
  if (fase === 'revision') {
    const itemActual = itemsRevision[indiceRevision]
    const esCorrecta = respuestaRevision === itemActual?.respuesta_correcta
    return (
      <div className="pagina aparecer">
        <div className="pagina-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="chip chip-dorado">🔄 Repaso</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--texto-suave)' }}>{indiceRevision + 1} de {itemsRevision.length}</span>
          </div>
          <div className="barra-progreso"><div className="barra-progreso-fill" style={{ width: `${progreso}%` }} /></div>
        </div>
        <div className="pagina-contenido aparecer" key={`rev_${indiceRevision}`}>
          <p style={{ fontSize: '0.85rem', color: 'var(--texto-suave)', marginBottom: 16 }}>De la lección anterior:</p>
          <div className="ejercicio-caja">
            <p className="ejercicio-pregunta">{itemActual?.pregunta}</p>
            <div className="opciones-lista">
              {(itemActual?.opciones || []).map((op) => {
                let estilo = {}
                if (feedbackRevision) {
                  if (op === itemActual?.respuesta_correcta) estilo = { borderColor: 'var(--verde-claro)', background: '#EAF4EE', fontWeight: 700, color: 'var(--verde)' }
                  else if (op === respuestaRevision && !esCorrecta) estilo = { borderColor: 'var(--dorado)', background: '#FDF3DC', color: '#7A4F0A' }
                }
                return (
                  <button key={op} className={`btn-opcion ${respuestaRevision === op && !feedbackRevision ? 'elegido' : ''}`} style={estilo} onClick={() => elegirRevision(op)} disabled={feedbackRevision}>{op}</button>
                )
              })}
            </div>
          </div>
          {feedbackRevision && esCorrecta && <div className="feedback-correcto aparecer"><span style={{ fontSize: '1.3rem' }}>✅</span><span>¡Lo recordaste! Muy bien.</span></div>}
          {feedbackRevision && !esCorrecta && <div className="feedback-incorrecto aparecer"><span style={{ fontSize: '1.2rem', marginTop: 2 }}>💡</span><span>Era <strong>{itemActual?.respuesta_correcta}</strong>. {itemActual?.ayuda}</span></div>}
        </div>
        <div className="pagina-footer">
          {feedbackRevision && (
            <button className="btn-principal aparecer" onClick={siguienteRevision}>
              {indiceRevision < itemsRevision.length - 1 ? 'Siguiente →' : 'Continuar con la lección →'}
            </button>
          )}
        </div>
      </div>
    )
  }

  // ── Cierre ──
  if (fase === 'cierre') {
    const motivacion   = perfil?.diagnostico?.motivacion || 'personal'
    const mensajeFinal = modulo.mensajesFinal[motivacion] || modulo.mensajesFinal.personal
    const ejsSeleccion = ejercicios.filter(e => e.tipo === 'seleccion').length
    return (
      <div className="pagina aparecer" style={{ textAlign: 'center' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <span className="icono-grande">🎊</span>
          <h1 style={{ marginBottom: 8 }}>¡Lección completada!</h1>
          <p style={{ marginBottom: 24, fontSize: '1rem', color: 'var(--texto-suave)' }}>Módulo {modulo.numero} · {modulo.titulo}</p>
          <div className="tarjeta" style={{ marginTop: 8, textAlign: 'left', width: '100%' }}>
            <p style={{ marginBottom: 10, fontWeight: 700, color: 'var(--cafe)' }}>Hoy aprendiste a decir:</p>
            {modulo.logros.map((logro, i) => (
              <p key={i} style={{ padding: '6px 0', borderBottom: i < modulo.logros.length - 1 ? '1px solid var(--crema-oscura)' : 'none', fontSize: '1.05rem', color: 'var(--texto)', fontWeight: 600 }}>✓ {logro}</p>
            ))}
          </div>
          <div className="tarjeta-verde" style={{ width: '100%', marginTop: 12 }}>
            <p style={{ color: 'var(--verde)', fontWeight: 600, fontSize: '1rem' }}>💚 {mensajeFinal}</p>
          </div>
          {correctas >= Math.ceil(ejsSeleccion * 0.6) && ejsSeleccion > 0 && (
            <div style={{ marginTop: 16 }}>
              <span className="chip chip-dorado">⭐ {correctas} de {ejsSeleccion} ejercicios correctos</span>
            </div>
          )}
          <div className="tarjeta" style={{ marginTop: 16, width: '100%' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--texto-suave)' }}>🔄 Lo que aprendiste hoy aparecerá en tus próximas lecciones para que no se te olvide.</p>
          </div>
        </div>
        <div className="pagina-footer">
          <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--texto-suave)', marginBottom: 8 }}>{modulo.siguiente}</p>
          {moduloSiguiente
            ? <button className="btn-principal" onClick={irAlSiguienteModulo} disabled={guardando}>{guardando ? 'Guardando…' : 'Siguiente lección →'}</button>
            : <button className="btn-principal" onClick={() => irA('dashboard')} disabled={guardando}>{guardando ? 'Guardando…' : '¡Bloque completado! →'}</button>
          }
        </div>
      </div>
    )
  }

  // ── Explicación ──
  if (ejercicio.tipo === 'explicacion') {
    return (
      <div className="pagina aparecer">
        <div className="pagina-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="chip">{ejercicio.fase}</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--texto-suave)' }}>Módulo {modulo.numero}</span>
          </div>
          <div className="barra-progreso"><div className="barra-progreso-fill" style={{ width: `${progreso}%` }} /></div>
        </div>
        <div className="pagina-contenido">
          <h2 style={{ marginBottom: 20 }}>{ejercicio.titulo}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {ejercicio.contenido.map((item, i) => (
              <div key={i} className="tarjeta aparecer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', animationDelay: `${i * 0.08}s` }}>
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
          {ejercicio.nota && <div className="tarjeta-verde" style={{ marginTop: 16 }}><p style={{ color: 'var(--verde)', fontSize: '0.95rem' }}>{ejercicio.nota}</p></div>}
        </div>
        <div className="pagina-footer">
          <button className="btn-principal" onClick={saltar}>¡Entendido, practicar! →</button>
        </div>
      </div>
    )
  }

  // ── Selección ──
  return (
    <div className="pagina aparecer">
      <div className="pagina-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span className="chip">{ejercicio.fase}</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--texto-suave)' }}>{indice} de {TOTAL - 1}</span>
        </div>
        <div className="barra-progreso"><div className="barra-progreso-fill" style={{ width: `${progreso}%` }} /></div>
      </div>
      <div className="pagina-contenido aparecer" key={indice}>
        <div className="ejercicio-caja">
          <p className="ejercicio-pregunta">{ejercicio.pregunta}</p>
          <div className="opciones-lista">
            {ejercicio.opciones.map((op) => {
              let estilo = {}
              if (mostrarFeedback) {
                if (op === ejercicio.correcta) estilo = { borderColor: 'var(--verde-claro)', background: '#EAF4EE', fontWeight: 700, color: 'var(--verde)' }
                else if (op === respuesta && op !== ejercicio.correcta) estilo = { borderColor: 'var(--dorado)', background: '#FDF3DC', color: '#7A4F0A' }
              }
              return (
                <button key={op} className={`btn-opcion ${respuesta === op && !mostrarFeedback ? 'elegido' : ''}`} style={estilo} onClick={() => elegir(op)} disabled={mostrarFeedback}>{op}</button>
              )
            })}
          </div>
        </div>
        {mostrarFeedback && respuesta === ejercicio.correcta && <div className="feedback-correcto aparecer"><span style={{ fontSize: '1.3rem' }}>✅</span><span>¡Correcto! Muy bien.</span></div>}
        {mostrarFeedback && respuesta !== ejercicio.correcta && <div className="feedback-incorrecto aparecer"><span style={{ fontSize: '1.2rem', marginTop: 2 }}>💡</span><span>La respuesta es <strong>{ejercicio.correcta}</strong>. {ejercicio.ayuda}</span></div>}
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