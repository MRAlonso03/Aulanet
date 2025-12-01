import React, { useState, useEffect } from 'react';
import GestionAsistencia from './GestionAsistencia';
import GestionTareas from './GestionTareas';
import GestionExamenes from './GestionExamenes';
import '../estilos/GestionGrupo.css';

const GestionGrupo = ({ grupo, onVolver }) => {
  const [estudiantes, setEstudiantes] = useState([]);
  const [diasClase, setDiasClase] = useState([]);
  const [mostrarModalEstudiante, setMostrarModalEstudiante] = useState(false);
  const [editandoEstudiante, setEditandoEstudiante] = useState(null);
  const [formularioEstudiante, setFormularioEstudiante] = useState({ nombre: '' });
  const [pestañaActiva, setPestañaActiva] = useState('asistencia');
  const [datosAsistencia, setDatosAsistencia] = useState({});
  const [datosTareas, setDatosTareas] = useState({});
  const [datosExamenes, setDatosExamenes] = useState({});
  const [mostrarModalTarea, setMostrarModalTarea] = useState(false);
  const [mostrarModalExamen, setMostrarModalExamen] = useState(false);
  const [formularioTarea, setFormularioTarea] = useState({ titulo: '', descripcion: '' });
  const [formularioExamen, setFormularioExamen] = useState({ titulo: '', descripcion: '' });

  const generarDiasClase = () => {
    if (!grupo.fecha_inicio || !grupo.fecha_fin || !grupo.dias_clase) return [];
    
    const dias = [];
    const fechaInicio = new Date(grupo.fecha_inicio);
    const fechaFin = new Date(grupo.fecha_fin);
    const nombresDias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    
    for (let fecha = new Date(fechaInicio); fecha <= fechaFin; fecha.setDate(fecha.getDate() + 1)) {
      const nombreDia = nombresDias[fecha.getDay()];
      if (grupo.dias_clase.includes(nombreDia)) {
        dias.push(new Date(fecha));
      }
    }
    
    return dias;
  };

  const cargarDatosGrupo = async () => {
    try {
      const claveEstudiantes = `aulanet_students_${grupo.clase_id}`;
      const estudiantesGuardados = localStorage.getItem(claveEstudiantes);
      if (estudiantesGuardados) {
        setEstudiantes(JSON.parse(estudiantesGuardados));
      } else {
        setEstudiantes([]);
      }
      
      const claveAsistencia = `aulanet_attendance_${grupo.clase_id}`;
      const claveTareas = `aulanet_homework_${grupo.clase_id}`;
      const claveExamenes = `aulanet_exams_${grupo.clase_id}`;
      
      setDatosAsistencia(JSON.parse(localStorage.getItem(claveAsistencia) || '{}'));
      setDatosTareas(JSON.parse(localStorage.getItem(claveTareas) || '{}'));
      setDatosExamenes(JSON.parse(localStorage.getItem(claveExamenes) || '{}'));
      
      setDiasClase(generarDiasClase());
      
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    cargarDatosGrupo();
  }, [grupo]);

  const guardarEstudiantes = (estudiantesActualizados) => {
    const claveAlmacenamiento = `aulanet_students_${grupo.clase_id}`;
    localStorage.setItem(claveAlmacenamiento, JSON.stringify(estudiantesActualizados));
  };

  const guardarAsistencia = (asistenciaActualizada) => {
    const claveAlmacenamiento = `aulanet_attendance_${grupo.clase_id}`;
    localStorage.setItem(claveAlmacenamiento, JSON.stringify(asistenciaActualizada));
  };

  const guardarTareas = (tareasActualizadas) => {
    const claveAlmacenamiento = `aulanet_homework_${grupo.clase_id}`;
    localStorage.setItem(claveAlmacenamiento, JSON.stringify(tareasActualizadas));
  };

  const guardarExamenes = (examenesActualizados) => {
    const claveAlmacenamiento = `aulanet_exams_${grupo.clase_id}`;
    localStorage.setItem(claveAlmacenamiento, JSON.stringify(examenesActualizados));
  };

  const manejarGuardarEstudiante = async () => {
    if (formularioEstudiante.nombre) {
      try {
        let estudiantesActualizados;
        
        if (editandoEstudiante) {
          estudiantesActualizados = estudiantes.map(est => 
            est.alumno_id === editandoEstudiante.alumno_id 
              ? { ...est, nombre: formularioEstudiante.nombre }
              : est
          );
        } else {
          const nuevoEstudiante = {
            alumno_id: Date.now(),
            inscripcion_id: Date.now() + 1000,
            nombre: formularioEstudiante.nombre,
            matricula: `ALU${Date.now().toString().slice(-4)}`
          };
          estudiantesActualizados = [...estudiantes, nuevoEstudiante];
        }
        
        setEstudiantes(estudiantesActualizados);
        guardarEstudiantes(estudiantesActualizados);
        
        setFormularioEstudiante({ nombre: '' });
        setEditandoEstudiante(null);
        setMostrarModalEstudiante(false);
        
      } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar estudiante');
      }
    } else {
      alert('Por favor ingresa el nombre del estudiante');
    }
  };

  const manejarEliminarEstudiante = async (estudianteId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este estudiante?')) {
      try {
        const estudiantesActualizados = estudiantes.filter(estudiante => estudiante.alumno_id !== estudianteId);
        setEstudiantes(estudiantesActualizados);
        guardarEstudiantes(estudiantesActualizados);
        
        const asistenciaActualizada = { ...datosAsistencia };
        const tareasActualizadas = { ...datosTareas };
        const examenesActualizados = { ...datosExamenes };
        
        Object.keys(asistenciaActualizada).forEach(clave => {
          if (clave.startsWith(`${estudianteId}_`)) {
            delete asistenciaActualizada[clave];
          }
        });
        
        Object.keys(tareasActualizadas).forEach(idTarea => {
          if (tareasActualizadas[idTarea].calificaciones) {
            delete tareasActualizadas[idTarea].calificaciones[estudianteId];
          }
        });
        
        Object.keys(examenesActualizados).forEach(idExamen => {
          if (examenesActualizados[idExamen].calificaciones) {
            delete examenesActualizados[idExamen].calificaciones[estudianteId];
          }
        });
        
        setDatosAsistencia(asistenciaActualizada);
        setDatosTareas(tareasActualizadas);
        setDatosExamenes(examenesActualizados);
        
        guardarAsistencia(asistenciaActualizada);
        guardarTareas(tareasActualizadas);
        guardarExamenes(examenesActualizados);
        
      } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar estudiante');
      }
    }
  };

  const manejarCambioAsistencia = (inscripcionId, fecha, estado) => {
    const asistenciaActualizada = {
      ...datosAsistencia,
      [`${inscripcionId}_${fecha}`]: estado
    };
    
    setDatosAsistencia(asistenciaActualizada);
    guardarAsistencia(asistenciaActualizada);
  };

  const manejarAgregarTarea = () => {
    if (formularioTarea.titulo) {
      const nuevaTarea = {
        id: Date.now(),
        ...formularioTarea,
        calificaciones: {}
      };
      
      const tareasActualizadas = {
        ...datosTareas,
        [nuevaTarea.id]: nuevaTarea
      };
      
      setDatosTareas(tareasActualizadas);
      guardarTareas(tareasActualizadas);
      setMostrarModalTarea(false);
      setFormularioTarea({ titulo: '', descripcion: '' });
    } else {
      alert('Por favor ingresa el título de la tarea');
    }
  };

  const manejarCalificacionTarea = (idTarea, idEstudiante, calificacion) => {
    const tarea = datosTareas[idTarea];
    if (tarea) {
      const tareasActualizadas = {
        ...datosTareas,
        [idTarea]: {
          ...tarea,
          calificaciones: {
            ...tarea.calificaciones,
            [idEstudiante]: calificacion
          }
        }
      };
      
      setDatosTareas(tareasActualizadas);
      guardarTareas(tareasActualizadas);
    }
  };

  const manejarAgregarExamen = () => {
    if (formularioExamen.titulo) {
      const nuevoExamen = {
        id: Date.now(),
        ...formularioExamen,
        calificaciones: {}
      };
      
      const examenesActualizados = {
        ...datosExamenes,
        [nuevoExamen.id]: nuevoExamen
      };
      
      setDatosExamenes(examenesActualizados);
      guardarExamenes(examenesActualizados);
      setMostrarModalExamen(false);
      setFormularioExamen({ titulo: '', descripcion: '' });
    } else {
      alert('Por favor ingresa el título del examen');
    }
  };

  const manejarCalificacionExamen = (idExamen, idEstudiante, calificacion) => {
    const examen = datosExamenes[idExamen];
    if (examen) {
      const examenesActualizados = {
        ...datosExamenes,
        [idExamen]: {
          ...examen,
          calificaciones: {
            ...examen.calificaciones,
            [idEstudiante]: calificacion
          }
        }
      };
      
      setDatosExamenes(examenesActualizados);
      guardarExamenes(examenesActualizados);
    }
  };

  return (
    <div className="gestion-grupo">
      <div className="encabezado-gestion">
        <button className="boton-volver" onClick={onVolver}>← Volver al Inicio</button>
        <h2>Grupo {grupo.grupo_nombre} - {grupo.materia_nombre}</h2>
        <button 
          className="boton-agregar-estudiante"
          onClick={() => {
            setEditandoEstudiante(null);
            setFormularioEstudiante({ nombre: '' });
            setMostrarModalEstudiante(true);
          }}
        >
          + Agregar Estudiante
        </button>
      </div>

      <div className="contenedor-gestor">
        <div className="encabezado-contenedor">
          <div className="info-grupo">
            <h2>Gestión del Grupo</h2>
            <span className="contador-estudiantes">{estudiantes.length} estudiantes</span>
          </div>
        </div>

        <div className="navegacion-pestañas">
          <button 
            className={`boton-pestaña ${pestañaActiva === 'asistencia' ? 'activa' : ''}`}
            onClick={() => setPestañaActiva('asistencia')}
          >
            📅 Asistencia
          </button>
          <button 
            className={`boton-pestaña ${pestañaActiva === 'tareas' ? 'activa' : ''}`}
            onClick={() => setPestañaActiva('tareas')}
          >
            📝 Tareas
          </button>
          <button 
            className={`boton-pestaña ${pestañaActiva === 'examenes' ? 'activa' : ''}`}
            onClick={() => setPestañaActiva('examenes')}
          >
            🎓 Exámenes
          </button>
        </div>

        <div className="contenido-pestañas">
          {pestañaActiva === 'asistencia' && (
            <GestionAsistencia 
              estudiantes={estudiantes}
              diasClase={diasClase}
              datosAsistencia={datosAsistencia}
              onCambioAsistencia={manejarCambioAsistencia}
              onEditarEstudiante={(estudiante) => {
                setEditandoEstudiante(estudiante);
                setFormularioEstudiante({
                  nombre: estudiante.nombre || ''
                });
                setMostrarModalEstudiante(true);
              }}
              onEliminarEstudiante={manejarEliminarEstudiante}
            />
          )}
          
          {pestañaActiva === 'tareas' && (
            <GestionTareas 
              estudiantes={estudiantes}
              datosTareas={datosTareas}
              onAgregarTarea={() => setMostrarModalTarea(true)}
              onCalificacionTarea={manejarCalificacionTarea}
              onEditarEstudiante={(estudiante) => {
                setEditandoEstudiante(estudiante);
                setFormularioEstudiante({
                  nombre: estudiante.nombre || ''
                });
                setMostrarModalEstudiante(true);
              }}
              onEliminarEstudiante={manejarEliminarEstudiante}
            />
          )}
          
          {pestañaActiva === 'examenes' && (
            <GestionExamenes 
              estudiantes={estudiantes}
              datosExamenes={datosExamenes}
              onAgregarExamen={() => setMostrarModalExamen(true)}
              onCalificacionExamen={manejarCalificacionExamen}
              onEditarEstudiante={(estudiante) => {
                setEditandoEstudiante(estudiante);
                setFormularioEstudiante({
                  nombre: estudiante.nombre || ''
                });
                setMostrarModalEstudiante(true);
              }}
              onEliminarEstudiante={manejarEliminarEstudiante}
            />
          )}
        </div>
      </div>

      {/* Modal Estudiante */}
      {mostrarModalEstudiante && (
        <div className="superposicion-modal">
          <div className="modal">
            <h3>{editandoEstudiante ? 'Editar Estudiante' : 'Agregar Nuevo Estudiante'}</h3>
            <div className="grupo-formulario">
              <label>Nombre del Estudiante:</label>
              <input
                type="text"
                value={formularioEstudiante.nombre}
                onChange={(e) => setFormularioEstudiante({...formularioEstudiante, nombre: e.target.value})}
                placeholder="Ej: Juan Pérez"
              />
            </div>
            <div className="acciones-modal">
              <button onClick={() => {
                setMostrarModalEstudiante(false);
                setEditandoEstudiante(null);
                setFormularioEstudiante({ nombre: '' });
              }}>Cancelar</button>
              <button onClick={manejarGuardarEstudiante} className="primario">
                {editandoEstudiante ? 'Actualizar' : 'Agregar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tarea */}
      {mostrarModalTarea && (
        <div className="superposicion-modal">
          <div className="modal">
            <h3>Agregar Nueva Tarea</h3>
            <div className="grupo-formulario">
              <label>Título de la Tarea:</label>
              <input
                type="text"
                value={formularioTarea.titulo}
                onChange={(e) => setFormularioTarea({...formularioTarea, titulo: e.target.value})}
                placeholder="Ej: Tarea 1 - Álgebra"
              />
            </div>
            <div className="grupo-formulario">
              <label>Descripción:</label>
              <textarea
                value={formularioTarea.descripcion}
                onChange={(e) => setFormularioTarea({...formularioTarea, descripcion: e.target.value})}
                placeholder="Descripción de la tarea..."
                rows="3"
              />
            </div>
            <div className="acciones-modal">
              <button onClick={() => setMostrarModalTarea(false)}>Cancelar</button>
              <button onClick={manejarAgregarTarea} className="primario">Agregar Tarea</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Examen */}
      {mostrarModalExamen && (
        <div className="superposicion-modal">
          <div className="modal">
            <h3>Agregar Nuevo Examen</h3>
            <div className="grupo-formulario">
              <label>Título del Examen:</label>
              <input
                type="text"
                value={formularioExamen.titulo}
                onChange={(e) => setFormularioExamen({...formularioExamen, titulo: e.target.value})}
                placeholder="Ej: Examen Parcial 1"
              />
            </div>
            <div className="grupo-formulario">
              <label>Descripción:</label>
              <textarea
                value={formularioExamen.descripcion}
                onChange={(e) => setFormularioExamen({...formularioExamen, descripcion: e.target.value})}
                placeholder="Descripción del examen..."
                rows="3"
              />
            </div>
            <div className="acciones-modal">
              <button onClick={() => setMostrarModalExamen(false)}>Cancelar</button>
              <button onClick={manejarAgregarExamen} className="primario">Agregar Examen</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionGrupo;