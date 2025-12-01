import { ATTENDANCE_STATUS } from './constants';

// Formatear fecha
export const formatDate = (date, options = {}) => {
  const defaultOptions = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  };
  
  return new Date(date).toLocaleDateString('es-ES', {
    ...defaultOptions,
    ...options
  });
};

// Obtener color para estado de asistencia
export const getAttendanceColor = (status) => {
  switch(status) {
    case ATTENDANCE_STATUS.PRESENT: return '#10B981';
    case ATTENDANCE_STATUS.LATE: return '#F59E0B';
    case ATTENDANCE_STATUS.ABSENT: return '#EF4444';
    default: return '#6B7280';
  }
};

// Generar días de clase
export const generateClassDays = (startDate, endDate, classDays) => {
  if (!startDate || !endDate || !classDays) return [];
  
  const days = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  
  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    const dayName = dayNames[date.getDay()];
    if (classDays.includes(dayName)) {
      days.push(new Date(date));
    }
  }
  
  return days;
};

// Calcular promedio de asistencia
export const calculateAttendanceAverage = (attendanceData, totalDays) => {
  if (!attendanceData || totalDays === 0) return 0;
  
  const presentDays = Object.values(attendanceData).filter(
    status => status === ATTENDANCE_STATUS.PRESENT || status === ATTENDANCE_STATUS.LATE
  ).length;
  
  return Math.round((presentDays / totalDays) * 100);
};

// Validar email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};