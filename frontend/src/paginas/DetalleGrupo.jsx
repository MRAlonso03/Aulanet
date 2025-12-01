import React, { useState, useEffect } from 'react';
import GestionAsistencia from '../componentes/GestionAsistencia';
import GestionTareas from '../componentes/GestionTareas';
import GestionExamenes from '../componentes/GestionExamenes';
import '../estilos/DetalleGrupo.css';
import '../estilos/GestionAsistencia.css';

const DetalleGrupo = ({ grupo, onVolver }) => {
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
  const [alerta, setAlerta] = useState(null);

  // Alertas temporales
  useEffect(() => {
    if (alerta) {
      const timer = setTimeout(() => {
        setAlerta(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [alerta]);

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
      setAlerta({ tipo: 'error', mensaje: 'Error al cargar los datos del grupo' });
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
          setAlerta({ tipo: 'exito', mensaje: 'Estudiante actualizado exitosamente' });
        } else {
          const nuevoEstudiante = {
            alumno_id: Date.now(),
            inscripcion_id: Date.now() + 1000,
            nombre: formularioEstudiante.nombre,
            matricula: `ALU${Date.now().toString().slice(-4)}`
          };
          estudiantesActualizados = [...estudiantes, nuevoEstudiante];
          setAlerta({ tipo: 'exito', mensaje: 'Estudiante agregado exitosamente' });
        }
        
        setEstudiantes(estudiantesActualizados);
        guardarEstudiantes(estudiantesActualizados);
        
        setFormularioEstudiante({ nombre: '' });
        setEditandoEstudiante(null);
        setMostrarModalEstudiante(false);
        
      } catch (error) {
        console.error('Error:', error);
        setAlerta({ tipo: 'error', mensaje: 'Error al guardar estudiante' });
      }
    } else {
      setAlerta({ tipo: 'advertencia', mensaje: 'Por favor ingresa el nombre del estudiante' });
    }
  };

  const manejarEliminarEstudiante = async (estudianteId) => {
    try {
      const estudianteEliminado = estudiantes.find(est => est.alumno_id === estudianteId);
      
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
      
      setAlerta({ tipo: 'exito', mensaje: `Estudiante "${estudianteEliminado?.nombre}" eliminado exitosamente` });
      
    } catch (error) {
      console.error('Error:', error);
      setAlerta({ tipo: 'error', mensaje: 'Error al eliminar estudiante' });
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
      setAlerta({ tipo: 'exito', mensaje: 'Tarea agregada exitosamente' });
    } else {
      setAlerta({ tipo: 'advertencia', mensaje: 'Por favor ingresa el título de la tarea' });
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
      setAlerta({ tipo: 'exito', mensaje: 'Examen agregado exitosamente' });
    } else {
      setAlerta({ tipo: 'advertencia', mensaje: 'Por favor ingresa el título del examen' });
    }
  };

  const manejarEliminarTarea = (tareaId) => {
    const tareasActualizadas = { ...datosTareas };
    delete tareasActualizadas[tareaId];
    setDatosTareas(tareasActualizadas);
    guardarTareas(tareasActualizadas);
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
    <div className="detalle-grupo">
      {/* Alertas */}
      {alerta && (
        <div className={`alerta-moderna ${alerta.tipo}`}>
          <span>{alerta.mensaje}</span>
        </div>
      )}

      <div className="encabezado-detalle">
        <button 
          className="boton-volver boton-dinamico"
          onClick={onVolver}
        >
          ← Volver al Inicio
        </button>
        <h2>Grupo {grupo.grupo_nombre} - {grupo.materia_nombre}</h2>
        <button 
          className="boton-agregar-estudiante boton-dinamico"
          onClick={() => {
            setEditandoEstudiante(null);
            setFormularioEstudiante({ nombre: '' });
            setMostrarModalEstudiante(true);
          }}
        >
          + Agregar Estudiante
        </button>
      </div>

      <div className="gestor-grupo">
        <div className="encabezado-gestor">
          <div className="info-grupo">
            <h2>Gestión del Grupo</h2>
            <span className="contador-estudiantes">{estudiantes.length} estudiantes</span>
          </div>
        </div>

        <div className="navegacion-pestañas">
          <button 
            className={`boton-pestaña boton-dinamico ${pestañaActiva === 'asistencia' ? 'activa' : ''}`}
            onClick={() => setPestañaActiva('asistencia')}
          >
            Asistencia
          </button>
          <button 
            className={`boton-pestaña boton-dinamico ${pestañaActiva === 'tareas' ? 'activa' : ''}`}
            onClick={() => setPestañaActiva('tareas')}
          >
            Tareas
          </button>
          <button 
            className={`boton-pestaña boton-dinamico ${pestañaActiva === 'examenes' ? 'activa' : ''}`}
            onClick={() => setPestañaActiva('examenes')}
          >
            Exámenes
          </button>
        </div>

        <div className="contenedor-contenido-pestaña">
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
              grupoPrincipal={{ id: grupo.clase_id, nombre: `${grupo.grupo_nombre} - ${grupo.materia_nombre}` }}
            />
          )}
          
          {pestañaActiva === 'tareas' && (
            <GestionTareas 
              estudiantes={estudiantes}
              datosTareas={datosTareas}
              onAgregarTarea={() => setMostrarModalTarea(true)}
              onCalificacionTarea={manejarCalificacionTarea}
              onEliminarTarea={manejarEliminarTarea}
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
              <button 
                className="secundario boton-dinamico"
                onClick={() => {
                  setMostrarModalEstudiante(false);
                  setEditandoEstudiante(null);
                  setFormularioEstudiante({ nombre: '' });
                }}
              >
                Cancelar
              </button>
              <button 
                className="primario boton-dinamico" 
                onClick={manejarGuardarEstudiante}
              >
                {editandoEstudiante ? 'Actualizar' : 'Agregar'}
              </button>
            </div>
          </div>
        </div>
      )}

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
                placeholder="Ej: Tarea 1"
              />
            </div>
            <div className="acciones-modal">
              <button 
                className="secundario boton-dinamico"
                onClick={() => setMostrarModalTarea(false)}
              >
                Cancelar
              </button>
              <button 
                className="primario boton-dinamico" 
                onClick={manejarAgregarTarea}
              >
                Agregar Tarea
              </button>
            </div>
          </div>
        </div>
      )}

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
            <div className="acciones-modal">
              <button 
                className="secundario boton-dinamico"
                onClick={() => setMostrarModalExamen(false)}
              >
                Cancelar
              </button>
              <button 
                className="primario boton-dinamico" 
                onClick={manejarAgregarExamen}
              >
                Agregar Examen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetalleGrupo;