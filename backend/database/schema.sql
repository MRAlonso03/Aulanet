-- Agregar estas tablas al esquema existente

-- Tabla para eventos del calendario
CREATE TABLE IF NOT EXISTS escuela.eventos_calendario (
    evento_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    tipo_evento VARCHAR(50) NOT NULL DEFAULT 'general',
    color VARCHAR(7) DEFAULT '#C0A062',
    clase_id BIGINT REFERENCES escuela.clases(clase_id) ON DELETE CASCADE,
    usuario_id BIGINT REFERENCES escuela.usuarios(usuario_id) ON DELETE CASCADE,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CHECK (fecha_fin >= fecha_inicio)
);

CREATE INDEX IF NOT EXISTS ix_eventos_fecha ON escuela.eventos_calendario(fecha_inicio);
CREATE INDEX IF NOT EXISTS ix_eventos_usuario ON escuela.eventos_calendario(usuario_id);

-- Tabla para tareas/exámenes
CREATE TABLE IF NOT EXISTS escuela.tareas (
    tarea_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    clase_id BIGINT NOT NULL REFERENCES escuela.clases(clase_id) ON DELETE CASCADE,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    tipo VARCHAR(50) NOT NULL DEFAULT 'tarea', -- 'tarea', 'examen', 'proyecto'
    fecha_entrega DATE NOT NULL,
    puntaje_maximo DECIMAL(5,2) DEFAULT 100,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_tareas_clase ON escuela.tareas(clase_id);
CREATE INDEX IF NOT EXISTS ix_tareas_fecha ON escuela.tareas(fecha_entrega);

-- Tabla para calificaciones
CREATE TABLE IF NOT EXISTS escuela.calificaciones (
    calificacion_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    inscripcion_id BIGINT NOT NULL REFERENCES escuela.inscripciones(inscripcion_id) ON DELETE CASCADE,
    tarea_id BIGINT NOT NULL REFERENCES escuela.tareas(tarea_id) ON DELETE CASCADE,
    puntaje DECIMAL(5,2) NOT NULL,
    observaciones TEXT,
    fecha_calificacion TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE (inscripcion_id, tarea_id)
);

CREATE INDEX IF NOT EXISTS ix_calificaciones_inscripcion ON escuela.calificaciones(inscripcion_id);
CREATE INDEX IF NOT EXISTS ix_calificaciones_tarea ON escuela.calificaciones(tarea_id);

-- Insertar datos de prueba
INSERT INTO escuela.usuarios (nombre, email, password_hash, rol) VALUES 
('Profesora Liliana', 'profesor@aulanet.edu', 'demo_hash', 'profesor'),
('Administrador', 'admin@aulanet.edu', 'demo_hash', 'admin')
ON CONFLICT (email) DO NOTHING;

INSERT INTO escuela.ciclos_escolares (nombre, fecha_inicio, fecha_fin, activo) VALUES 
('2024-2025', '2024-08-01', '2025-07-31', true)
ON CONFLICT DO NOTHING;