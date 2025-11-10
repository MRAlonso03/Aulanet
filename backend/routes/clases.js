import express from 'express';
import pool from '../database/db.js';

const router = express.Router();

// GET /api/clases - Obtener todas las clases
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                c.clase_id,
                c.grupo_nombre, 
                c.materia_nombre,
                c.asistencia_promedio,
                c.progreso,
                u.nombre as profesor_nombre,
                u.usuario_id as profesor_id
            FROM escuela.clases c
            JOIN escuela.usuarios u ON c.profesor_id = u.usuario_id
            ORDER BY c.grupo_nombre
        `);
        
        res.json({
            success: true,
            clases: result.rows,
            total: result.rowCount
        });
    } catch (error) {
        console.error('Error en GET /api/clases:', error);
        res.status(500).json({ 
            success: false,
            error: 'Error al obtener las clases' 
        });
    }
});

// GET /api/clases/profesor/:profesor_id - Clases por profesor
router.get('/profesor/:profesor_id', async (req, res) => {
    try {
        const { profesor_id } = req.params;
        
        const result = await pool.query(`
            SELECT 
                c.clase_id,
                c.grupo_nombre, 
                c.materia_nombre,
                c.asistencia_promedio,
                c.progreso,
                u.nombre as profesor_nombre,
                COUNT(DISTINCT i.inscripcion_id) as total_alumnos
            FROM escuela.clases c
            JOIN escuela.usuarios u ON c.profesor_id = u.usuario_id
            LEFT JOIN escuela.inscripciones i ON c.clase_id = i.clase_id
            WHERE c.profesor_id = $1
            GROUP BY c.clase_id, c.grupo_nombre, c.materia_nombre, c.asistencia_promedio, c.progreso, u.nombre
            ORDER BY c.grupo_nombre
        `, [profesor_id]);
        
        res.json({
            success: true,
            clases: result.rows,
            total: result.rowCount
        });
    } catch (error) {
        console.error('Error en GET /api/clases/profesor:', error);
        res.status(500).json({ 
            success: false,
            error: 'Error al obtener las clases del profesor' 
        });
    }
});

// GET /api/clases/:id - Obtener clase específica
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(`
            SELECT 
                c.*,
                u.nombre as profesor_nombre,
                u.email as profesor_email,
                cic.nombre as ciclo_escolar
            FROM escuela.clases c
            JOIN escuela.usuarios u ON c.profesor_id = u.usuario_id
            JOIN escuela.ciclos_escolares cic ON c.ciclo_id = cic.ciclo_id
            WHERE c.clase_id = $1
        `, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Clase no encontrada'
            });
        }
        
        res.json({
            success: true,
            clase: result.rows[0]
        });
    } catch (error) {
        console.error('Error en GET /api/clases/:id:', error);
        res.status(500).json({ 
            success: false,
            error: 'Error al obtener la clase' 
        });
    }
});

// POST /api/clases - Crear nueva clase
router.post('/', async (req, res) => {
    try {
        const { grupo_nombre, materia_nombre, profesor_id, ciclo_id } = req.body;
        
        console.log('📥 Creando clase:', req.body);

        // Validar datos requeridos
        if (!grupo_nombre || !materia_nombre) {
            return res.status(400).json({
                success: false,
                error: 'Grupo y materia son requeridos'
            });
        }

        const result = await pool.query(`
            INSERT INTO escuela.clases (grupo_nombre, materia_nombre, profesor_id, ciclo_id)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `, [grupo_nombre, materia_nombre, profesor_id || 1, ciclo_id || 1]);

        res.status(201).json({
            success: true,
            message: 'Clase creada exitosamente',
            clase: result.rows[0]
        });
    } catch (error) {
        console.error('Error en POST /api/clases:', error);
        res.status(500).json({
            success: false,
            error: 'Error al crear la clase'
        });
    }
});

// PUT /api/clases/:id - Actualizar clase
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { grupo_nombre, materia_nombre, asistencia_promedio, progreso } = req.body;
        
        console.log(`📝 Actualizando clase ID: ${id}`, req.body);

        // Verificar que la clase existe
        const claseExistente = await pool.query(
            'SELECT * FROM escuela.clases WHERE clase_id = $1',
            [id]
        );
        
        if (claseExistente.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Clase no encontrada'
            });
        }

        const result = await pool.query(`
            UPDATE escuela.clases 
            SET grupo_nombre = $1, 
                materia_nombre = $2, 
                asistencia_promedio = $3, 
                progreso = $4
            WHERE clase_id = $5
            RETURNING *
        `, [grupo_nombre, materia_nombre, asistencia_promedio, progreso, id]);

        res.json({
            success: true,
            message: 'Clase actualizada exitosamente',
            clase: result.rows[0]
        });
    } catch (error) {
        console.error('Error en PUT /api/clases/:id:', error);
        res.status(500).json({
            success: false,
            error: 'Error al actualizar la clase'
        });
    }
});

// DELETE /api/clases/:id - Eliminar clase
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        console.log(`🗑️ Eliminando clase ID: ${id}`);

        // Verificar que la clase existe
        const claseExistente = await pool.query(
            'SELECT * FROM escuela.clases WHERE clase_id = $1',
            [id]
        );
        
        if (claseExistente.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Clase no encontrada'
            });
        }

        await pool.query('DELETE FROM escuela.clases WHERE clase_id = $1', [id]);

        res.json({
            success: true,
            message: 'Clase eliminada exitosamente'
        });
    } catch (error) {
        console.error('Error en DELETE /api/clases/:id:', error);
        res.status(500).json({
            success: false,
            error: 'Error al eliminar la clase'
        });
    }
});

// GET /api/clases/:id/alumnos - Obtener alumnos de una clase
router.get('/:id/alumnos', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(`
            SELECT 
                u.usuario_id,
                u.nombre,
                u.email,
                i.fecha_inscripcion
            FROM escuela.inscripciones i
            JOIN escuela.usuarios u ON i.usuario_id = u.usuario_id
            WHERE i.clase_id = $1 AND u.rol = 'alumno'
            ORDER BY u.nombre
        `, [id]);
        
        res.json({
            success: true,
            alumnos: result.rows,
            total: result.rowCount
        });
    } catch (error) {
        console.error('Error en GET /api/clases/:id/alumnos:', error);
        res.status(500).json({ 
            success: false,
            error: 'Error al obtener los alumnos de la clase' 
        });
    }
});

export default router;
