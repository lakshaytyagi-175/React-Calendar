import React from 'react';
import Calendar from './components/Calendar.jsx';
import UnrelatedCounter from './components/UnrelatedCounter.jsx';

export default function App() {
  return (
    <div className="app">
      <header>
        <h1>Experiment 1.4.2</h1>
        <p>Optimizing Rendering Performance &amp; Testing an Interactive Calendar</p>
      </header>

      <main className="stack">
        <Calendar />
        <UnrelatedCounter />
      </main>

      <footer>
        <p>
          Each day cell and panel shows a render count badge. Navigate
          months, select days, add events, and click the unrelated counter
          to observe which components re-render.
        </p>
      </footer>
    </div>
  );
}
