-- ─────────────────────────────────────────────────────────────────────────────
-- SUPABASE SQL — Esquema completo del MVP
-- Pegar en: Supabase Dashboard → SQL Editor → New Query → Run
--
-- ORDEN DE EJECUCIÓN: correr todo junto, en este orden.
-- ─────────────────────────────────────────────────────────────────────────────

-- ══════════════════════════════════════════════
-- TABLA: usuarios
-- Perfil base de cada estudiante
-- ══════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS usuarios (
  id                UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at        TIMESTAMPTZ DEFAULT NOW(),

  -- Diagnóstico de contexto (Fase A)
  motivacion        TEXT CHECK (motivacion IN ('familia','trabajo','viajes','medico','personal')),
  tiempo_disponible TEXT CHECK (tiempo_disponible IN ('5','10','20','mas')),
  experiencia       TEXT CHECK (experiencia IN ('nunca','escuela','algo','basico')),
  dificultad        TEXT CHECK (dificultad IN ('entender','hablar','leer','todo')),

  -- Diagnóstico de nivel (Fase B)
  nivel_inicial     TEXT DEFAULT 'pre_a1' CHECK (nivel_inicial IN ('pre_a1','a1','a2')),

  -- Progreso en el currículo
  modulo_actual     TEXT DEFAULT 'bloque0_modulo1',

  -- Soft delete — nunca borrar físicamente
  deleted_at        TIMESTAMPTZ
);

-- ══════════════════════════════════════════════
-- TABLA: sesiones
-- Cada sesión de práctica completada o abandonada
-- ══════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS sesiones (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),

  usuario_id  UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  modulo      TEXT NOT NULL,              -- e.g. 'bloque0_modulo1'
  completada  BOOLEAN DEFAULT false,
  duracion_segundos INTEGER,              -- cuánto tardó en la sesión (opcional)
  abandonada_en_fase TEXT                 -- si no completó: en qué fase abandonó
);

CREATE INDEX IF NOT EXISTS idx_sesiones_usuario
  ON sesiones (usuario_id, created_at DESC);

-- ══════════════════════════════════════════════
-- TABLA: progreso
-- Cada intento individual en un ejercicio
-- ══════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS progreso (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at   TIMESTAMPTZ DEFAULT NOW(),

  usuario_id   UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  modulo       TEXT NOT NULL,             -- e.g. 'bloque0_modulo1'
  ejercicio_id INTEGER NOT NULL,          -- ID del ejercicio dentro del módulo
  correcto     BOOLEAN NOT NULL,

  -- Métricas adicionales (opcionales en MVP — útiles para análisis)
  tiempo_respuesta_ms INTEGER,            -- para detectar memorización vs comprensión
  ayuda_usada         BOOLEAN DEFAULT false -- si el usuario usó la pista en español
);

CREATE INDEX IF NOT EXISTS idx_progreso_usuario
  ON progreso (usuario_id, modulo, created_at DESC);

-- ══════════════════════════════════════════════
-- TABLA: spaced_repetition
-- Cola de revisión espaciada por usuario (algoritmo SM-2)
-- ══════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS spaced_repetition (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at       TIMESTAMPTZ DEFAULT NOW(),

  usuario_id       UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  item_id          TEXT NOT NULL,          -- e.g. 'good_morning', 'number_7'
  tipo             TEXT DEFAULT 'vocabulary'
                   CHECK (tipo IN ('vocabulary','phrase','grammar_pattern')),
  modulo_id        TEXT,                   -- módulo donde se aprendió

  -- Campos del algoritmo SM-2
  factor           FLOAT DEFAULT 2.2,      -- factor de facilidad (1.3 - 2.8)
  intervalo        INTEGER DEFAULT 0,      -- días hasta próximo repaso
  repeticiones     INTEGER DEFAULT 0,      -- repasos exitosos consecutivos
  siguiente_repaso DATE NOT NULL,          -- fecha del próximo repaso
  ultimo_repaso    DATE,

  -- Control de calidad
  falso_positivo   BOOLEAN DEFAULT false,  -- sospecha de adivinanza

  -- Un usuario no puede tener el mismo ítem duplicado
  UNIQUE (usuario_id, item_id)
);

CREATE INDEX IF NOT EXISTS idx_sr_usuario_fecha
  ON spaced_repetition (usuario_id, siguiente_repaso);

-- ══════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS)
-- Cada usuario solo puede leer y escribir sus propios datos.
-- IMPORTANTE: sin esto, cualquier usuario puede leer los datos de otro.
-- ══════════════════════════════════════════════

-- Habilitar RLS en todas las tablas
ALTER TABLE usuarios         ENABLE ROW LEVEL SECURITY;
ALTER TABLE sesiones         ENABLE ROW LEVEL SECURITY;
ALTER TABLE progreso         ENABLE ROW LEVEL SECURITY;
ALTER TABLE spaced_repetition ENABLE ROW LEVEL SECURITY;

-- NOTA: Las políticas de RLS deben ajustarse según el sistema de auth que uses.
-- Si usas Supabase Auth (recomendado), las políticas son:

-- Usuarios: solo puede ver/editar su propio perfil
-- (Descomentar cuando implementes Supabase Auth)
/*
CREATE POLICY "usuarios_own" ON usuarios
  FOR ALL USING (auth.uid()::text = id::text);

CREATE POLICY "sesiones_own" ON sesiones
  FOR ALL USING (auth.uid()::text = usuario_id::text);

CREATE POLICY "progreso_own" ON progreso
  FOR ALL USING (auth.uid()::text = usuario_id::text);

CREATE POLICY "sr_own" ON spaced_repetition
  FOR ALL USING (auth.uid()::text = usuario_id::text);
*/

-- Para el MVP sin auth todavía: permitir insert/select con anon key
-- (Cambiar a las políticas de arriba cuando se implemente Supabase Auth)
CREATE POLICY "anon_insert_usuarios" ON usuarios
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "anon_select_usuarios" ON usuarios
  FOR SELECT TO anon USING (true);

CREATE POLICY "anon_update_usuarios" ON usuarios
  FOR UPDATE TO anon USING (true);

CREATE POLICY "anon_insert_sesiones" ON sesiones
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "anon_insert_progreso" ON progreso
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "anon_all_sr" ON spaced_repetition
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- ══════════════════════════════════════════════
-- VISTA: resumen_usuario
-- Para el dashboard del facilitador — progreso de cada estudiante
-- ══════════════════════════════════════════════
CREATE OR REPLACE VIEW resumen_usuario AS
SELECT
  u.id,
  u.created_at,
  u.motivacion,
  u.experiencia,
  u.nivel_inicial,
  u.modulo_actual,

  -- Sesiones
  COUNT(DISTINCT s.id)                                    AS total_sesiones,
  COUNT(DISTINCT s.id) FILTER (WHERE s.completada = true) AS sesiones_completadas,
  MAX(s.created_at)                                       AS ultima_sesion,

  -- Ejercicios
  COUNT(p.id)                                             AS total_intentos,
  COUNT(p.id) FILTER (WHERE p.correcto = true)            AS intentos_correctos,
  ROUND(
    COUNT(p.id) FILTER (WHERE p.correcto = true)::numeric
    / NULLIF(COUNT(p.id), 0) * 100, 1
  )                                                       AS tasa_acierto_pct,

  -- Spaced repetition
  COUNT(sr.id) FILTER (WHERE sr.siguiente_repaso <= CURRENT_DATE) AS pendientes_hoy

FROM usuarios u
LEFT JOIN sesiones          s  ON s.usuario_id  = u.id
LEFT JOIN progreso          p  ON p.usuario_id  = u.id
LEFT JOIN spaced_repetition sr ON sr.usuario_id = u.id
WHERE u.deleted_at IS NULL
GROUP BY u.id;


-- ══════════════════════════════════════════════
-- ACTUALIZACIÓN PARA SUPABASE AUTH
-- Agregar columnas necesarias para vincular
-- la tabla usuarios con Supabase Auth
-- ══════════════════════════════════════════════

-- Vincular tabla usuarios con Supabase Auth
ALTER TABLE usuarios
  ADD COLUMN IF NOT EXISTS auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_usuarios_auth
  ON usuarios (auth_user_id)
  WHERE auth_user_id IS NOT NULL;

-- ══════════════════════════════════════════════
-- TABLA: preferencias_notificacion
-- Hora preferida y estado de notificaciones
-- ══════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS preferencias_notificacion (
  id             UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  usuario_id     UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  hora_preferida TEXT DEFAULT '09:00',
  activas        BOOLEAN DEFAULT false,
  push_token     TEXT,                  -- token del dispositivo para push (futuro)
  updated_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (usuario_id)
);

ALTER TABLE preferencias_notificacion ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notif_anon_all" ON preferencias_notificacion
  FOR ALL TO anon USING (true) WITH CHECK (true);

-- ══════════════════════════════════════════════
-- ACTUALIZAR POLÍTICAS RLS PARA AUTH
-- (Descomentar cuando Supabase Auth esté activo)
-- ══════════════════════════════════════════════
/*
-- Reemplazar las políticas anon por políticas de auth

DROP POLICY IF EXISTS "anon_insert_usuarios"  ON usuarios;
DROP POLICY IF EXISTS "anon_select_usuarios"  ON usuarios;
DROP POLICY IF EXISTS "anon_update_usuarios"  ON usuarios;
DROP POLICY IF EXISTS "anon_insert_sesiones"  ON sesiones;
DROP POLICY IF EXISTS "anon_insert_progreso"  ON progreso;
DROP POLICY IF EXISTS "anon_all_sr"           ON spaced_repetition;

CREATE POLICY "auth_usuarios"  ON usuarios
  FOR ALL USING (auth.uid() = auth_user_id);

CREATE POLICY "auth_sesiones"  ON sesiones
  FOR ALL USING (
    auth.uid() = (SELECT auth_user_id FROM usuarios WHERE id = usuario_id)
  );

CREATE POLICY "auth_progreso"  ON progreso
  FOR ALL USING (
    auth.uid() = (SELECT auth_user_id FROM usuarios WHERE id = usuario_id)
  );

CREATE POLICY "auth_sr"        ON spaced_repetition
  FOR ALL USING (
    auth.uid() = (SELECT auth_user_id FROM usuarios WHERE id = usuario_id)
  );

CREATE POLICY "auth_notif"     ON preferencias_notificacion
  FOR ALL USING (
    auth.uid() = (SELECT auth_user_id FROM usuarios WHERE id = usuario_id)
  );
*/
