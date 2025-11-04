const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'aulanet',
  password: 'password',
  port: 5432,
});

// GET /api/reportes/:tipo/:claseId - Generar reportes
router.get('/:tipo/:claseId', async (req, res) => {
  try {
    const { tipo, claseId } = req.params;

    let reporte = {};

    if (tipo === 'asistencia') {
      // Reporte de asistencia
      const result = await pool.query(`
        SELECT 
          COUNT(*) as total_clases,
          COUNT(CASE WHEN estado = 'presente' THEN 1 END) as presentes,
          COUNT(CASE WHEN estado = 'tarde' THEN 1 END) as tardes,
          COUNT(CASE WHEN estado = 'falto' THEN 1 END) as faltas
        FROM escuela.asistencias a
        JOIN escuela.inscripciones i ON i.inscripcion_id = a.inscripcion_id
        WHERE i.clase_id = $1
      `, [claseId]);

      const data = result.rows[0];
      reporte = {
        totalClases: data.total_clases,
        presentes: data.presentes,
        tardes: data.tardes,
        faltas: data.faltas,
        promedioAsistencia: data.total_clases > 0 ? 
          Math.round(((data.presentes + data.tardes * 0.5) / data.total_clases) * 100) : 0
      };
    } else if (tipo === 'examenes' || tipo === 'finales') {
      // Reporte de calificaciones (demo)
      reporte = {
        minGrade: 65,
        averageGrade: 82,
        maxGrade: 98,
        totalStudents: 25,
        passingRate: 88
      };
    }

    res.json(reporte);
  } catch (error) {
    console.error('Error generando reporte:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;