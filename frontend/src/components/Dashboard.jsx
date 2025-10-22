import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const Dashboard = ({ user, onLogout }) => {
  const [activeSection, setActiveSection] = useState('inicio');
  const [sidebarHover, setSidebarHover] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groups, setGroups] = useState([]);
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [groupForm, setGroupForm] = useState({ 
    name: '', 
    section: '', 
    startDate: '', 
    endDate: '', 
    classDays: [] 
  });
  const [loading, setLoading] = useState(false);
  const [totalStudents, setTotalStudents] = useState(0);

  // Cargar grupos desde localStorage
  const loadGroups = async () => {
    try {
      setLoading(true);
      
      const savedGroups = localStorage.getItem('aulanet_groups');
      
      if (savedGroups) {
        const parsedGroups = JSON.parse(savedGroups);
        setGroups(parsedGroups);
        
        // Calcular total de estudiantes
        let studentCount = 0;
        parsedGroups.forEach(group => {
          const studentsKey = `aulanet_students_${group.clase_id}`;
          const savedStudents = localStorage.getItem(studentsKey);
          if (savedStudents) {
            studentCount += JSON.parse(savedStudents).length;
          }
        });
        setTotalStudents(studentCount);
        
      } else {
        setGroups([]);
        setTotalStudents(0);
      }
      
    } catch (error) {
      console.error('Error cargando grupos:', error);
      setGroups([]);
      setTotalStudents(0);
    } finally {
      setLoading(false);
    }
  };

  // Guardar grupos en localStorage
  const saveGroups = (updatedGroups) => {
    try {
      localStorage.setItem('aulanet_groups', JSON.stringify(updatedGroups));
      
      // Recalcular total de estudiantes
      let studentCount = 0;
      updatedGroups.forEach(group => {
        const studentsKey = `aulanet_students_${group.clase_id}`;
        const savedStudents = localStorage.getItem(studentsKey);
        if (savedStudents) {
          studentCount += JSON.parse(savedStudents).length;
        }
      });
      setTotalStudents(studentCount);
      
    } catch (error) {
      console.error('Error guardando grupos:', error);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const handleAddGroup = async () => {
    if (groupForm.name && groupForm.section && groupForm.startDate && groupForm.endDate && groupForm.classDays.length > 0) {
      try {
        let updatedGroups;
        
        if (editingGroup) {
          // EDITAR grupo existente
          updatedGroups = groups.map(group => 
            group.clase_id === editingGroup.clase_id 
              ? {
                  ...group,
                  grupo_nombre: groupForm.section,
                  materia_nombre: groupForm.name,
                  fecha_inicio: groupForm.startDate,
                  fecha_fin: groupForm.endDate,
                  dias_clase: groupForm.classDays
                }
              : group
          );
        } else {
          // AGREGAR nuevo grupo
          const newGroup = {
            clase_id: Date.now(),
            grupo_nombre: groupForm.section,
            materia_nombre: groupForm.name,
            fecha_inicio: groupForm.startDate,
            fecha_fin: groupForm.endDate,
            dias_clase: groupForm.classDays,
            asistencia_promedio: 0,
            progreso: 0
          };
          updatedGroups = [...groups, newGroup];
        }
        
        setGroups(updatedGroups);
        saveGroups(updatedGroups);
        
        setGroupForm({ name: '', section: '', startDate: '', endDate: '', classDays: [] });
        setEditingGroup(null);
        setShowAddGroupModal(false);
        
      } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar el grupo: ' + error.message);
      }
    } else {
      alert('Por favor completa todos los campos');
    }
  };

  const handleEditGroup = (group) => {
    setEditingGroup(group);
    setGroupForm({
      name: group.materia_nombre || '',
      section: group.grupo_nombre || '',
      startDate: group.fecha_inicio || '',
      endDate: group.fecha_fin || '',
      classDays: group.dias_clase || []
    });
    setShowAddGroupModal(true);
  };

  const handleDeleteGroup = async (groupId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este grupo?')) {
      try {
        const updatedGroups = groups.filter(group => group.clase_id !== groupId);
        setGroups(updatedGroups);
        saveGroups(updatedGroups);
        
        localStorage.removeItem(`aulanet_students_${groupId}`);
        localStorage.removeItem(`aulanet_attendance_${groupId}`);
        localStorage.removeItem(`aulanet_homework_${groupId}`);
        localStorage.removeItem(`aulanet_exams_${groupId}`);
        localStorage.removeItem(`aulanet_calendar_${groupId}`);
        
      } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar el grupo');
      }
    }
  };

  const handleGroupSelect = (group) => {
    setSelectedGroup(group);
    setActiveSection('grupo-detalle');
  };

  const openAddGroupModal = () => {
    setEditingGroup(null);
    setGroupForm({ name: '', section: '', startDate: '', endDate: '', classDays: [] });
    setShowAddGroupModal(true);
  };

  // Obtener próximos eventos desde el calendario
  const getUpcomingEvents = () => {
    const events = [];
    const now = new Date();
    
    groups.forEach(group => {
      const calendarKey = `aulanet_calendar_${group.clase_id}`;
      const savedCalendar = localStorage.getItem(calendarKey);
      
      if (savedCalendar) {
        const calendarEvents = JSON.parse(savedCalendar);
        
        calendarEvents.forEach(event => {
          const eventDate = new Date(event.fecha);
          if (eventDate >= now) {
            events.push({
              ...event,
              grupo: group.grupo_nombre,
              materia: group.materia_nombre
            });
          }
        });
      }
    });
    
    return events
      .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
      .slice(0, 2);
  };

  if (activeSection === 'grupo-detalle' && selectedGroup) {
    return (
      <GroupDetail 
        group={selectedGroup} 
        onBack={() => setActiveSection('inicio')}
        onGroupUpdate={loadGroups}
      />
    );
  }

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div 
        className="sidebar"
        onMouseEnter={() => setSidebarHover(true)}
        onMouseLeave={() => setSidebarHover(false)}
      >
        <div className="sidebar-header">
          <img 
            src="https://i.postimg.cc/B6XgCnRm/Logo.png" 
            alt="AULANET Logo"
            className="sidebar-logo"
          />
          <span className="sidebar-title">AULANET</span>
        </div>

        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeSection === 'inicio' ? 'active' : ''}`}
            onClick={() => setActiveSection('inicio')}
          >
            <img 
              src="https://i.postimg.cc/C56f7xhK/casa.png" 
              alt="Inicio" 
              className="nav-icon"
            />
            <span className="nav-text">Inicio</span>
          </button>

          <button 
            className={`nav-item ${activeSection === 'calendario' ? 'active' : ''}`}
            onClick={() => setActiveSection('calendario')}
          >
            <img 
              src="https://i.postimg.cc/T3bCKZ04/calendario-blanco.png" 
              alt="Calendario" 
              className="nav-icon"
            />
            <span className="nav-text">Calendario</span>
          </button>

          <button 
            className={`nav-item ${activeSection === 'reportes' ? 'active' : ''}`}
            onClick={() => setActiveSection('reportes')}
          >
            <img 
              src="https://i.postimg.cc/tJYqRR76/informe-seo.png" 
              alt="Reportes" 
              className="nav-icon"
            />
            <span className="nav-text">Reportes</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={onLogout}>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <header className="main-header">
          <div className="header-content">
            <h1>¡Hola, {user?.nombre || 'Profesor'}!</h1>
            <p>{totalStudents} Estudiantes te esperan</p>
          </div>
        </header>

        <div className="dashboard-content">
          {activeSection === 'inicio' && (
            <InicioSection 
              groups={groups}
              onGroupSelect={handleGroupSelect}
              onAddGroup={openAddGroupModal}
              onEditGroup={handleEditGroup}
              onDeleteGroup={handleDeleteGroup}
              loading={loading}
              upcomingEvents={getUpcomingEvents()}
              onViewCalendar={() => setActiveSection('calendario')}
            />
          )}

          {activeSection === 'calendario' && (
            <CalendarioSection groups={groups} />
          )}

          {activeSection === 'reportes' && (
            <ReportesSection groups={groups} />
          )}
        </div>
      </div>

      {/* Modal para agregar/editar grupo */}
      {showAddGroupModal && (
        <GroupModal 
          groupForm={groupForm}
          setGroupForm={setGroupForm}
          editingGroup={editingGroup}
          onSave={handleAddGroup}
          onClose={() => {
            setShowAddGroupModal(false);
            setEditingGroup(null);
            setGroupForm({ name: '', section: '', startDate: '', endDate: '', classDays: [] });
          }}
        />
      )}
    </div>
  );
};

// Componente Modal para Grupo
const GroupModal = ({ groupForm, setGroupForm, editingGroup, onSave, onClose }) => {
  const handleDayToggle = (day) => {
    const updatedDays = groupForm.classDays.includes(day)
      ? groupForm.classDays.filter(d => d !== day)
      : [...groupForm.classDays, day];
    
    setGroupForm({ ...groupForm, classDays: updatedDays });
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>{editingGroup ? 'Editar Grupo' : 'Agregar Nuevo Grupo'}</h3>
        
        <div className="form-group">
          <label>Nombre de la Materia:</label>
          <input
            type="text"
            value={groupForm.name}
            onChange={(e) => setGroupForm({...groupForm, name: e.target.value})}
            placeholder="Ej: Matemáticas"
          />
        </div>
        
        <div className="form-group">
          <label>Sección (ID):</label>
          <input
            type="text"
            value={groupForm.section}
            onChange={(e) => setGroupForm({...groupForm, section: e.target.value})}
            placeholder="Ej: D07"
          />
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>Fecha de Inicio:</label>
            <input
              type="date"
              value={groupForm.startDate}
              onChange={(e) => setGroupForm({...groupForm, startDate: e.target.value})}
            />
          </div>
          
          <div className="form-group">
            <label>Fecha de Fin:</label>
            <input
              type="date"
              value={groupForm.endDate}
              onChange={(e) => setGroupForm({...groupForm, endDate: e.target.value})}
            />
          </div>
        </div>
        
        <div className="form-group">
          <label>Días de Clase:</label>
          <div className="days-selector">
            {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'].map(day => (
              <button
                key={day}
                type="button"
                className={`day-btn ${groupForm.classDays.includes(day) ? 'selected' : ''}`}
                onClick={() => handleDayToggle(day)}
              >
                {day.substring(0, 3)}
              </button>
            ))}
          </div>
        </div>
        
        <div className="modal-actions">
          <button onClick={onClose}>Cancelar</button>
          <button onClick={onSave} className="primary">
            {editingGroup ? 'Actualizar' : 'Agregar'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Componente para la sección de Inicio
const InicioSection = ({ groups, onGroupSelect, onAddGroup, onEditGroup, onDeleteGroup, loading, upcomingEvents, onViewCalendar }) => {
  return (
    <div className="inicio-section">
      <div className="welcome-card">
        <h2>Panel de Inicio</h2>
      </div>

      <div className="content-grid">
        <div className="card groups-card">
          <div className="card-header">
            <h3>Grupos Asignados</h3>
            <button className="add-btn" onClick={onAddGroup}>+ Agregar Grupo</button>
          </div>
          
          {loading ? (
            <div className="loading">Cargando grupos...</div>
          ) : groups.length === 0 ? (
            <div className="no-data">
              <p>No hay grupos asignados. ¡Agrega tu primer grupo!</p>
            </div>
          ) : (
            <div className="excel-table-container">
              <table className="excel-table">
                <thead>
                  <tr>
                    <th>Sección</th>
                    <th>Materia</th>
                    <th>Asistencia</th>
                    <th>Progreso</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map(group => (
                    <tr key={group.clase_id} className="table-row">
                      <td className="section-cell">{group.grupo_nombre}</td>
                      <td className="materia-cell">{group.materia_nombre}</td>
                      <td className="attendance-cell">{group.asistencia_promedio || 0}%</td>
                      <td className="progress-cell">{group.progreso || 0}%</td>
                      <td className="actions-cell">
                        <button 
                          className="btn-action view"
                          onClick={() => onGroupSelect(group)}
                          title="Ver grupo"
                        >
                          <img src="https://i.postimg.cc/X7gNbJZq/ojo-abierto.png" alt="Ver" />
                        </button>
                        <button 
                          className="btn-action edit"
                          onClick={() => onEditGroup(group)}
                          title="Editar grupo"
                        >
                          <img src="https://i.postimg.cc/gJvFHS8D/editar.png" alt="Editar" />
                        </button>
                        <button 
                          className="btn-action delete"
                          onClick={() => onDeleteGroup(group.clase_id)}
                          title="Eliminar grupo"
                        >
                          <img src="https://i.postimg.cc/ryQY22Vy/eliminar.png" alt="Eliminar" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card events-card">
          <h3>Próximos eventos</h3>
          <div className="events-list">
            {upcomingEvents.length === 0 ? (
              <div className="no-events">
                <p>No hay eventos próximos</p>
              </div>
            ) : (
              upcomingEvents.map((event, index) => (
                <div key={index} className="event-item">
                  <div className="event-title">{event.titulo}</div>
                  <div className="event-group">{event.grupo} - {event.materia}</div>
                  <div className="event-date">
                    {new Date(event.fecha).toLocaleDateString('es-ES', { 
                      day: 'numeric', 
                      month: 'long',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="calendar-full">
            <button className="calendar-btn" onClick={onViewCalendar}>
              VER CALENDARIO COMPLETO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente para la sección de Calendario
const CalendarioSection = ({ groups }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [eventForm, setEventForm] = useState({ 
    titulo: '', 
    descripcion: '', 
    grupo: '',
    tipo: 'general'
  });

  // Cargar eventos del calendario
  useEffect(() => {
    loadEvents();
  }, [groups]);

  const loadEvents = () => {
    const allEvents = [];
    groups.forEach(group => {
      const calendarKey = `aulanet_calendar_${group.clase_id}`;
      const savedCalendar = localStorage.getItem(calendarKey);
      if (savedCalendar) {
        const groupEvents = JSON.parse(savedCalendar);
        groupEvents.forEach(event => {
          allEvents.push({ 
            ...event, 
            grupo: group.grupo_nombre,
            materia: group.materia_nombre 
          });
        });
      }
    });
    setEvents(allEvents);
  };

  const saveEvent = () => {
    if (eventForm.titulo && eventForm.grupo && selectedDate) {
      const newEvent = {
        id: Date.now(),
        titulo: eventForm.titulo,
        descripcion: eventForm.descripcion,
        fecha: selectedDate.toISOString().split('T')[0],
        tipo: eventForm.tipo
      };

      const selectedGroup = groups.find(g => g.grupo_nombre === eventForm.grupo);
      if (selectedGroup) {
        const calendarKey = `aulanet_calendar_${selectedGroup.clase_id}`;
        const existingEvents = JSON.parse(localStorage.getItem(calendarKey) || '[]');
        const updatedEvents = [...existingEvents, newEvent];
        localStorage.setItem(calendarKey, JSON.stringify(updatedEvents));
        
        loadEvents();
        setShowEventModal(false);
        setEventForm({ titulo: '', descripcion: '', grupo: '', tipo: 'general' });
        alert('✅ Evento agregado correctamente');
      }
    } else {
      alert('Por favor completa todos los campos obligatorios');
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    const days = [];
    const startingDay = firstDay.getDay();
    
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const getEventsForDate = (date) => {
    return events.filter(event => 
      event.fecha === date.toISOString().split('T')[0]
    );
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  return (
    <div className="calendario-section">
      <div className="section-header">
        <h2>Calendario Escolar</h2>
        <button 
          className="add-event-btn"
          onClick={() => {
            setSelectedDate(new Date());
            setShowEventModal(true);
          }}
        >
          + Agregar Evento
        </button>
      </div>

      <div className="calendar-controls">
        <button onClick={() => navigateMonth(-1)}>‹</button>
        <h3>
          {currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
        </h3>
        <button onClick={() => navigateMonth(1)}>›</button>
      </div>

      <div className="calendar-grid">
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
          <div key={day} className="calendar-header">{day}</div>
        ))}
        
        {getDaysInMonth(currentDate).map((date, index) => (
          <div
            key={index}
            className={`calendar-day ${date ? '' : 'empty'} ${
              date && date.toDateString() === new Date().toDateString() ? 'today' : ''
            }`}
            onClick={() => date && setSelectedDate(date)}
          >
            {date && (
              <>
                <div className="day-number">{date.getDate()}</div>
                <div className="day-events">
                  {getEventsForDate(date).map((event, idx) => (
                    <div key={idx} className="calendar-event" title={event.titulo}>
                      • {event.titulo}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {showEventModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Agregar Evento</h3>
            <div className="form-group">
              <label>Título del Evento:</label>
              <input
                type="text"
                value={eventForm.titulo}
                onChange={(e) => setEventForm({...eventForm, titulo: e.target.value})}
                placeholder="Ej: Examen Parcial"
              />
            </div>
            <div className="form-group">
              <label>Descripción:</label>
              <textarea
                value={eventForm.descripcion}
                onChange={(e) => setEventForm({...eventForm, descripcion: e.target.value})}
                placeholder="Descripción del evento..."
                rows="3"
              />
            </div>
            <div className="form-group">
              <label>Grupo:</label>
              <select
                value={eventForm.grupo}
                onChange={(e) => setEventForm({...eventForm, grupo: e.target.value})}
              >
                <option value="">Selecciona un grupo</option>
                {groups.map(group => (
                  <option key={group.clase_id} value={group.grupo_nombre}>
                    {group.grupo_nombre} - {group.materia_nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Tipo de Evento:</label>
              <select
                value={eventForm.tipo}
                onChange={(e) => setEventForm({...eventForm, tipo: e.target.value})}
              >
                <option value="general">General</option>
                <option value="examen">Examen</option>
                <option value="tarea">Tarea</option>
                <option value="reunion">Reunión</option>
              </select>
            </div>
            <div className="form-group">
              <label>Fecha:</label>
              <input
                type="date"
                value={selectedDate ? selectedDate.toISOString().split('T')[0] : ''}
                onChange={(e) => setSelectedDate(new Date(e.target.value))}
              />
            </div>
            <div className="modal-actions">
              <button onClick={() => setShowEventModal(false)}>Cancelar</button>
              <button onClick={saveEvent} className="primary">Guardar Evento</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Componente para la sección de Reportes
const ReportesSection = ({ groups }) => {
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [reportType, setReportType] = useState('asistencia');

  const generateReport = () => {
    if (!selectedGroup) {
      alert('Por favor selecciona un grupo');
      return;
    }

    const reportData = {
      grupo: selectedGroup.grupo_nombre,
      materia: selectedGroup.materia_nombre,
      tipo: reportType,
      fecha: new Date().toLocaleDateString('es-ES')
    };

    console.log('📊 Generando reporte:', reportData);
    alert(`✅ Reporte de ${reportType} generado para ${selectedGroup.grupo_nombre}`);
  };

  return (
    <div className="reportes-section">
      <div className="section-header">
        <h2>Generar Reportes</h2>
      </div>
      
      <div className="report-controls-grid">
        <div className="control-card">
          <label className="control-label">Seleccionar Grupo:</label>
          <select 
            value={selectedGroup?.clase_id || ''} 
            onChange={(e) => setSelectedGroup(groups.find(g => g.clase_id === parseInt(e.target.value)))}
            className="control-select"
          >
            <option value="">Selecciona un grupo</option>
            {groups.map(group => (
              <option key={group.clase_id} value={group.clase_id}>
                {group.grupo_nombre} - {group.materia_nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="control-card">
          <label className="control-label">Tipo de Reporte:</label>
          <select 
            value={reportType} 
            onChange={(e) => setReportType(e.target.value)}
            className="control-select"
          >
            <option value="asistencia">Asistencia</option>
            <option value="calificaciones_generales">Calificaciones Generales</option>
            <option value="calificaciones_examenes">Calificaciones de Exámenes</option>
          </select>
        </div>
      </div>

      {selectedGroup && (
        <div className="report-preview">
          <h3>Vista Previa - Grupo {selectedGroup.grupo_nombre}</h3>
          <div className="stats-grid">
            <div className="stat-card primary">
              <div className="stat-label">Mínimo</div>
              <div className="stat-value">65%</div>
            </div>
            <div className="stat-card success">
              <div className="stat-label">Medio</div>
              <div className="stat-value">82%</div>
            </div>
            <div className="stat-card warning">
              <div className="stat-label">Máximo</div>
              <div className="stat-value">98%</div>
            </div>
          </div>
        </div>
      )}

      <div className="generate-section">
        <button className="generate-btn" onClick={generateReport}>
          📄 Generar Reporte PDF
        </button>
      </div>
    </div>
  );
};

// Componente para pestaña de Asistencia (ESTRUCTURA MEJORADA)
const AttendanceTab = ({ students, classDays, attendanceData, onAttendanceChange, onEditStudent, onDeleteStudent }) => {
  const getAttendanceColor = (estado) => {
    switch(estado) {
      case 'presente': return '#10B981';
      case 'tarde': return '#F59E0B';
      case 'falto': return '#EF4444';
      default: return '#6B7280';
    }
  };

  return (
    <div className="attendance-tab">
      <div className="unified-header">
        <div className="header-title">
          <h3>Asistencia</h3>
          <span className="items-count">{classDays.length} días de clase</span>
        </div>
      </div>
      
      {students.length === 0 ? (
        <div className="no-data">
          <p>No hay estudiantes en este grupo</p>
        </div>
      ) : classDays.length === 0 ? (
        <div className="no-data">
          <p>No hay días de clase configurados para este grupo</p>
        </div>
      ) : (
        <div className="unified-container-improved">
          {/* Sidebar de estudiantes - SOLO LISTA */}
          <div className="students-sidebar-improved">
            <div className="sidebar-header-improved">
              <h4>Estudiantes</h4>
              <span className="count-centered">{students.length}</span>
            </div>
            <div className="students-list-improved">
              {students.map((student, index) => (
                <div 
                  key={student.alumno_id} 
                  className={`student-line ${index % 2 === 0 ? 'even' : 'odd'}`}
                >
                  <div className="student-info-compact">
                    <div className="student-name-line">{student.nombre}</div>
                  </div>
                  <div className="student-actions-compact">
                    <button 
                      className="btn-action edit"
                      onClick={() => onEditStudent(student)}
                      title="Editar estudiante"
                    >
                      <img src="https://i.postimg.cc/gJvFHS8D/editar.png" alt="Editar" />
                    </button>
                    <button 
                      className="btn-action delete"
                      onClick={() => onDeleteStudent(student.alumno_id)}
                      title="Eliminar estudiante"
                    >
                      <img src="https://i.postimg.cc/ryQY22Vy/eliminar.png" alt="Eliminar" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Contenido principal - ASISTENCIA CON SCROLL UNIFICADO */}
          <div className="attendance-main-improved">
            {/* CONTENEDOR CON SCROLL QUE INCLUYE HEADER Y GRID */}
            <div className="attendance-scroll-container">
              {/* Header de fechas - DENTRO DEL CONTENEDOR CON SCROLL */}
              <div className="dates-header-improved">
                <div className="student-header-spacer">Asistencia</div>
                {classDays.map((date, index) => (
                  <div key={index} className="date-header-improved">
                    <div className="date-day-short">
                      {date.toLocaleDateString('es-ES', { weekday: 'short' })}
                    </div>
                    <div className="date-number-bold">
                      {date.getDate()}
                    </div>
                    <div className="date-month-short">
                      {date.toLocaleDateString('es-ES', { month: 'short' })}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Grid de asistencia - DENTRO DEL MISMO CONTENEDOR CON SCROLL */}
              <div className="attendance-grid-improved">
                {students.map((student, rowIndex) => (
                  <div 
                    key={student.alumno_id} 
                    className={`attendance-row-improved ${rowIndex % 2 === 0 ? 'even' : 'odd'}`}
                  >
                    {classDays.map((date, colIndex) => {
                      const fechaStr = date.toISOString().split('T')[0];
                      const attendanceKey = `${student.inscripcion_id}_${fechaStr}`;
                      const currentStatus = attendanceData[attendanceKey];
                      
                      return (
                        <div key={colIndex} className="attendance-cell-improved">
                          <select 
                            value={currentStatus || ''}
                            onChange={(e) => onAttendanceChange(student.inscripcion_id, fechaStr, e.target.value)}
                            className="attendance-select-improved"
                            style={{ 
                              backgroundColor: getAttendanceColor(currentStatus),
                              color: 'white'
                            }}
                          >
                            <option value="">-</option>
                            <option value="presente">P</option>
                            <option value="tarde">T</option>
                            <option value="falto">F</option>
                          </select>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Componente para pestaña de Tareas (ESTRUCTURA MEJORADA)
const HomeworkTab = ({ students, homeworkData, onAddHomework, onHomeworkGrade }) => {
  const homeworkList = Object.values(homeworkData);
  
  return (
    <div className="homework-tab">
      <div className="unified-header">
        <div className="header-title">
          <h3>Tareas</h3>
          <span className="items-count">{homeworkList.length} tareas</span>
        </div>
        <button className="add-btn" onClick={onAddHomework}>+ Agregar Tarea</button>
      </div>
      
      {homeworkList.length === 0 ? (
        <div className="no-data">
          <p>No hay tareas asignadas</p>
        </div>
      ) : students.length === 0 ? (
        <div className="no-data">
          <p>No hay estudiantes en este grupo</p>
        </div>
      ) : (
        <div className="unified-container-improved">
          {/* Sidebar de estudiantes - SOLO LISTA */}
          <div className="students-sidebar-improved">
            <div className="sidebar-header-improved">
              <h4>Estudiantes</h4>
              <span className="count-centered">{students.length}</span>
            </div>
            <div className="students-list-improved">
              {students.map((student, index) => (
                <div 
                  key={student.alumno_id} 
                  className={`student-line ${index % 2 === 0 ? 'even' : 'odd'}`}
                >
                  <div className="student-name-line">{student.nombre}</div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Contenido principal - TAREAS */}
          <div className="homework-main-improved">
            {/* Header de tareas */}
            <div className="tasks-header-improved">
              <div className="student-header-spacer">Calificaciones</div>
              {homeworkList.map(homework => (
                <div key={homework.id} className="task-header-improved">
                  <div className="task-title-header">{homework.titulo}</div>
                </div>
              ))}
            </div>
            
            {/* Grid de calificaciones - ALINEADO CON ESTUDIANTES */}
            <div className="tasks-grid-improved">
              {students.map((student, rowIndex) => (
                <div 
                  key={student.alumno_id} 
                  className={`task-row-improved ${rowIndex % 2 === 0 ? 'even' : 'odd'}`}
                >
                  {homeworkList.map(homework => (
                    <div key={homework.id} className="task-cell-improved">
                      <input
                        type="text"
                        placeholder="Calif."
                        value={homework.calificaciones?.[student.alumno_id] || ''}
                        onChange={(e) => onHomeworkGrade(homework.id, student.alumno_id, e.target.value)}
                        className="grade-input-improved"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Componente para pestaña de Exámenes (ESTRUCTURA MEJORADA)
const ExamTab = ({ students, examData, onAddExam, onExamGrade }) => {
  const examList = Object.values(examData);
  
  return (
    <div className="exam-tab">
      <div className="unified-header">
        <div className="header-title">
          <h3>Exámenes</h3>
          <span className="items-count">{examList.length} exámenes</span>
        </div>
        <button className="add-btn" onClick={onAddExam}>+ Agregar Examen</button>
      </div>
      
      {examList.length === 0 ? (
        <div className="no-data">
          <p>No hay exámenes programados</p>
        </div>
      ) : students.length === 0 ? (
        <div className="no-data">
          <p>No hay estudiantes en este grupo</p>
        </div>
      ) : (
        <div className="unified-container-improved">
          {/* Sidebar de estudiantes - SOLO LISTA */}
          <div className="students-sidebar-improved">
            <div className="sidebar-header-improved">
              <h4>Estudiantes</h4>
              <span className="count-centered">{students.length}</span>
            </div>
            <div className="students-list-improved">
              {students.map((student, index) => (
                <div 
                  key={student.alumno_id} 
                  className={`student-line ${index % 2 === 0 ? 'even' : 'odd'}`}
                >
                  <div className="student-name-line">{student.nombre}</div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Contenido principal - EXÁMENES */}
          <div className="exam-main-improved">
            {/* Header de exámenes */}
            <div className="exams-header-improved">
              <div className="student-header-spacer">Calificaciones</div>
              {examList.map(exam => (
                <div key={exam.id} className="exam-header-improved">
                  <div className="exam-title-header">{exam.titulo}</div>
                </div>
              ))}
            </div>
            
            {/* Grid de calificaciones - ALINEADO CON ESTUDIANTES */}
            <div className="exams-grid-improved">
              {students.map((student, rowIndex) => (
                <div 
                  key={student.alumno_id} 
                  className={`exam-row-improved ${rowIndex % 2 === 0 ? 'even' : 'odd'}`}
                >
                  {examList.map(exam => (
                    <div key={exam.id} className="exam-cell-improved">
                      <input
                        type="text"
                        placeholder="Puntos"
                        value={exam.calificaciones?.[student.alumno_id] || ''}
                        onChange={(e) => onExamGrade(exam.id, student.alumno_id, e.target.value)}
                        className="grade-input-improved"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Componente para el detalle del grupo
const GroupDetail = ({ group, onBack, onGroupUpdate }) => {
  const [students, setStudents] = useState([]);
  const [classDays, setClassDays] = useState([]);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState({ nombre: '' });
  const [activeTab, setActiveTab] = useState('asistencia');
  const [attendanceData, setAttendanceData] = useState({});
  const [homeworkData, setHomeworkData] = useState({});
  const [examData, setExamData] = useState({});
  const [showHomeworkModal, setShowHomeworkModal] = useState(false);
  const [showExamModal, setShowExamModal] = useState(false);
  const [homeworkForm, setHomeworkForm] = useState({ titulo: '', descripcion: '' });
  const [examForm, setExamForm] = useState({ titulo: '', descripcion: '' });

  // Generar días de clase basados en las fechas y días configurados
  const generateClassDays = () => {
    if (!group.fecha_inicio || !group.fecha_fin || !group.dias_clase) return [];
    
    const days = [];
    const startDate = new Date(group.fecha_inicio);
    const endDate = new Date(group.fecha_fin);
    const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    
    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      const dayName = dayNames[date.getDay()];
      if (group.dias_clase.includes(dayName)) {
        days.push(new Date(date));
      }
    }
    
    return days;
  };

  // Cargar datos del grupo
  const loadGroupData = async () => {
    try {
      // Cargar estudiantes
      const studentsKey = `aulanet_students_${group.clase_id}`;
      const savedStudents = localStorage.getItem(studentsKey);
      if (savedStudents) {
        setStudents(JSON.parse(savedStudents));
      } else {
        setStudents([]);
      }
      
      // Cargar otros datos
      const attendanceKey = `aulanet_attendance_${group.clase_id}`;
      const homeworkKey = `aulanet_homework_${group.clase_id}`;
      const examKey = `aulanet_exams_${group.clase_id}`;
      
      setAttendanceData(JSON.parse(localStorage.getItem(attendanceKey) || '{}'));
      setHomeworkData(JSON.parse(localStorage.getItem(homeworkKey) || '{}'));
      setExamData(JSON.parse(localStorage.getItem(examKey) || '{}'));
      
      // Generar días de clase
      setClassDays(generateClassDays());
      
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    loadGroupData();
  }, [group]);

  // Guardar estudiantes
  const saveStudents = (updatedStudents) => {
    const storageKey = `aulanet_students_${group.clase_id}`;
    localStorage.setItem(storageKey, JSON.stringify(updatedStudents));
  };

  // Guardar asistencia
  const saveAttendance = (updatedAttendance) => {
    const storageKey = `aulanet_attendance_${group.clase_id}`;
    localStorage.setItem(storageKey, JSON.stringify(updatedAttendance));
  };

  // Guardar tareas
  const saveHomework = (updatedHomework) => {
    const storageKey = `aulanet_homework_${group.clase_id}`;
    localStorage.setItem(storageKey, JSON.stringify(updatedHomework));
  };

  // Guardar exámenes
  const saveExams = (updatedExams) => {
    const storageKey = `aulanet_exams_${group.clase_id}`;
    localStorage.setItem(storageKey, JSON.stringify(updatedExams));
  };

  // Manejar estudiantes (SOLO NOMBRE)
  const handleSaveStudent = async () => {
    if (studentForm.nombre) {
      try {
        let updatedStudents;
        
        if (editingStudent) {
          // Editar estudiante existente
          updatedStudents = students.map(s => 
            s.alumno_id === editingStudent.alumno_id 
              ? { ...s, nombre: studentForm.nombre }
              : s
          );
        } else {
          // Agregar nuevo estudiante
          const newStudent = {
            alumno_id: Date.now(),
            inscripcion_id: Date.now() + 1000,
            nombre: studentForm.nombre,
            matricula: `ALU${Date.now().toString().slice(-4)}` // Matrícula automática
          };
          updatedStudents = [...students, newStudent];
        }
        
        setStudents(updatedStudents);
        saveStudents(updatedStudents);
        
        setStudentForm({ nombre: '' });
        setEditingStudent(null);
        setShowStudentModal(false);
        
      } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar estudiante');
      }
    } else {
      alert('Por favor ingresa el nombre del estudiante');
    }
  };

  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setStudentForm({
      nombre: student.nombre || ''
    });
    setShowStudentModal(true);
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este estudiante?')) {
      try {
        // Eliminar solo el estudiante específico
        const updatedStudents = students.filter(student => student.alumno_id !== studentId);
        setStudents(updatedStudents);
        saveStudents(updatedStudents);
        
        // También eliminar sus datos de asistencia, tareas y exámenes
        const updatedAttendance = { ...attendanceData };
        const updatedHomework = { ...homeworkData };
        const updatedExams = { ...examData };
        
        // Eliminar datos de asistencia del estudiante
        Object.keys(updatedAttendance).forEach(key => {
          if (key.startsWith(`${studentId}_`)) {
            delete updatedAttendance[key];
          }
        });
        
        // Eliminar calificaciones del estudiante en tareas y exámenes
        Object.keys(updatedHomework).forEach(homeworkId => {
          if (updatedHomework[homeworkId].calificaciones) {
            delete updatedHomework[homeworkId].calificaciones[studentId];
          }
        });
        
        Object.keys(updatedExams).forEach(examId => {
          if (updatedExams[examId].calificaciones) {
            delete updatedExams[examId].calificaciones[studentId];
          }
        });
        
        setAttendanceData(updatedAttendance);
        setHomeworkData(updatedHomework);
        setExamData(updatedExams);
        
        saveAttendance(updatedAttendance);
        saveHomework(updatedHomework);
        saveExams(updatedExams);
        
      } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar estudiante');
      }
    }
  };

  // Manejar asistencia
  const handleAttendanceChange = (inscripcionId, fecha, estado) => {
    const updatedAttendance = {
      ...attendanceData,
      [`${inscripcionId}_${fecha}`]: estado
    };
    
    setAttendanceData(updatedAttendance);
    saveAttendance(updatedAttendance);
  };

  // Manejar tareas
  const handleAddHomework = () => {
    if (homeworkForm.titulo) {
      const newHomework = {
        id: Date.now(),
        ...homeworkForm,
        calificaciones: {}
      };
      
      const updatedHomework = {
        ...homeworkData,
        [newHomework.id]: newHomework
      };
      
      setHomeworkData(updatedHomework);
      saveHomework(updatedHomework);
      setShowHomeworkModal(false);
      setHomeworkForm({ titulo: '', descripcion: '' });
    } else {
      alert('Por favor ingresa el título de la tarea');
    }
  };

  const handleHomeworkGrade = (homeworkId, studentId, calificacion) => {
    const homework = homeworkData[homeworkId];
    if (homework) {
      const updatedHomework = {
        ...homeworkData,
        [homeworkId]: {
          ...homework,
          calificaciones: {
            ...homework.calificaciones,
            [studentId]: calificacion
          }
        }
      };
      
      setHomeworkData(updatedHomework);
      saveHomework(updatedHomework);
    }
  };

  // Manejar exámenes (SIN PUNTAJE MÁXIMO)
  const handleAddExam = () => {
    if (examForm.titulo) {
      const newExam = {
        id: Date.now(),
        ...examForm,
        calificaciones: {}
      };
      
      const updatedExams = {
        ...examData,
        [newExam.id]: newExam
      };
      
      setExamData(updatedExams);
      saveExams(updatedExams);
      setShowExamModal(false);
      setExamForm({ titulo: '', descripcion: '' });
    } else {
      alert('Por favor ingresa el título del examen');
    }
  };

  const handleExamGrade = (examId, studentId, calificacion) => {
    const exam = examData[examId];
    if (exam) {
      const updatedExams = {
        ...examData,
        [examId]: {
          ...exam,
          calificaciones: {
            ...exam.calificaciones,
            [studentId]: calificacion
          }
        }
      };
      
      setExamData(updatedExams);
      saveExams(updatedExams);
    }
  };

  return (
    <div className="group-detail">
      <div className="detail-header">
        <button className="back-btn" onClick={onBack}>← Volver al Inicio</button>
        <h2>Grupo {group.grupo_nombre} - {group.materia_nombre}</h2>
        <button 
          className="add-student-btn"
          onClick={() => {
            setEditingStudent(null);
            setStudentForm({ nombre: '' });
            setShowStudentModal(true);
          }}
        >
          + Agregar Estudiante
        </button>
      </div>

      <div className="group-manager">
        <div className="manager-header">
          <div className="group-info">
            <h2>Gestión del Grupo</h2>
            <span className="student-count">{students.length} estudiantes</span>
          </div>
        </div>

        <div className="tabs-navigation">
          <button 
            className={`tab-btn ${activeTab === 'asistencia' ? 'active' : ''}`}
            onClick={() => setActiveTab('asistencia')}
          >
            Asistencia
          </button>
          <button 
            className={`tab-btn ${activeTab === 'tareas' ? 'active' : ''}`}
            onClick={() => setActiveTab('tareas')}
          >
            Tareas
          </button>
          <button 
            className={`tab-btn ${activeTab === 'examenes' ? 'active' : ''}`}
            onClick={() => setActiveTab('examenes')}
          >
            Exámenes
          </button>
        </div>

        <div className="tab-content-container">
          {activeTab === 'asistencia' && (
            <AttendanceTab 
              students={students}
              classDays={classDays}
              attendanceData={attendanceData}
              onAttendanceChange={handleAttendanceChange}
              onEditStudent={handleEditStudent}
              onDeleteStudent={handleDeleteStudent}
            />
          )}
          
          {activeTab === 'tareas' && (
            <HomeworkTab 
              students={students}
              homeworkData={homeworkData}
              onAddHomework={() => setShowHomeworkModal(true)}
              onHomeworkGrade={handleHomeworkGrade}
              onEditStudent={handleEditStudent}
              onDeleteStudent={handleDeleteStudent}
            />
          )}
          
          {activeTab === 'examenes' && (
            <ExamTab 
              students={students}
              examData={examData}
              onAddExam={() => setShowExamModal(true)}
              onExamGrade={handleExamGrade}
              onEditStudent={handleEditStudent}
              onDeleteStudent={handleDeleteStudent}
            />
          )}
        </div>
      </div>

      {/* Modal para estudiantes */}
      {showStudentModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingStudent ? 'Editar Estudiante' : 'Agregar Nuevo Estudiante'}</h3>
            <div className="form-group">
              <label>Nombre del Estudiante:</label>
              <input
                type="text"
                value={studentForm.nombre}
                onChange={(e) => setStudentForm({...studentForm, nombre: e.target.value})}
                placeholder="Ej: Juan Pérez"
              />
            </div>
            <div className="modal-actions">
              <button onClick={() => {
                setShowStudentModal(false);
                setEditingStudent(null);
                setStudentForm({ nombre: '' });
              }}>Cancelar</button>
              <button onClick={handleSaveStudent} className="primary">
                {editingStudent ? 'Actualizar' : 'Agregar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para tareas */}
      {showHomeworkModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Agregar Nueva Tarea</h3>
            <div className="form-group">
              <label>Título de la Tarea:</label>
              <input
                type="text"
                value={homeworkForm.titulo}
                onChange={(e) => setHomeworkForm({...homeworkForm, titulo: e.target.value})}
                placeholder="Ej: Tarea 1 - Álgebra"
              />
            </div>
            <div className="form-group">
              <label>Descripción:</label>
              <textarea
                value={homeworkForm.descripcion}
                onChange={(e) => setHomeworkForm({...homeworkForm, descripcion: e.target.value})}
                placeholder="Descripción de la tarea..."
                rows="3"
              />
            </div>
            <div className="modal-actions">
              <button onClick={() => setShowHomeworkModal(false)}>Cancelar</button>
              <button onClick={handleAddHomework} className="primary">Agregar Tarea</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para exámenes (SIN PUNTAJE MÁXIMO) */}
      {showExamModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Agregar Nuevo Examen</h3>
            <div className="form-group">
              <label>Título del Examen:</label>
              <input
                type="text"
                value={examForm.titulo}
                onChange={(e) => setExamForm({...examForm, titulo: e.target.value})}
                placeholder="Ej: Examen Parcial 1"
              />
            </div>
            <div className="form-group">
              <label>Descripción:</label>
              <textarea
                value={examForm.descripcion}
                onChange={(e) => setExamForm({...examForm, descripcion: e.target.value})}
                placeholder="Descripción del examen..."
                rows="3"
              />
            </div>
            <div className="modal-actions">
              <button onClick={() => setShowExamModal(false)}>Cancelar</button>
              <button onClick={handleAddExam} className="primary">Agregar Examen</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;