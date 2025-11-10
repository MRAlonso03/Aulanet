import express from "express";
import pool from "../database/db.js";

const router = express.Router();

// GET /api/tareas
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                t.*,
                c.grupo_nombre,
                c.materia_nombre,
                u.nombre as profesor_nombre
            FROM escuela.tareas t
            JOIN escuela.clases c ON t.clase_id = c.clase_id
            JOIN escuela.usuarios u ON c.profesor_id = u.usuario_id
            ORDER BY t.fecha_entrega DESC
        `);
        
        res.json({
            success: true,
            tareas: result.rows,
            total: result.rowCount
        });
    } catch (error) {
        console.error('Error en GET /tareas:', error);
        res.status(500).json({
            success: false,
            error: 'Error al obtener las tareas'
        });
    }
});

// POST /api/tareas
router.post('/', async (req, res) => {
    try {
        const { clase_id, titulo, descripcion, tipo, fecha_entrega, puntaje_maximo } = req.body;
        
        const result = await pool.query(`
            INSERT INTO escuela.tareas (clase_id, titulo, descripcion, tipo, fecha_entrega, puntaje_maximo)
            VALUES ($1, $2, $3, $4, $5, $6) 
            RETURNING *
        `, [clase_id, titulo, descripcion, tipo, fecha_entrega, puntaje_maximo]);
        
        res.status(201).json({
            success: true,
            message: 'Tarea creada exitosamente',
            tarea: result.rows[0]
        });
    } catch (error) {
        console.error('Error en POST /tareas:', error);
        res.status(500).json({
            success: false,
            error: 'Error al crear tarea'
        });
    }
});

export default router;