import React, { useState, useEffect } from 'react';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const generateCalendar = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const calendar = [];

    // Días del mes anterior
    const prevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    const daysInPrevMonth = getDaysInMonth(prevMonth);

    for (let i = firstDay - 1; i >= 0; i--) {
      calendar.push({
        date: new Date(prevMonth.getFullYear(), prevMonth.getMonth(), daysInPrevMonth - i),
        isCurrentMonth: false,
        events: []
      });
    }

    // Días del mes actual
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      const dayEvents = events.filter(event => 
        new Date(event.fecha).toDateString() === date.toDateString()
      );
      
      calendar.push({
        date,
        isCurrentMonth: true,
        events: dayEvents
      });
    }

    // Días del próximo mes
    const totalCells = 42; // 6 semanas
    const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    let dayCount = 1;

    while (calendar.length < totalCells) {
      calendar.push({
        date: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), dayCount),
        isCurrentMonth: false,
        events: []
      });
      dayCount++;
    }

    return calendar;
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setShowEventModal(true);
  };

  const handleAddEvent = (eventData) => {
    const newEvent = {
      id: Date.now(),
      fecha: selectedDate.toISOString().split('T')[0],
      ...eventData
    };
    setEvents([...events, newEvent]);
    setShowEventModal(false);
  };

  const calendarDays = generateCalendar();
  const weeks = [];
  
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  return (
    <div className="calendar-section">
      <div className="section-header">
        <h2>Calendario Escolar - {months[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
        <div className="calendar-controls">
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}>
            ‹ Mes Anterior
          </button>
          <button onClick={() => setCurrentDate(new Date())}>
            Hoy
          </button>
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}>
            Mes Siguiente ›
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        <div className="calendar-header">
          {days.map(day => (
            <div key={day} className="calendar-day-header">{day}</div>
          ))}
        </div>

        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="calendar-week">
            {week.map((day, dayIndex) => (
              <div
                key={dayIndex}
                className={`calendar-day ${day.isCurrentMonth ? 'current-month' : 'other-month'} ${
                  day.date.toDateString() === new Date().toDateString() ? 'today' : ''
                }`}
                onClick={() => handleDateClick(day.date)}
              >
                <div className="day-number">{day.date.getDate()}</div>
                <div className="day-events">
                  {day.events.map(event => (
                    <div key={event.id} className="event-marker" style={{ backgroundColor: event.color || '#C0A062' }}>
                      {event.title}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {showEventModal && (
        <EventModal 
          date={selectedDate} 
          onClose={() => setShowEventModal(false)}
          onSave={handleAddEvent}
        />
      )}
    </div>
  );
};

const EventModal = ({ date, onClose, onSave }) => {
  const [eventData, setEventData] = useState({
    title: '',
    type: 'examen',
    description: '',
    color: '#C0A062'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (eventData.title.trim()) {
      onSave(eventData);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>Agregar Evento - {date.toLocaleDateString('es-ES')}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Título del Evento:</label>
            <input
              type="text"
              value={eventData.title}
              onChange={(e) => setEventData({...eventData, title: e.target.value})}
              placeholder="Ej: Examen de Matemáticas"
              required
            />
          </div>
          <div className="form-group">
            <label>Tipo de Evento:</label>
            <select 
              value={eventData.type}
              onChange={(e) => setEventData({...eventData, type: e.target.value})}
            >
              <option value="examen">Examen</option>
              <option value="tarea">Tarea</option>
              <option value="proyecto">Proyecto</option>
              <option value="reunion">Reunión</option>
              <option value="feriado">Feriado</option>
            </select>
          </div>
          <div className="form-group">
            <label>Descripción:</label>
            <textarea
              value={eventData.description}
              onChange={(e) => setEventData({...eventData, description: e.target.value})}
              placeholder="Descripción opcional..."
              rows="3"
            />
          </div>
          <div className="modal-actions">
            <button type="button" onClick={onClose}>Cancelar</button>
            <button type="submit" className="primary">Guardar Evento</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Calendar;