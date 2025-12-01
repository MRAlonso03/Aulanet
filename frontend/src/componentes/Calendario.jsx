import React, { useState, useEffect } from 'react';
import '../estilos/Calendario.css';
import '../estilos/Globales.css';

const Calendario = ({ grupos }) => {
  const [fechaActual, setFechaActual] = useState(new Date());
  const [eventos, setEventos] = useState([]);
  const [mostrarModalEvento, setMostrarModalEvento] = useState(false);
  const [fechaSeleccionada, setFechaSeleccionada] = useState(null);
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  const [mostrarModalEliminar, setMostrarModalEliminar] = useState(false);
  const [alerta, setAlerta] = useState({ mostrar: false, mensaje: '', tipo: '' });
  const [formularioEvento, setFormularioEvento] = useState({ 
    titulo: '', 
    grupo: '',
    fecha: ''
  });

  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  // Mostrar alerta moderna
  const mostrarAlerta = (mensaje, tipo = 'exito') => {
    setAlerta({ mostrar: true, mensaje, tipo });
    setTimeout(() => {
      setAlerta({ mostrar: false, mensaje: '', tipo: '' });
    }, 3000);
  };

  const obtenerDiasEnMes = (fecha) => {
    return new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0).getDate();
  };

  const obtenerPrimerDiaDelMes = (fecha) => {
    return new Date(fecha.getFullYear(), fecha.getMonth(), 1).getDay();
  };

  const cargarEventos = () => {
    const todosEventos = [];
    grupos.forEach(grupo => {
      const claveCalendario = `aulanet_calendar_${grupo.clase_id}`;
      const calendarioGuardado = localStorage.getItem(claveCalendario);
      if (calendarioGuardado) {
        const eventosGrupo = JSON.parse(calendarioGuardado);
        eventosGrupo.forEach(evento => {
          todosEventos.push({ 
            ...evento, 
            grupo: grupo.grupo_nombre,
            materia: grupo.materia_nombre,
            grupoId: grupo.clase_id
          });
        });
      }
    });
    setEventos(todosEventos);
  };

  useEffect(() => {
    cargarEventos();
  }, [grupos]);

  const guardarEvento = () => {
    if (!formularioEvento.titulo.trim()) {
      mostrarAlerta('Por favor ingresa el título del evento', 'error');
      return;
    }

    if (!formularioEvento.fecha) {
      mostrarAlerta('Por favor selecciona una fecha', 'error');
      return;
    }

    const grupoSeleccionado = grupos.find(g => g.grupo_nombre === formularioEvento.grupo);
    if (!grupoSeleccionado) {
      mostrarAlerta('Por favor selecciona un grupo', 'error');
      return;
    }

    const nuevoEvento = {
      id: Date.now(),
      titulo: formularioEvento.titulo.trim(),
      fecha: formularioEvento.fecha, 
      materia: grupoSeleccionado.materia_nombre
    };

    const claveCalendario = `aulanet_calendar_${grupoSeleccionado.clase_id}`;
    const eventosExistentes = JSON.parse(localStorage.getItem(claveCalendario) || '[]');
    const eventosActualizados = [...eventosExistentes, nuevoEvento];
    localStorage.setItem(claveCalendario, JSON.stringify(eventosActualizados));
    
    cargarEventos();
    setMostrarModalEvento(false);
    setFormularioEvento({ titulo: '', grupo: '', fecha: '' });
    mostrarAlerta('Evento agregado correctamente');
  };

  const eliminarEvento = () => {
    if (!eventoSeleccionado) return;

    const claveCalendario = `aulanet_calendar_${eventoSeleccionado.grupoId}`;
    const eventosExistentes = JSON.parse(localStorage.getItem(claveCalendario) || '[]');
    const eventosActualizados = eventosExistentes.filter(evento => evento.id !== eventoSeleccionado.id);
    
    localStorage.setItem(claveCalendario, JSON.stringify(eventosActualizados));
    cargarEventos();
    setMostrarModalEliminar(false);
    setEventoSeleccionado(null);
    mostrarAlerta('Evento eliminado correctamente');
  };

const generarCalendario = () => {
  const diasEnMes = obtenerDiasEnMes(fechaActual);
  const primerDia = obtenerPrimerDiaDelMes(fechaActual);
  const calendario = [];

  const mesAnterior = new Date(fechaActual.getFullYear(), fechaActual.getMonth() - 1, 1);
  const diasEnMesAnterior = obtenerDiasEnMes(mesAnterior);

  for (let i = primerDia - 1; i >= 0; i--) {
    calendario.push({
      fecha: new Date(mesAnterior.getFullYear(), mesAnterior.getMonth(), diasEnMesAnterior - i),
      esMesActual: false,
      eventos: []
    });
  }

  for (let i = 1; i <= diasEnMes; i++) {
    const fecha = new Date(fechaActual.getFullYear(), fechaActual.getMonth(), i);
    
    const fechaStr = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
    
    const eventosDia = eventos.filter(evento => {
      return evento.fecha === fechaStr;
    });
    
    calendario.push({
      fecha,
      esMesActual: true,
      eventos: eventosDia
    });
  }

  const totalCeldas = 42;
  const mesSiguiente = new Date(fechaActual.getFullYear(), fechaActual.getMonth() + 1, 1);
  let contadorDias = 1;

  while (calendario.length < totalCeldas) {
    calendario.push({
      fecha: new Date(mesSiguiente.getFullYear(), mesSiguiente.getMonth(), contadorDias),
      esMesActual: false,
      eventos: []
    });
    contadorDias++;
  }

  return calendario;
};

  const manejarClickFecha = (fecha) => {
    const fechaStr = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
  
    setFechaSeleccionada(fecha);
    setFormularioEvento(prev => ({
        ...prev,
        fecha: fechaStr
    }));
    setMostrarModalEvento(true);
  };

  const manejarClickEvento = (evento, e) => {
    e.stopPropagation();
    setEventoSeleccionado(evento);
    setMostrarModalEliminar(true);
  };

  const diasCalendario = generarCalendario();
  const semanas = [];
  
  for (let i = 0; i < diasCalendario.length; i += 7) {
    semanas.push(diasCalendario.slice(i, i + 7));
  }

  const navegarMes = (direccion) => {
    setFechaActual(prev => {
      const nuevaFecha = new Date(prev);
      nuevaFecha.setMonth(prev.getMonth() + direccion);
      return nuevaFecha;
    });
  };

  const formatearFechaParaInput = (fecha) => {
    if (!fecha) return '';
    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
  };

  return (
    <div className="seccion-calendario">
      {/* Alerta moderna */}
      {alerta.mostrar && (
        <div className={`alerta-moderna ${alerta.tipo}`}>
          <span className="texto-alerta">{alerta.mensaje}</span>
          <button 
            className="cerrar-alerta"
            onClick={() => setAlerta({ mostrar: false, mensaje: '', tipo: '' })}
          >
            ×
          </button>
        </div>
      )}

      <div className="encabezado-seccion">
        <h2>Calendario Escolar</h2>
        <button 
          className="boton-agregar-evento"
          onClick={() => {
            const hoy = new Date();
            setFechaSeleccionada(hoy);
            setFormularioEvento({ 
              titulo: '', 
              grupo: '', 
              fecha: formatearFechaParaInput(hoy)
            });
            setMostrarModalEvento(true);
          }}
        >
          + Agregar Evento
        </button>
      </div>

      <div className="controles-calendario">
        <button onClick={() => navegarMes(-1)}>‹</button>
        <h3>
          {meses[fechaActual.getMonth()]} {fechaActual.getFullYear()}
        </h3>
        <button onClick={() => navegarMes(1)}>›</button>
      </div>

      <div className="cuadricula-calendario">
        {dias.map(dia => (
          <div key={dia} className="encabezado-dia-calendario">{dia}</div>
        ))}
        
        {diasCalendario.map((dia, indice) => (
          <div
            key={indice}
            className={`dia-calendario ${dia.esMesActual ? 'mes-actual' : 'otro-mes'} ${
              dia.fecha.toDateString() === new Date().toDateString() ? 'hoy' : ''
            }`}
            onClick={() => dia.esMesActual && manejarClickFecha(dia.fecha)}
          >
            <div className="numero-dia">{dia.fecha.getDate()}</div>
            <div className="eventos-dia">
              {dia.eventos.map(evento => (
                <div 
                  key={evento.id} 
                  className="marcador-evento"
                  onClick={(e) => manejarClickEvento(evento, e)}
                  title={`Clic para eliminar: ${evento.titulo}`}
                >
                  {evento.titulo}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Modal para agregar evento */}
      {mostrarModalEvento && (
        <div className="superposicion-modal">
          <div className="modal">
            <h3>Agregar Evento</h3>
            <div className="grupo-formulario">
              <label>Título del Evento *:</label>
              <input
                type="text"
                value={formularioEvento.titulo}
                onChange={(e) => setFormularioEvento({...formularioEvento, titulo: e.target.value})}
                placeholder="Ej: Examen Parcial"
                className="entrada-texto"
              />
            </div>
            <div className="grupo-formulario">
              <label>Grupo:</label>
              <select
                value={formularioEvento.grupo}
                onChange={(e) => setFormularioEvento({...formularioEvento, grupo: e.target.value})}
                className="entrada-select"
              >
                <option value="">Selecciona un grupo</option>
                {grupos.map(grupo => (
                  <option key={grupo.clase_id} value={grupo.grupo_nombre}>
                    {grupo.grupo_nombre} - {grupo.materia_nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="grupo-formulario">
              <label>Fecha *:</label>
              <input
                type="date"
                value={formularioEvento.fecha}
                onChange={(e) => setFormularioEvento({...formularioEvento, fecha: e.target.value})}
                className="entrada-fecha"
              />
            </div>
            <div className="acciones-modal">
              <button onClick={() => setMostrarModalEvento(false)}>Cancelar</button>
              <button onClick={guardarEvento} className="primario">Guardar Evento</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para eliminar evento */}
      {mostrarModalEliminar && eventoSeleccionado && (
        <div className="superposicion-modal">
          <div className="modal modal-eliminar">
            <h3>Eliminar Evento</h3>
            <div className="contenido-eliminar">
              <p>¿Estás seguro de que quieres eliminar el evento?</p>
              <div className="info-evento">
                <strong>{eventoSeleccionado.titulo}</strong>
                <br />
                <span>{eventoSeleccionado.grupo} - {eventoSeleccionado.materia}</span>
                <br />
                <span>{new Date(eventoSeleccionado.fecha + 'T00:00:00').toLocaleDateString('es-ES')}</span>
              </div>
            </div>
            <div className="acciones-modal">
              <button onClick={() => setMostrarModalEliminar(false)}>Cancelar</button>
              <button onClick={eliminarEvento} className="peligro">Eliminar Evento</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendario;