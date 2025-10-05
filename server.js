const express = require('express');
const app = express();

// Ruta de prueba
app.get('/', (req, res) => {
  res.send('Servidor funcionando correctamente 🚀');
});

app.use(express.json());

// Rutas

app.get('/usuarios',(req, res) => {
    res.json([{ id: 1, nombre: "Juan" }, { id: 2, nombre: "Sam"}]);
});

app.post('/asistencia', (req, res) => {
    const { idAlumno, estado } = req.body;
    res.json({ mensaje: `Asistencia registrada para alumno ${idAlumno} con estado ${estado}` });
});

app.put('/usuarios/:id', (req, res) => {
  const id = req.params.id;
  res.json({ mensaje: `Usuario ${id} actualizado` });
});

app.delete('/usuarios/:id', (req, res) => {
  const id = req.params.id;
  res.json({ mensaje: `Usuario ${id} eliminado` });
});

// Iniciar server

const PORT = 3000;

app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));