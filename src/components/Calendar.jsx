import React, { useState, useMemo, useCallback } from 'react';
import DayCell from './DayCell.jsx';
import {
  MONTH_NAMES,
  WEEKDAY_LABELS,
  buildMonthMatrix,
  toDateKey,
  isSameDay,
  addMonths
} from '../utils/dateUtils.js';
import { useRenderCount } from '../hooks/useRenderCount.js';

const EMPTY_EVENTS = []; // stable reference so days with no events don't break memo

export default function Calendar() {
  const renderCount = useRenderCount();

  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(toDateKey(today));
  const [events, setEvents] = useState({}); // { 'YYYY-MM-DD': ['Event title', ...] }
  const [draftTitle, setDraftTitle] = useState('');

  // --- Expensive-ish computation memoized with useMemo -----------------
  // buildMonthMatrix does date arithmetic for 42 cells; only recompute
  // when the visible year/month actually changes.
  const monthMatrix = useMemo(() => buildMonthMatrix(year, month), [year, month]);

  // --- Stable callbacks via useCallback ---------------------------------
  // Without useCallback, a new function would be created on every render
  // of Calendar, which would break DayCell's React.memo (since onSelect
  // would be a "new" prop every time) and force all 42 cells to re-render.
  const goToPrevMonth = useCallback(() => {
    const next = addMonths(year, month, -1);
    setYear(next.year);
    setMonth(next.month);
  }, [year, month]);

  const goToNextMonth = useCallback(() => {
    const next = addMonths(year, month, 1);
    setYear(next.year);
    setMonth(next.month);
  }, [year, month]);

  const goToToday = useCallback(() => {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
    setSelectedDateKey(toDateKey(today));
  }, [today]);

  const selectDay = useCallback((dateKey) => {
    setSelectedDateKey(dateKey);
  }, []);

  const addEvent = useCallback(
    (e) => {
      e.preventDefault();
      const title = draftTitle.trim();
      if (!title) return;

      setEvents((prev) => ({
        ...prev,
        [selectedDateKey]: [...(prev[selectedDateKey] || []), title]
      }));
      setDraftTitle('');
    },
    [draftTitle, selectedDateKey]
  );

  const removeEvent = useCallback(
    (dateKey, index) => {
      setEvents((prev) => ({
        ...prev,
        [dateKey]: prev[dateKey].filter((_, i) => i !== index)
      }));
    },
    []
  );

  const selectedEvents = events[selectedDateKey] || EMPTY_EVENTS;

  return (
    <div className="panel">
      <div className="calendar-header">
        <h2>
          {MONTH_NAMES[month]} {year}{' '}
          <span className="badge">renders: {renderCount}</span>
        </h2>
        <div className="calendar-nav">
          <button onClick={goToPrevMonth} aria-label="Previous month">
            ← Prev
          </button>
          <button onClick={goToToday}>Today</button>
          <button onClick={goToNextMonth} aria-label="Next month">
            Next →
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="weekday-label">
            {label}
          </div>
        ))}

        {monthMatrix.flat().map((date) => {
          const dateKey = toDateKey(date);
          return (
            <DayCell
              key={dateKey}
              date={date}
              dateKey={dateKey}
              isCurrentMonth={date.getMonth() === month}
              isToday={isSameDay(date, today)}
              isSelected={dateKey === selectedDateKey}
              events={events[dateKey] || EMPTY_EVENTS}
              onSelect={selectDay}
            />
          );
        })}
      </div>

      <div className="event-panel">
        <h3>Events on {selectedDateKey}</h3>
        <form onSubmit={addEvent} className="event-form">
          <input
            type="text"
            placeholder="Add an event title..."
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            aria-label="Event title"
          />
          <button type="submit">Add Event</button>
        </form>

        {selectedEvents.length === 0 ? (
          <p className="empty">No events for this day.</p>
        ) : (
          <ul className="event-list">
            {selectedEvents.map((title, index) => (
              <li key={`${title}-${index}`}>
                {title}{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => removeEvent(selectedDateKey, index)}
                >
                  remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
