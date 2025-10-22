const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { authenticateToken } = require('../middleware/auth');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'aulanet',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

// GET /api/calendario/eventos - Obtener eventos del calendario
router.get('/eventos', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const result = await pool.query(`
      SELECT 
        evento_id,
        titulo,
        descripcion,
        fecha_inicio,
        fecha_fin,
        tipo_evento,
        color,
        clase_id
      FROM escuela.eventos_calendario
      WHERE (fecha_inicio BETWEEN $1 AND $2) 
         OR (fecha_fin BETWEEN $1 AND $2)
         OR (fecha_inicio <= $1 AND fecha_fin >= $2)
      ORDER BY fecha_inicio
    `, [startDate, endDate]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo eventos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/calendario/eventos - Crear nuevo evento
router.post('/eventos', authenticateToken, async (req, res) => {
  try {
    const { titulo, descripcion, fecha_inicio, fecha_fin, tipo_evento, color, clase_id } = req.body;
    
    const result = await pool.query(`
      INSERT INTO escuela.eventos_calendario 
        (titulo, descripcion, fecha_inicio, fecha_fin, tipo_evento, color, clase_id, usuario_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [titulo, descripcion, fecha_inicio, fecha_fin, tipo_evento, color, clase_id, req.user.usuario_id]);

    res.json({ success: true, evento: result.rows[0] });
  } catch (error) {
    console.error('Error creando evento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE /api/calendario/eventos/:id - Eliminar evento
router.delete('/eventos/:id', authenticateToken, async (req, res) => {
  try {
    const eventoId = req.params.id;
    
    await pool.query(
      'DELETE FROM escuela.eventos_calendario WHERE evento_id = $1 AND usuario_id = $2',
      [eventoId, req.user.usuario_id]
    );

    res.json({ success: true, message: 'Evento eliminado exitosamente' });
  } catch (error) {
    console.error('Error eliminando evento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;