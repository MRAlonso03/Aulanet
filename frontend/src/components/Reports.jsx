import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3000/api';

const Reports = ({ groups }) => {
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [reportType, setReportType] = useState('asistencia');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateReport = async () => {
    if (!selectedGroup) {
      alert('Por favor selecciona un grupo');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/reportes/${reportType}/${selectedGroup.clase_id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setReportData(data);
      } else {
        alert('Error al generar el reporte');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al generar el reporte');
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = () => {
    // Simulación de exportación PDF
    alert(`Exportando reporte de ${reportType} para ${selectedGroup.grupo_nombre} en PDF`);
  };

  const exportToExcel = () => {
    // Simulación de exportación Excel
    alert(`Exportando reporte de ${reportType} para ${selectedGroup.grupo_nombre} en Excel`);
  };

  return (
    <div className="reportes-section">
      <div className="section-header">
        <h2>📊 Generar Reportes</h2>
        <p>Selecciona un grupo y tipo de reporte para generar estadísticas detalladas</p>
      </div>
      
      <div className="report-controls-grid">
        <div className="control-card">
          <label className="control-label">Seleccionar Grupo:</label>
          <select 
            value={selectedGroup?.clase_id || ''} 
            onChange={(e) => {
              const group = groups.find(g => g.clase_id === parseInt(e.target.value));
              setSelectedGroup(group);
              setReportData(null);
            }}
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
            onChange={(e) => {
              setReportType(e.target.value);
              setReportData(null);
            }}
            className="control-select"
          >
            <option value="asistencia">📅 Asistencia</option>
            <option value="examenes">📝 Calificaciones de Exámenes</option>
            <option value="finales">🎓 Calificaciones Finales</option>
            <option value="rendimiento">📈 Rendimiento General</option>
          </select>
        </div>

        <div className="control-card">
          <label className="control-label">Acciones:</label>
          <div className="action-buttons">
            <button 
              className="generate-btn primary"
              onClick={generateReport}
              disabled={loading || !selectedGroup}
            >
              {loading ? '🔄 Generando...' : '📄 Generar Reporte'}
            </button>
          </div>
        </div>
      </div>

      {reportData && (
        <div className="report-results">
          <div className="report-header">
            <h3>Reporte de {reportType} - {selectedGroup.grupo_nombre}</h3>
            <div className="export-buttons">
              <button className="export-btn pdf" onClick={exportToPDF}>📥 PDF</button>
              <button className="export-btn excel" onClick={exportToExcel}>📥 Excel</button>
            </div>
          </div>

          {reportType === 'asistencia' && (
            <div className="stats-grid">
              <div className="stat-card primary">
                <div className="stat-icon">✅</div>
                <div className="stat-value">{reportData.presentes || 0}</div>
                <div className="stat-label">Presentes</div>
              </div>
              <div className="stat-card warning">
                <div className="stat-icon">⏰</div>
                <div className="stat-value">{reportData.tardes || 0}</div>
                <div className="stat-label">Tardanzas</div>
              </div>
              <div className="stat-card danger">
                <div className="stat-icon">❌</div>
                <div className="stat-value">{reportData.faltas || 0}</div>
                <div className="stat-label">Faltas</div>
              </div>
              <div className="stat-card success">
                <div className="stat-icon">📊</div>
                <div className="stat-value">{reportData.promedioAsistencia || 0}%</div>
                <div className="stat-label">Promedio Asistencia</div>
              </div>
            </div>
          )}

          {reportType === 'examenes' && (
            <div className="stats-grid">
              <div className="stat-card info">
                <div className="stat-icon">📚</div>
                <div className="stat-value">{reportData.minGrade || 0}%</div>
                <div className="stat-label">Calificación Mínima</div>
              </div>
              <div className="stat-card success">
                <div className="stat-icon">📊</div>
                <div className="stat-value">{reportData.averageGrade || 0}%</div>
                <div className="stat-label">Promedio General</div>
              </div>
              <div className="stat-card primary">
                <div className="stat-icon">🏆</div>
                <div className="stat-value">{reportData.maxGrade || 0}%</div>
                <div className="stat-label">Calificación Máxima</div>
              </div>
              <div className="stat-card warning">
                <div className="stat-icon">🎯</div>
                <div className="stat-value">{reportData.passingRate || 0}%</div>
                <div className="stat-label">Tasa de Aprobación</div>
              </div>
            </div>
          )}

          <div className="chart-placeholder">
            <div className="chart-header">
              <h4>Gráfica de {reportType === 'asistencia' ? 'Asistencia' : 'Rendimiento'}</h4>
            </div>
            <div className="chart-content">
              <div className="bar-chart">
                {[65, 82, 90, 78, 85, 88, 92].map((value, index) => (
                  <div key={index} className="bar-container">
                    <div 
                      className="bar" 
                      style={{ height: `${value}%` }}
                      title={`${value}%`}
                    ></div>
                    <div className="bar-label">S{index + 1}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {!reportData && selectedGroup && (
        <div className="report-placeholder">
          <div className="placeholder-icon">📊</div>
          <h3>Selecciona un tipo de reporte y genera estadísticas</h3>
          <p>Podrás ver gráficas detalladas y exportar los resultados</p>
        </div>
      )}
    </div>
  );
};

export default Reports;