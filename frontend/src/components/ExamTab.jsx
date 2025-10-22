import React from 'react';

const ExamTab = ({ students, examData, onAddExam, onExamGrade }) => {
  const examList = Object.values(examData);
  
  return (
    <div className="exam-tab">
      <div className="unified-header">
      <div className="header-title">
        <h3>Exámenes</h3>
        <span className="items-count">{examList.length} exámenes</span>
      </div>
      <div className="header-stats">
        <span className="students-count-header">{students.length} estudiantes</span>
        <button className="add-btn" onClick={onAddExam}>+ Agregar Examen</button>
      </div>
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
              {examList.map(exam => (
                <div key={exam.id} className="content-cell-header">
                  <div className="exam-title-header">{exam.titulo}</div>
                  <div className="exam-max-header">/{exam.puntaje_maximo}</div>
                </div>
              ))}
            </div>
            
            <div className="content-grid">
              {students.map(student => (
                <div key={student.alumno_id} className="content-row">
                  <div className="student-cell-fixed">
                    <div className="student-name-fixed">{student.nombre}</div>
                  </div>
                  {examList.map(exam => (
                    <div key={exam.id} className="content-cell">
                      <input
                        type="text"
                        placeholder="Puntos"
                        value={exam.calificaciones?.[student.alumno_id] || ''}
                        onChange={(e) => onExamGrade(exam.id, student.alumno_id, e.target.value)}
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
export default ExamTab;