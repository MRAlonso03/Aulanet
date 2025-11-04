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

// GET /api/asistencias/clase/:id - Obtener asistencias por clase y fecha
router.get('/clase/:claseId', async (req, res) => {
  try {
    const { claseId } = req.params;
    const { fecha } = req.query;

    const result = await pool.query(`
      SELECT 
        a.inscripcion_id,
        a.estado,
        a.observaciones
      FROM escuela.asistencias a
      JOIN escuela.inscripciones i ON i.inscripcion_id = a.inscripcion_id
      WHERE i.clase_id = $1 AND a.fecha = $2
    `, [claseId, fecha]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo asistencias:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/asistencias - Guardar/actualizar asistencias
router.post('/', async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    const asistencias = req.body;

    for (const asistencia of asistencias) {
      // Verificar si ya existe una asistencia
      const existing = await client.query(
        'SELECT asistencia_id FROM escuela.asistencias WHERE inscripcion_id = $1 AND fecha = $2',
        [asistencia.inscripcion_id, asistencia.fecha]
      );

      if (existing.rows.length > 0) {
        // Actualizar existente
        await client.query(
          `UPDATE escuela.asistencias 
           SET estado = $1, observaciones = $2 
           WHERE inscripcion_id = $3 AND fecha = $4`,
          [asistencia.estado, asistencia.observaciones, asistencia.inscripcion_id, asistencia.fecha]
        );
      } else {
        // Insertar nueva
        await client.query(
          `INSERT INTO escuela.asistencias (inscripcion_id, fecha, estado, observaciones) 
           VALUES ($1, $2, $3, $4)`,
          [asistencia.inscripcion_id, asistencia.fecha, asistencia.estado, asistencia.observaciones]
        );
      }
    }

    await client.query('COMMIT');
    res.json({ success: true, message: 'Asistencias guardadas correctamente' });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error guardando asistencias:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  } finally {
    client.release();
  }
});

module.exports = router;