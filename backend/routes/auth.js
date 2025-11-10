import express from 'express';
import pool from '../database/db.js';
import bcrypt from 'bcryptjs'; // Cambiado a bcryptjs
import jwt from 'jsonwebtoken';

const router = express.Router();

// Middleware para log de requests
router.use((req, res, next) => {
  console.log('📨 Request recibido:', {
    method: req.method,
    path: req.path,
    body: req.body,
    headers: req.headers['content-type']
  });
  next();
});

// Ruta de login
router.post('/login', async (req, res) => {
  try {
    console.log('🔐 Intento de login - Body recibido:', req.body);
    
    const { email, password } = req.body;

    // Buscar usuario
    console.log('🔍 Buscando usuario:', email);
    const result = await pool.query(
      'SELECT * FROM escuela.usuarios WHERE email = $1',
      [email]
    );

    console.log('🔍 Usuario encontrado:', result.rows.length, 'resultados');

    if (result.rows.length === 0) {
      console.log('❌ Usuario no encontrado');
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      });
    }

    const user = result.rows[0];
    console.log('🔑 Comparando contraseña para usuario:', user.email);
    console.log('🔑 Hash en BD:', user.password_hash);
    console.log('🔑 Password recibido:', password);
    
    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    console.log('✅ Contraseña válida:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('❌ Contraseña inválida');
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      });
    }

    console.log('✅ Login exitoso para:', user.email);

    // Generar token JWT
    const token = jwt.sign(
      { 
        userId: user.usuario_id, 
        email: user.email,
        role: user.rol 
      },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.usuario_id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol
      }
    });

  } catch (error) {
    console.error('❌ Error en login:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
});

export default router;