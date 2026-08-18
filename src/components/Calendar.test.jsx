import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Calendar from '../components/Calendar.jsx';
import { MONTH_NAMES, toDateKey } from '../utils/dateUtils.js';

describe('Calendar component', () => {
  it('renders the current month and year in the header', () => {
    render(<Calendar />);
    const today = new Date();
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent(MONTH_NAMES[today.getMonth()]);
    expect(heading).toHaveTextContent(String(today.getFullYear()));
  });

  it('renders 42 day cells (a full 6-week grid)', () => {
    render(<Calendar />);
    const dayCells = document.querySelectorAll('[data-testid^="day-"]');
    expect(dayCells).toHaveLength(42);
  });

  it('navigates to the next month when "Next" is clicked', async () => {
    const user = userEvent.setup();
    render(<Calendar />);

    const today = new Date();
    const nextMonthIndex = (today.getMonth() + 1) % 12;

    await user.click(screen.getByRole('button', { name: /next month/i }));

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent(MONTH_NAMES[nextMonthIndex]);
  });

  it('navigates to the previous month when "Prev" is clicked', async () => {
    const user = userEvent.setup();
    render(<Calendar />);

    const today = new Date();
    const prevMonthIndex = (today.getMonth() + 11) % 12;

    await user.click(screen.getByRole('button', { name: /previous month/i }));

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent(MONTH_NAMES[prevMonthIndex]);
  });

  it('returns to the current month when "Today" is clicked after navigating away', async () => {
    const user = userEvent.setup();
    render(<Calendar />);

    const today = new Date();

    await user.click(screen.getByRole('button', { name: /next month/i }));
    await user.click(screen.getByRole('button', { name: /next month/i }));
    await user.click(screen.getByRole('button', { name: 'Today' }));

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent(MONTH_NAMES[today.getMonth()]);
    expect(heading).toHaveTextContent(String(today.getFullYear()));
  });

  it('selects a day when clicked and marks it as pressed', async () => {
    const user = userEvent.setup();
    render(<Calendar />);

    const today = new Date();
    const todayKey = toDateKey(today);
    const todayCell = screen.getByTestId(`day-${todayKey}`);

    // "Today" is selected by default on initial render
    expect(todayCell).toHaveAttribute('aria-pressed', 'true');

    // pick a different day in the grid (the 5th of the visible month, distinct from today when possible)
    const otherDay = new Date(today.getFullYear(), today.getMonth(), 5);
    const otherKey = toDateKey(otherDay);

    if (otherKey !== todayKey) {
      const otherCell = screen.getByTestId(`day-${otherKey}`);
      await user.click(otherCell);

      expect(otherCell).toHaveAttribute('aria-pressed', 'true');
      expect(todayCell).toHaveAttribute('aria-pressed', 'false');
    }
  });

  it('adds a new event to the selected day and displays it in the event list', async () => {
    const user = userEvent.setup();
    render(<Calendar />);

    const input = screen.getByLabelText(/event title/i);
    await user.type(input, 'Team standup');
    await user.click(screen.getByRole('button', { name: /add event/i }));

    expect(screen.getByText('Team standup')).toBeInTheDocument();
    // input should be cleared after submit
    expect(input).toHaveValue('');
  });

  it('does not add an empty event when the title is blank', async () => {
    const user = userEvent.setup();
    render(<Calendar />);

    await user.click(screen.getByRole('button', { name: /add event/i }));

    expect(screen.getByText(/no events for this day/i)).toBeInTheDocument();
  });

  it('removes an event when "remove" is clicked', async () => {
    const user = userEvent.setup();
    render(<Calendar />);

    const input = screen.getByLabelText(/event title/i);
    await user.type(input, 'Dentist appointment');
    await user.click(screen.getByRole('button', { name: /add event/i }));

    expect(screen.getByText('Dentist appointment')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /remove/i }));

    expect(screen.queryByText('Dentist appointment')).not.toBeInTheDocument();
    expect(screen.getByText(/no events for this day/i)).toBeInTheDocument();
  });

  it('shows an event indicator dot on a day that has events', async () => {
    const user = userEvent.setup();
    render(<Calendar />);

    const today = new Date();
    const todayKey = toDateKey(today);

    const input = screen.getByLabelText(/event title/i);
    await user.type(input, 'Standup');
    await user.click(screen.getByRole('button', { name: /add event/i }));

    const todayCell = screen.getByTestId(`day-${todayKey}`);
    expect(within(todayCell).getByTitle(/1 event/i)).toBeInTheDocument();
  });
});
