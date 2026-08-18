import React from 'react';
import { useRenderCount } from '../hooks/useRenderCount.js';

function DayCell({ date, dateKey, isCurrentMonth, isToday, isSelected, events, onSelect }) {
  const renderCount = useRenderCount();

  const classes = [
    'day-cell',
    isCurrentMonth ? '' : 'day-cell--muted',
    isToday ? 'day-cell--today' : '',
    isSelected ? 'day-cell--selected' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={() => onSelect(dateKey)}
      data-testid={`day-${dateKey}`}
      aria-pressed={isSelected}
    >
      <span className="day-number">{date.getDate()}</span>
      {events.length > 0 && (
        <span className="day-event-dot" title={`${events.length} event(s)`} />
      )}
      <span className="render-badge">{renderCount}</span>
    </button>
  );
}

// React.memo with a custom comparator: DayCell only re-renders when
// something relevant to THIS cell actually changed (its date identity,
// selection state, or its own events) - not when unrelated cells,
// unrelated state (e.g. a global counter), or the parent's callbacks change
// shape (onSelect is memoized upstream with useCallback so its reference
// stays stable too).
function areEqual(prevProps, nextProps) {
  return (
    prevProps.dateKey === nextProps.dateKey &&
    prevProps.isCurrentMonth === nextProps.isCurrentMonth &&
    prevProps.isToday === nextProps.isToday &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.events === nextProps.events && // reference equality - see useMemo in Calendar
    prevProps.onSelect === nextProps.onSelect
  );
}

export default React.memo(DayCell, areEqual);
