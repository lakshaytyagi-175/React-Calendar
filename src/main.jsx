import { StrictMode, memo, useCallback, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const EventList = memo(function EventList({ events }) {
  return (
    <div className="event-list">
      <h2>Events</h2>
      {events.length === 0 ? (
        <p>No events added.</p>
      ) : (
        events.map((event) => (
          <div className="event" key={event.id}>
            <strong>{event.title}</strong>
            <span>{event.date}</span>
          </div>
        ))
      )}
    </div>
  )
})

function App() {
  const today = new Date()
  const [month, setMonth] = useState(today.getMonth())
  const [year, setYear] = useState(today.getFullYear())
  const [events, setEvents] = useState([])
  const [title, setTitle] = useState('')
  const [eventDate, setEventDate] = useState('')

  const daysInMonth = useMemo(
    () => new Date(year, month + 1, 0).getDate(),
    [year, month]
  )

  const firstDay = useMemo(
    () => new Date(year, month, 1).getDay(),
    [year, month]
  )

  const addEvent = useCallback(() => {
    if (!title.trim() || !eventDate) {
      alert('Please enter event name and date.')
      return
    }

    setEvents((oldEvents) => [
      ...oldEvents,
      { id: Date.now(), title: title.trim(), date: eventDate },
    ])

    setTitle('')
    setEventDate('')
  }, [title, eventDate])

  const addEventForDay = useCallback((day) => {
    const selectedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    setEventDate(selectedDate)
  }, [year, month])

  const previousMonth = useCallback(() => {
    if (month === 0) {
      setMonth(11)
      setYear((oldYear) => oldYear - 1)
    } else {
      setMonth((oldMonth) => oldMonth - 1)
    }
  }, [month])

  const nextMonth = useCallback(() => {
    if (month === 11) {
      setMonth(0)
      setYear((oldYear) => oldYear + 1)
    } else {
      setMonth((oldMonth) => oldMonth + 1)
    }
  }, [month])

  const monthName = new Date(year, month).toLocaleString('default', {
    month: 'long',
  })

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  const eventDates = new Set(events.map((event) => event.date))

  return (
    <div className="container">
      <h1>React Calendar</h1>
      <p>Performance Optimization and Event Testing</p>

      <div className="calendar">
        <div className="calendar-header">
          <button onClick={previousMonth}>Previous</button>
          <h2>{monthName} {year}</h2>
          <button onClick={nextMonth}>Next</button>
        </div>

        <div className="week">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div className="day-name" key={day}>{day}</div>
          ))}

          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div className="day empty" key={index}></div>
            }

            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const hasEvent = eventDates.has(dateKey)

            return (
              <button
                className={`day day-button ${hasEvent ? 'has-event' : ''}`}
                key={index}
                onClick={() => addEventForDay(day)}
                title="Click to select this date"
              >
                <span>{day}</span>
                {hasEvent && <small>Event</small>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="add-event">
        <h2>Add Event</h2>
        <p className="hint">Click a calendar date to select it, then enter an event name.</p>

        <input
          type="text"
          placeholder="Event name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="date"
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
        />

        <button onClick={addEvent}>Add Event</button>
      </div>

      <EventList events={events} />
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
