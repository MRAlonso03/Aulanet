import express from "express";
import pool from "../database/db.js";

const router = express.Router();

// POST /api/alumnos - Agregar alumno a clase
router.post('/', async (req, res) => {
  try {
    const { nombre, email, clase_id } = req.body;

    // 1. Crear el alumno
    const usuarioResult = await pool.query(
      'INSERT INTO escuela.usuarios (nombre, email, password_hash, rol) VALUES ($1, $2, $3, $4) RETURNING ususario_id',
      [nombre, email, 'temp_password', 'alumno']
    );

    // 2. Inscribir al alumno en la clase
    await pool.query(
      'INSERT INTO escuela.inscripciones (usuario_id, clase_id) VALUES ($1, $2)',
      [usuarioResult.rows[0].usuario_id, clase_id]
    );

    res.json({ 
      success: true, 
      usuario_id: usuarioResult.rows[0].usuario_id,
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
    const usuarioId = req.params.id;

    await pool.query('DELETE FROM escuela.inscripciones WHERE usuario_id = $1 AND clase_id', [usuarioId, clase_id]);

    res.json({ success: true, message: 'Alumno eliminado exitosamente' });
  } catch (error) {
    console.error('Error eliminando alumno:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

export default router;