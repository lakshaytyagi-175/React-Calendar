import React, { useState } from 'react';
import { useRenderCount } from '../hooks/useRenderCount.js';

// Local, unrelated UI state. Clicking this button re-renders THIS
// component only. Because Calendar's DayCells are memoized with stable
// callback/prop references, they do not re-render when this updates.
function UnrelatedCounter() {
  const renderCount = useRenderCount();
  const [value, setValue] = useState(0);

  return (
    <div className="panel highlight">
      <h2>
        Unrelated Counter <span className="badge">renders: {renderCount}</span>
      </h2>
      <p>
        Click below and compare the little render-count numbers on each day
        cell in the calendar - they should stay exactly the same, proving
        the memoization is working.
      </p>
      <p>Value: {value}</p>
      <button onClick={() => setValue((v) => v + 1)}>
        Increment (unrelated state)
      </button>
    </div>
  );
}

export default React.memo(UnrelatedCounter);
