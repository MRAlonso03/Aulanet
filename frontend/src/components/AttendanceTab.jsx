import React from 'react';

const AttendanceTab = ({ students, classDays, attendanceData, onAttendanceChange }) => {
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
        <div className="unified-container">
          <div className="students-sidebar">
            <div className="sidebar-header-unified">
              <h4>Estudiantes</h4>
              <span className="count-centered">{students.length}</span>
            </div>
            <div className="students-list">
              {students.map(student => (
                <div key={student.alumno_id} className="student-item-compact">
                  <div className="student-info">
                    <div className="student-name">{student.nombre}</div>
                  </div>
                  <div className="student-actions">
                    <button 
                      className="btn-action edit"
                      onClick={() => window.editStudent && window.editStudent(student)}
                      title="Editar estudiante"
                    >
                      <img src="https://i.postimg.cc/gJvFHS8D/editar.png" alt="Editar" />
                    </button>
                    <button 
                      className="btn-action delete"
                      onClick={() => window.deleteStudent && window.deleteStudent(student.alumno_id)}
                      title="Eliminar estudiante"
                    >
                      <img src="https://i.postimg.cc/ryQY22Vy/eliminar.png" alt="Eliminar" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="content-main">
            <div className="content-header">
              <div className="student-spacer"></div>
              {classDays.map((date, index) => (
                <div key={index} className="content-cell-header">
                  {date.toLocaleDateString('es-ES', { 
                    weekday: 'short', 
                    day: 'numeric', 
                    month: 'short' 
                  })}
                </div>
              ))}
            </div>
            
            <div className="content-grid">
              {students.map(student => (
                <div key={student.alumno_id} className="content-row">
                  <div className="student-cell-fixed">
                    <div className="student-name-fixed">{student.nombre}</div>
                  </div>
                  {classDays.map((date, dateIndex) => {
                    const fechaStr = date.toISOString().split('T')[0];
                    const attendanceKey = `${student.inscripcion_id}_${fechaStr}`;
                    const currentStatus = attendanceData[attendanceKey];
                    
                    return (
                      <div key={dateIndex} className="content-cell">
                        <select 
                          value={currentStatus || ''}
                          onChange={(e) => onAttendanceChange(student.inscripcion_id, fechaStr, e.target.value)}
                          className="attendance-select"
                          style={{ 
                            backgroundColor: getAttendanceColor(currentStatus),
                            color: 'white'
                          }}
                        >
                          <option value="">-</option>
                          <option value="presente">Presente</option>
                          <option value="tarde">Tardía</option>
                          <option value="falto">Falta</option>
                        </select>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceTab;