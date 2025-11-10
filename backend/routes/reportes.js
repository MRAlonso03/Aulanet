import express from 'express';
import pool from '../database/db.js';

const router = express.Router();

// GET /api/reportes/:tipo/:claseId - Generar reportes detallados
router.get('/:tipo/:claseId', async (req, res) => {
  try {
    const { tipo, claseId } = req.params;
    const { periodo, fecha_inicio, fecha_fin } = req.query;

    let reporte = {};

    if (tipo === 'asistencia') {
      reporte = await generarReporteAsistencia(claseId, periodo, fecha_inicio, fecha_fin);
    } else if (tipo === 'calificaciones') {
      reporte = await generarReporteCalificaciones(claseId);
    } else if (tipo === 'rendimiento') {
      reporte = await generarReporteRendimiento(claseId);
    } else if (tipo === 'final') {
      reporte = await generarReporteFinal(claseId);
    } else {
      return res.status(400).json({ error: 'Tipo de reporte no válido' });
    }

    res.json({
      success: true,
      reporte,
      metadata: {
        generado_en: new Date().toISOString(),
        tipo,
        clase_id: claseId,
        periodo
      }
    });

  } catch (error) {
    console.error('Error generando reporte:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error interno del servidor' 
    });
  }
});

// GET /api/reportes/clase/:claseId - Reporte completo de la clase
router.get('/clase/:claseId', async (req, res) => {
  try {
    const { claseId } = req.params;
    
    const reporteCompleto = await generarReporteCompleto(claseId);
    
    res.json({
      success: true,
      reporte: reporteCompleto
    });
  } catch (error) {
    console.error('Error generando reporte completo:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error interno del servidor' 
    });
  }
});

// FUNCIONES PARA GENERAR REPORTES DETALLADOS

async function generarReporteAsistencia(claseId, periodo, fechaInicio, fechaFin) {
  // Construir filtro de fecha
  let filtroFecha = '';
  const params = [claseId];
  
  if (fechaInicio && fechaFin) {
    filtroFecha = 'AND a.fecha BETWEEN $2 AND $3';
    params.push(fechaInicio, fechaFin);
  }

  // Estadísticas generales
  const statsResult = await pool.query(`
    SELECT 
      COUNT(DISTINCT a.fecha) as total_clases,
      COUNT(*) as total_registros,
      COUNT(CASE WHEN a.estado = 'presente' THEN 1 END) as presentes,
      COUNT(CASE WHEN a.estado = 'tarde' THEN 1 END) as tardes,
      COUNT(CASE WHEN a.estado = 'falto' THEN 1 END) as faltas,
      ROUND(AVG(CASE 
        WHEN a.estado = 'presente' THEN 1 
        WHEN a.estado = 'tarde' THEN 0.5 
        ELSE 0 
      END) * 100, 2) as promedio_general
    FROM escuela.asistencias a
    JOIN escuela.inscripciones i ON i.inscripcion_id = a.inscripcion_id
    WHERE i.clase_id = $1 ${filtroFecha}
  `, params);

  // Asistencia por alumno
  const alumnosResult = await pool.query(`
    SELECT 
      u.usuario_id,
      u.nombre,
      u.email,
      COUNT(a.asistencia_id) as total_asistencias,
      COUNT(CASE WHEN a.estado = 'presente' THEN 1 END) as presentes,
      COUNT(CASE WHEN a.estado = 'tarde' THEN 1 END) as tardes,
      COUNT(CASE WHEN a.estado = 'falto' THEN 1 END) as faltas,
      ROUND(
        (COUNT(CASE WHEN a.estado = 'presente' THEN 1 END) + 
         COUNT(CASE WHEN a.estado = 'tarde' THEN 1 END) * 0.5) / 
        GREATEST(COUNT(a.asistencia_id), 1) * 100, 2
      ) as porcentaje_asistencia
    FROM escuela.usuarios u
    JOIN escuela.inscripciones i ON i.usuario_id = u.usuario_id
    LEFT JOIN escuela.asistencias a ON a.inscripcion_id = i.inscripcion_id ${filtroFecha ? 'AND a.fecha BETWEEN $2 AND $3' : ''}
    WHERE i.clase_id = $1 AND u.rol = 'alumno'
    GROUP BY u.usuario_id, u.nombre, u.email
    ORDER BY porcentaje_asistencia DESC
  `, params);

  // Tendencia mensual
  const tendenciaResult = await pool.query(`
    SELECT 
      DATE_TRUNC('month', a.fecha) as mes,
      COUNT(*) as total_registros,
      COUNT(CASE WHEN a.estado = 'presente' THEN 1 END) as presentes,
      COUNT(CASE WHEN a.estado = 'tarde' THEN 1 END) as tardes,
      COUNT(CASE WHEN a.estado = 'falto' THEN 1 END) as faltas,
      ROUND(
        (COUNT(CASE WHEN a.estado = 'presente' THEN 1 END) + 
         COUNT(CASE WHEN a.estado = 'tarde' THEN 1 END) * 0.5) / 
        GREATEST(COUNT(*), 1) * 100, 2
      ) as porcentaje_mes
    FROM escuela.asistencias a
    JOIN escuela.inscripciones i ON i.inscripcion_id = a.inscripcion_id
    WHERE i.clase_id = $1
    GROUP BY DATE_TRUNC('month', a.fecha)
    ORDER BY mes
  `, [claseId]);

  const stats = statsResult.rows[0];

  return {
    tipo: 'asistencia',
    estadisticas_generales: {
      total_clases: parseInt(stats.total_clases),
      total_registros: parseInt(stats.total_registros),
      presentes: parseInt(stats.presentes),
      tardes: parseInt(stats.tardes),
      faltas: parseInt(stats.faltas),
      promedio_asistencia: parseFloat(stats.promedio_general),
      tasa_aprobacion: parseFloat(stats.promedio_general) >= 80 ? 'Aprobada' : 'Necesita mejora'
    },
    alumnos: alumnosResult.rows.map(alumno => ({
      ...alumno,
      total_asistencias: parseInt(alumno.total_asistencias),
      presentes: parseInt(alumno.presentes),
      tardes: parseInt(alumno.tardes),
      faltas: parseInt(alumno.faltas),
      porcentaje_asistencia: parseFloat(alumno.porcentaje_asistencia),
      estado: parseFloat(alumno.porcentaje_asistencia) >= 80 ? 'Satisfactorio' : 
              parseFloat(alumno.porcentaje_asistencia) >= 60 ? 'Regular' : 'Crítico'
    })),
    tendencia_mensual: tendenciaResult.rows.map(mes => ({
      mes: mes.mes.toISOString().split('T')[0],
      total_registros: parseInt(mes.total_registros),
      presentes: parseInt(mes.presentes),
      tardes: parseInt(mes.tardes),
      faltas: parseInt(mes.faltas),
      porcentaje_mes: parseFloat(mes.porcentaje_mes)
    })),
    alertas: generarAlertasAsistencia(alumnosResult.rows)
  };
}

async function generarReporteCalificaciones(claseId) {
  // Estadísticas de calificaciones
  const statsResult = await pool.query(`
    SELECT 
      COUNT(DISTINCT t.tarea_id) as total_evaluaciones,
      COUNT(DISTINCT c.inscripcion_id) as total_alumnos_evaluados,
      ROUND(MIN(c.puntaje), 2) as calificacion_minima,
      ROUND(MAX(c.puntaje), 2) as calificacion_maxima,
      ROUND(AVG(c.puntaje), 2) as calificacion_promedio,
      ROUND(STDDEV(c.puntaje), 2) as desviacion_estandar,
      COUNT(CASE WHEN c.puntaje >= 70 THEN 1 END) as aprobados,
      COUNT(CASE WHEN c.puntaje < 70 THEN 1 END) as reprobados
    FROM escuela.calificaciones c
    JOIN escuela.tareas t ON t.tarea_id = c.tarea_id
    WHERE t.clase_id = $1
  `, [claseId]);

  // Calificaciones por alumno
  const alumnosResult = await pool.query(`
    SELECT 
      u.usuario_id,
      u.nombre,
      u.email,
      COUNT(c.calificacion_id) as total_evaluaciones,
      ROUND(MIN(c.puntaje), 2) as calificacion_minima,
      ROUND(MAX(c.puntaje), 2) as calificacion_maxima,
      ROUND(AVG(c.puntaje), 2) as promedio_general,
      ROUND(AVG(CASE WHEN t.tipo = 'examen' THEN c.puntaje END), 2) as promedio_examenes,
      ROUND(AVG(CASE WHEN t.tipo = 'tarea' THEN c.puntaje END), 2) as promedio_tareas,
      COUNT(CASE WHEN c.puntaje >= 70 THEN 1 END) as evaluaciones_aprobadas,
      COUNT(CASE WHEN c.puntaje < 70 THEN 1 END) as evaluaciones_reprobadas
    FROM escuela.usuarios u
    JOIN escuela.inscripciones i ON i.usuario_id = u.usuario_id
    JOIN escuela.calificaciones c ON c.inscripcion_id = i.inscripcion_id
    JOIN escuela.tareas t ON t.tarea_id = c.tarea_id
    WHERE i.clase_id = $1 AND u.rol = 'alumno'
    GROUP BY u.usuario_id, u.nombre, u.email
    ORDER BY promedio_general DESC
  `, [claseId]);

  // Distribución de calificaciones
  const distribucionResult = await pool.query(`
    SELECT 
      CASE 
        WHEN puntaje >= 90 THEN '90-100'
        WHEN puntaje >= 80 THEN '80-89'
        WHEN puntaje >= 70 THEN '70-79'
        WHEN puntaje >= 60 THEN '60-69'
        ELSE '0-59'
      END as rango,
      COUNT(*) as cantidad,
      ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM escuela.calificaciones c 
                               JOIN escuela.tareas t ON t.tarea_id = c.tarea_id 
                               WHERE t.clase_id = $1), 2) as porcentaje
    FROM escuela.calificaciones c
    JOIN escuela.tareas t ON t.tarea_id = c.tarea_id
    WHERE t.clase_id = $1
    GROUP BY rango
    ORDER BY rango
  `, [claseId]);

  const stats = statsResult.rows[0];

  return {
    tipo: 'calificaciones',
    estadisticas_generales: {
      total_evaluaciones: parseInt(stats.total_evaluaciones),
      total_alumnos_evaluados: parseInt(stats.total_alumnos_evaluados),
      calificacion_minima: parseFloat(stats.calificacion_minima),
      calificacion_maxima: parseFloat(stats.calificacion_maxima),
      calificacion_promedio: parseFloat(stats.calificacion_promedio),
      desviacion_estandar: parseFloat(stats.desviacion_estandar),
      aprobados: parseInt(stats.aprobados),
      reprobados: parseInt(stats.reprobados),
      tasa_aprobacion: stats.total_evaluaciones > 0 ? 
        Math.round((parseInt(stats.aprobados) / parseInt(stats.total_evaluaciones)) * 100) : 0
    },
    alumnos: alumnosResult.rows,
    distribucion_calificaciones: distribucionResult.rows,
    analisis: {
      nivel_dificultad: parseFloat(stats.calificacion_promedio) >= 80 ? 'Bajo' :
                      parseFloat(stats.calificacion_promedio) >= 60 ? 'Moderado' : 'Alto',
      consistencia: parseFloat(stats.desviacion_estandar) < 15 ? 'Alta' :
                   parseFloat(stats.desviacion_estandar) < 25 ? 'Media' : 'Baja'
    }
  };
}

async function generarReporteRendimiento(claseId) {
  const [asistencia, calificaciones] = await Promise.all([
    generarReporteAsistencia(claseId),
    generarReporteCalificaciones(claseId)
  ]);

  // Correlación entre asistencia y calificaciones
  const correlacionResult = await pool.query(`
    SELECT 
      u.usuario_id,
      u.nombre,
      COUNT(a.asistencia_id) as total_asistencias,
      COUNT(CASE WHEN a.estado = 'presente' THEN 1 END) as presentes,
      COUNT(CASE WHEN a.estado = 'tarde' THEN 1 END) as tardes,
      ROUND(
        (COUNT(CASE WHEN a.estado = 'presente' THEN 1 END) + 
         COUNT(CASE WHEN a.estado = 'tarde' THEN 1 END) * 0.5) / 
        GREATEST(COUNT(a.asistencia_id), 1) * 100, 2
      ) as porcentaje_asistencia,
      ROUND(AVG(c.puntaje), 2) as promedio_calificaciones
    FROM escuela.usuarios u
    JOIN escuela.inscripciones i ON i.usuario_id = u.usuario_id
    LEFT JOIN escuela.asistencias a ON a.inscripcion_id = i.inscripcion_id
    LEFT JOIN escuela.calificaciones c ON c.inscripcion_id = i.inscripcion_id
    WHERE i.clase_id = $1 AND u.rol = 'alumno'
    GROUP BY u.usuario_id, u.nombre
  `, [claseId]);

  return {
    tipo: 'rendimiento',
    resumen: {
      promedio_asistencia: asistencia.estadisticas_generales.promedio_asistencia,
      promedio_calificaciones: calificaciones.estadisticas_generales.calificacion_promedio,
      tasa_aprobacion_general: calificaciones.estadisticas_generales.tasa_aprobacion
    },
    correlacion_asistencia_calificaciones: correlacionResult.rows,
    alumnos_destacados: correlacionResult.rows
      .filter(alumno => alumno.promedio_calificaciones >= 85 && alumno.porcentaje_asistencia >= 90)
      .slice(0, 5),
    alumnos_riesgo: correlacionResult.rows
      .filter(alumno => alumno.promedio_calificaciones < 70 || alumno.porcentaje_asistencia < 70)
      .slice(0, 5)
  };
}

async function generarReporteCompleto(claseId) {
  const [asistencia, calificaciones, rendimiento] = await Promise.all([
    generarReporteAsistencia(claseId),
    generarReporteCalificaciones(claseId),
    generarReporteRendimiento(claseId)
  ]);

  return {
    tipo: 'completo',
    periodo: new Date().toISOString().split('T')[0],
    asistencia,
    calificaciones,
    rendimiento,
    resumen_ejecutivo: {
      estado_general: calcularEstadoGeneral(asistencia, calificaciones),
      recomendaciones: generarRecomendaciones(asistencia, calificaciones),
      puntos_fuertes: identificarPuntosFuertes(asistencia, calificaciones),
      areas_mejora: identificarAreasMejora(asistencia, calificaciones)
    }
  };
}

// FUNCIONES AUXILIARES
function generarAlertasAsistencia(alumnos) {
  const alertas = [];
  
  alumnos.forEach(alumno => {
    if (alumno.porcentaje_asistencia < 70) {
      alertas.push({
        tipo: 'CRÍTICO',
        alumno: alumno.nombre,
        mensaje: `Asistencia crítica (${alumno.porcentaje_asistencia}%)`,
        faltas: alumno.faltas
      });
    } else if (alumno.porcentaje_asistencia < 80) {
      alertas.push({
        tipo: 'ADVERTENCIA',
        alumno: alumno.nombre,
        mensaje: `Asistencia baja (${alumno.porcentaje_asistencia}%)`,
        faltas: alumno.faltas
      });
    }
  });

  return alertas;
}

function calcularEstadoGeneral(asistencia, calificaciones) {
  const puntajeAsistencia = asistencia.estadisticas_generales.promedio_asistencia;
  const puntajeCalificaciones = calificaciones.estadisticas_generales.calificacion_promedio;
  
  const promedio = (puntajeAsistencia + puntajeCalificaciones) / 2;
  
  if (promedio >= 85) return 'EXCELENTE';
  if (promedio >= 75) return 'BUENO';
  if (promedio >= 65) return 'REGULAR';
  return 'REQUIERE ATENCIÓN';
}

function generarRecomendaciones(asistencia, calificaciones) {
  const recomendaciones = [];
  
  if (asistencia.estadisticas_generales.promedio_asistencia < 80) {
    recomendaciones.push('Implementar estrategias para mejorar la asistencia');
  }
  
  if (calificaciones.estadisticas_generales.tasa_aprobacion < 80) {
    recomendaciones.push('Revisar metodología de enseñanza y evaluación');
  }
  
  if (asistencia.alertas.length > 0) {
    recomendaciones.push(`Contactar a ${asistencia.alertas.length} alumnos con problemas de asistencia`);
  }
  
  return recomendaciones;
}

function identificarPuntosFuertes(asistencia, calificaciones) {
  const puntos = [];
  
  if (asistencia.estadisticas_generales.promedio_asistencia >= 85) {
    puntos.push('Excelente nivel de asistencia general');
  }
  
  if (calificaciones.estadisticas_generales.tasa_aprobacion >= 85) {
    puntos.push('Alta tasa de aprobación en evaluaciones');
  }
  
  return puntos;
}

function identificarAreasMejora(asistencia, calificaciones) {
  const areas = [];
  
  if (asistencia.estadisticas_generales.faltas > 0) {
    areas.push('Reducir el número de faltas injustificadas');
  }
  
  if (calificaciones.analisis.nivel_dificultad === 'Alto') {
    areas.push('Considerar ajustar el nivel de dificultad de las evaluaciones');
  }
  
  return areas;
}

export default router;