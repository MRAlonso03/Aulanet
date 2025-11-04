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

// POST /api/alumnos - Agregar alumno a clase
router.post('/', async (req, res) => {
  try {
    const { nombre, matricula, clase_id } = req.body;

    // 1. Crear el alumno
    const alumnoResult = await pool.query(
      'INSERT INTO escuela.alumnos (nombre, matricula) VALUES ($1, $2) RETURNING alumno_id',
      [nombre, matricula]
    );

    // 2. Inscribir al alumno en la clase
    await pool.query(
      'INSERT INTO escuela.inscripciones (alumno_id, clase_id) VALUES ($1, $2)',
      [alumnoResult.rows[0].alumno_id, clase_id]
    );

    res.json({ 
      success: true, 
      alumno_id: alumnoResult.rows[0].alumno_id,
      message: 'Alumno agregado exitosamente' 
    });
  } catch (error) {
    console.error('Error agregando alumno:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE /api/alumnos/:id - Eliminar alumno
router.delete('/:id', async (req, res) => {
  try {
    const alumnoId = req.params.id;

    await pool.query('DELETE FROM escuela.alumnos WHERE alumno_id = $1', [alumnoId]);

    res.json({ success: true, message: 'Alumno eliminado exitosamente' });
  } catch (error) {
    console.error('Error eliminando alumno:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;