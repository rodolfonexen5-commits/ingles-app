export const CALIDAD = {
  FALLO_TOTAL:        0,
  FALLO_CON_PISTA:    1,
  FALLO_CASI:         2,
  CORRECTO_DIFICIL:   3,
  CORRECTO_CON_DUDA:  4,
  CORRECTO_PERFECTO:  5,
}

export function mapearCalidad(esCorrecta, tiempoRespuestaMs, promedioMs) {
  if (!esCorrecta) {
    return tiempoRespuestaMs > promedioMs * 1.5 ? CALIDAD.FALLO_CASI : CALIDAD.FALLO_TOTAL
  }
  if (tiempoRespuestaMs < promedioMs * 0.6) return CALIDAD.CORRECTO_PERFECTO
  if (tiempoRespuestaMs < promedioMs * 1.2) return CALIDAD.CORRECTO_CON_DUDA
  return CALIDAD.CORRECTO_DIFICIL
}

const FACTOR_INICIAL  = 2.2
const FACTOR_MIN      = 1.3
const FACTOR_MAX      = 2.8
const PRIMER_INTERVALO  = 1
const SEGUNDO_INTERVALO = 1

export function crearItem(itemId, tipo = 'vocabulary', moduloId = null) {
  return {
    item_id:          itemId,
    tipo,
    modulo_id:        moduloId,
    factor:           FACTOR_INICIAL,
    intervalo:        0,
    repeticiones:     0,
    siguiente_repaso: hoy(),
    ultimo_repaso:    null,
    falso_positivo:   false,
  }
}

export function calcularSiguienteRepaso(item, calidad, tiempoRespuestaMs = null) {
  const ahora = hoy()

  const esFalsoPosible = item.repeticiones <= 1
    && calidad >= CALIDAD.CORRECTO_PERFECTO
    && tiempoRespuestaMs !== null
    && tiempoRespuestaMs < 1200

  if (calidad < CALIDAD.CORRECTO_DIFICIL) {
    return {
      ...item,
      repeticiones:     0,
      intervalo:        PRIMER_INTERVALO,
      factor:           Math.max(FACTOR_MIN, item.factor - 0.2),
      siguiente_repaso: sumarDias(ahora, PRIMER_INTERVALO),
      ultimo_repaso:    ahora,
      falso_positivo:   false,
    }
  }

  const q = calidad
  const nuevoFactor = Math.min(FACTOR_MAX, Math.max(FACTOR_MIN,
    item.factor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  ))

  let nuevoIntervalo
  const nuevasRepeticiones = item.repeticiones + 1

  if (item.repeticiones === 0)      nuevoIntervalo = PRIMER_INTERVALO
  else if (item.repeticiones === 1) nuevoIntervalo = SEGUNDO_INTERVALO
  else nuevoIntervalo = Math.round(item.intervalo * nuevoFactor)

  nuevoIntervalo = Math.min(nuevoIntervalo, 30)

  return {
    ...item,
    repeticiones:     nuevasRepeticiones,
    intervalo:        nuevoIntervalo,
    factor:           nuevoFactor,
    siguiente_repaso: sumarDias(ahora, nuevoIntervalo),
    ultimo_repaso:    ahora,
    falso_positivo:   esFalsoPosible,
  }
}

export function limiteRevisionPorSesion(items, maxItems = 8) {
  return items.slice(0, maxItems)
}

export async function guardarItemSR(supabase, usuarioId, item) {
  const { error } = await supabase
    .from('spaced_repetition')
    .upsert([{
      usuario_id:       usuarioId,
      item_id:          item.item_id,
      tipo:             item.tipo,
      modulo_id:        item.modulo_id,
      factor:           item.factor,
      intervalo:        item.intervalo,
      repeticiones:     item.repeticiones,
      siguiente_repaso: item.siguiente_repaso,
      ultimo_repaso:    item.ultimo_repaso,
      falso_positivo:   item.falso_positivo,
    }], { onConflict: 'usuario_id,item_id' })
  if (error) console.error('Error guardando ítem SR:', error)
}

export async function obtenerPendientesHoy(supabase, usuarioId) {
  const { data, error } = await supabase
    .from('spaced_repetition')
    .select('*')
    .eq('usuario_id', usuarioId)
    .lte('siguiente_repaso', hoy())
    .order('siguiente_repaso', { ascending: true })
    .limit(15)

  if (error) { console.error('Error obteniendo pendientes SR:', error); return [] }

  const { enriquecerItemSR } = await import('./data/bloque0.js')
  return (data || []).map(enriquecerItemSR).filter(Boolean)
}

function hoy() {
  return new Date().toISOString().split('T')[0]
}

function sumarDias(fechaISO, dias) {
  const d = new Date(fechaISO + 'T12:00:00')
  d.setDate(d.getDate() + dias)
  return d.toISOString().split('T')[0]
}