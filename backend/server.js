import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Para usar __dirname en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (si necesitas servir el frontend)
app.use(express.static(path.join(__dirname, '../frontend')));

// Rutas básicas de ejemplo
app.get('/', (req, res) => {
    res.json({ 
        message: 'API de Aulanet funcionando',
        version: '1.0.0'
    });
});

app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK',
        timestamp: new Date().toISOString()
    });
});

// Ruta para usuarios (ejemplo)
app.get('/api/users', (req, res) => {
    res.json([
        { id: 1, name: 'Usuario 1', email: 'usuario1@example.com' },
        { id: 2, name: 'Usuario 2', email: 'usuario2@example.com' }
    ]);
});

// Manejo de errores 404
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada',
        path: req.originalUrl
    });
});

// Manejo de errores global
app.use((error, req, res, next) => {
    console.error('Error:', error);
    res.status(500).json({
        error: 'Error interno del servidor',
        message: error.message
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor backend corriendo en: http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});
// Ruta para obtener grupos del profesor
app.get('/api/clases/profesor', (req, res) => {
  // Simular datos de prueba
  res.json([
    {
      clase_id: 1,
      grupo_nombre: 'D07',
      materia_nombre: 'Matemáticas',
      asistencia_promedio: 85,
      progreso: 75
    },
    {
      clase_id: 2,
      grupo_nombre: 'A03', 
      materia_nombre: 'Programación',
      asistencia_promedio: 92,
      progreso: 88
    }
  ]);
});

// Ruta para crear grupo
app.post('/api/clases', (req, res) => {
  console.log('📥 Creando grupo:', req.body);
  const { grupo_nombre, materia_nombre } = req.body;
  
  // Simular éxito
  res.json({
    success: true,
    clase_id: Date.now(),
    grupo_nombre,
    materia_nombre
  });
});