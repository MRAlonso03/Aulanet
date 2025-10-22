import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3000/api';

const GroupManager = ({ group, onBack, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('asistencia');
  const [students, setStudents] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [calificaciones, setCalificaciones] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStudents();
    if (activeTab === 'tareas') loadTareas();
    if (activeTab === 'calificaciones') loadCalificaciones();
  }, [activeTab]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/clases/${group.clase_id}/alumnos`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTareas = async () => {
    // Simulación de carga de tareas
    setTareas([
      { id: 1, titulo: 'Examen Parcial 1', tipo: 'examen', fecha_entrega: '2024-10-15', puntaje_maximo: 100 },
      { id: 2, titulo: 'Proyecto Final', tipo: 'proyecto', fecha_entrega: '2024-11-20', puntaje_maximo: 100 },
      { id: 3, titulo: 'Tarea Semana 5', tipo: 'tarea', fecha_entrega: '2024-10-08', puntaje_maximo: 50 }
    ]);
  };

  const loadCalificaciones = async () => {
    // Simulación de carga de calificaciones
    setCalificaciones({
      1: { 1: 85, 2: 90, 3: 45 },
      2: { 1: 78, 2: 88, 3: 40 },
      3: { 1: 92, 2: 95, 3: 48 }
    });
  };

  const renderAsistenciaTab = () => (
    <div className="tab-content">
      <div className="excel-table-container">
        <table className="excel-table">
          <thead>
            <tr>
              <th>Estudiante</th>
              <th>Matrícula</th>
              <th>Lun 25</th>
              <th>Mar 26</th>
              <th>Mié 27</th>
              <th>Jue 28</th>
              <th>Vie 29</th>
              <th>Asistencia Total</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => (
              <tr key={student.alumno_id}>
                <td className="student-name-cell">{student.nombre}</td>
                <td className="matricula-cell">{student.matricula}</td>
                {[1, 2, 3, 4, 5].map(day => (
                  <td key={day} className="attendance-cell">
                    <select className="attendance-select" defaultValue="presente">
                      <option value="presente">✅</option>
                      <option value="tarde">⏰</option>
                      <option value="falto">❌</option>
                      <option value="justificado">📝</option>
                    </select>
                  </td>
                ))}
                <td className="total-cell">85%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tab-actions">
        <button className="btn-primary">💾 Guardar Asistencias</button>
        <button className="btn-secondary">🔄 Actualizar</button>
      </div>
    </div>
  );

  const renderTareasTab = () => (
    <div className="tab-content">
      <div className="section-header">
        <h3>📝 Gestión de Tareas y Exámenes</h3>
        <button className="btn-primary">➕ Nueva Tarea</button>
      </div>
      
      <div className="tareas-grid">
        {tareas.map(tarea => (
          <div key={tarea.id} className="tarea-card">
            <div className="tarea-header">
              <span className={`tarea-type ${tarea.tipo}`}>{tarea.tipo}</span>
              <span className="tarea-fecha">📅 {tarea.fecha_entrega}</span>
            </div>
            <h4 className="tarea-title">{tarea.titulo}</h4>
            <div className="tarea-actions">
              <button className="btn-small">👁️ Ver</button>
              <button className="btn-small">✏️ Editar</button>
              <button className="btn-small">🗑️ Eliminar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderCalificacionesTab = () => (
    <div className="tab-content">
      <div className="excel-table-container">
        <table className="excel-table">
          <thead>
            <tr>
              <th>Estudiante</th>
              {tareas.map(tarea => (
                <th key={tarea.id}>{tarea.titulo}</th>
              ))}
              <th>Promedio</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => (
              <tr key={student.alumno_id}>
                <td className="student-name-cell">{student.nombre}</td>
                {tareas.map(tarea => (
                  <td key={tarea.id} className="grade-cell">
                    <input 
                      type="number" 
                      min="0" 
                      max={tarea.puntaje_maximo}
                      defaultValue={calificaciones[student.alumno_id]?.[tarea.id] || ''}
                      className="grade-input"
                      placeholder="0-100"
                    />
                  </td>
                ))}
                <td className="average-cell">85%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tab-actions">
        <button className="btn-primary">💾 Guardar Calificaciones</button>
        <button className="btn-secondary">📊 Calcular Promedios</button>
      </div>
    </div>
  );

  return (
    <div className="group-manager">
      <div className="manager-header">
        <button className="back-btn" onClick={onBack}>← Volver al Inicio</button>
        <div className="group-info">
          <h2>{group.grupo_nombre} - {group.materia_nombre}</h2>
          <span className="student-count">{students.length} estudiantes</span>
        </div>
        <div className="header-actions">
          <button className="btn-primary">➕ Agregar Estudiante</button>
          <button className="btn-secondary">📤 Exportar Datos</button>
        </div>
      </div>

      <div className="tabs-navigation">
        <button 
          className={`tab-btn ${activeTab === 'asistencia' ? 'active' : ''}`}
          onClick={() => setActiveTab('asistencia')}
        >
          📅 Asistencia
        </button>
        <button 
          className={`tab-btn ${activeTab === 'tareas' ? 'active' : ''}`}
          onClick={() => setActiveTab('tareas')}
        >
          📝 Tareas & Exámenes
        </button>
        <button 
          className={`tab-btn ${activeTab === 'calificaciones' ? 'active' : ''}`}
          onClick={() => setActiveTab('calificaciones')}
        >
          🎓 Calificaciones
        </button>
        <button 
          className={`tab-btn ${activeTab === 'reportes' ? 'active' : ''}`}
          onClick={() => setActiveTab('reportes')}
        >
          📊 Reportes
        </button>
      </div>

      <div className="tab-content-container">
        {activeTab === 'asistencia' && renderAsistenciaTab()}
        {activeTab === 'tareas' && renderTareasTab()}
        {activeTab === 'calificaciones' && renderCalificacionesTab()}
        {activeTab === 'reportes' && (
          <div className="tab-content">
            <h3>Reportes del Grupo</h3>
            <p>Aquí se mostrarán los reportes específicos del grupo...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupManager;