import React from 'react';

const HomeworkTab = ({ students, homeworkData, onAddHomework, onHomeworkGrade }) => {
  const homeworkList = Object.values(homeworkData);
  
  return (
    <div className="homework-tab">
      <div className="unified-header">
      <div className="header-title">
        <h3>Tareas</h3>
        <span className="items-count">{homeworkList.length} tareas</span>
      </div>
      <div className="header-stats">
        <span className="students-count-header">{students.length} estudiantes</span>
        <button className="add-btn" onClick={onAddHomework}>+ Agregar Tarea</button>
      </div>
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
                </div>
              ))}
            </div>
          </div>
          
          <div className="content-main">
            <div className="content-header">
              <div className="student-spacer"></div>
              {homeworkList.map(homework => (
                <div key={homework.id} className="content-cell-header">
                  <div className="homework-title-header">{homework.titulo}</div>
                </div>
              ))}
            </div>
            
            <div className="content-grid">
              {students.map(student => (
                <div key={student.alumno_id} className="content-row">
                  <div className="student-cell-fixed">
                    <div className="student-name-fixed">{student.nombre}</div>
                  </div>
                  {homeworkList.map(homework => (
                    <div key={homework.id} className="content-cell">
                      <input
                        type="text"
                        placeholder="Calificación"
                        value={homework.calificaciones?.[student.alumno_id] || ''}
                        onChange={(e) => onHomeworkGrade(homework.id, student.alumno_id, e.target.value)}
                        className="grade-input-unified"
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

export default HomeworkTab;