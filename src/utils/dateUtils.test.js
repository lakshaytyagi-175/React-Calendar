import { describe, it, expect } from 'vitest';
import {
  toDateKey,
  isSameDay,
  buildMonthMatrix,
  addMonths
} from '../utils/dateUtils.js';

describe('dateUtils', () => {
  describe('toDateKey', () => {
    it('formats a date as YYYY-MM-DD', () => {
      expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    });

    it('pads single-digit months and days', () => {
      expect(toDateKey(new Date(2025, 8, 3))).toBe('2025-09-03');
    });
  });

  describe('isSameDay', () => {
    it('returns true for the same calendar day', () => {
      expect(isSameDay(new Date(2026, 5, 15), new Date(2026, 5, 15))).toBe(true);
    });

    it('returns false for different days', () => {
      expect(isSameDay(new Date(2026, 5, 15), new Date(2026, 5, 16))).toBe(false);
    });

    it('returns false for the same day/month but different year', () => {
      expect(isSameDay(new Date(2026, 5, 15), new Date(2025, 5, 15))).toBe(false);
    });
  });

  describe('buildMonthMatrix', () => {
    it('returns 6 weeks of 7 days each (42 cells total)', () => {
      const matrix = buildMonthMatrix(2026, 0); // January 2026
      expect(matrix).toHaveLength(6);
      matrix.forEach((week) => expect(week).toHaveLength(7));
    });

    it('includes the first day of the requested month', () => {
      const matrix = buildMonthMatrix(2026, 0);
      const allDays = matrix.flat();
      const firstOfMonth = allDays.find(
        (d) => d.getFullYear() === 2026 && d.getMonth() === 0 && d.getDate() === 1
      );
      expect(firstOfMonth).toBeDefined();
    });

    it('includes the last day of the requested month', () => {
      const matrix = buildMonthMatrix(2026, 1); // February 2026 (28 days)
      const allDays = matrix.flat();
      const lastOfMonth = allDays.find(
        (d) => d.getFullYear() === 2026 && d.getMonth() === 1 && d.getDate() === 28
      );
      expect(lastOfMonth).toBeDefined();
    });

    it('starts each week on Sunday', () => {
      const matrix = buildMonthMatrix(2026, 3);
      matrix.forEach((week) => {
        expect(week[0].getDay()).toBe(0);
      });
    });
  });

  describe('addMonths', () => {
    it('advances to the next month within the same year', () => {
      expect(addMonths(2026, 2, 1)).toEqual({ year: 2026, month: 3 });
    });

    it('rolls over to the next year in December', () => {
      expect(addMonths(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    });

    it('rolls back to the previous year in January', () => {
      expect(addMonths(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
    });
  });
});
