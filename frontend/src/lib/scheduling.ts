import type { ReportSchedule } from '../types/report';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function setClampedDate(date: Date, dayOfMonth: number): Date {
  const clamped = Math.min(dayOfMonth, daysInMonth(date.getFullYear(), date.getMonth()));
  const next = new Date(date);
  next.setDate(clamped);
  return next;
}

/**
 * Computes the next occurrence for a schedule.
 *
 * ASSUMPTION: this uses the browser's local time, not the schedule's stored
 * `timezone` — proper IANA timezone math needs a date library (e.g.
 * date-fns-tz) not currently in this project's dependencies. `timezone` is
 * still stored/displayed so the real backend has what it needs later.
 */
export function computeNextSend(schedule: ReportSchedule, now: Date = new Date()): Date {
  const [hours, minutes] = schedule.timeOfDay.split(':').map(Number);

  if (schedule.frequency === 'daily') {
    const candidate = new Date(now);
    candidate.setHours(hours, minutes, 0, 0);
    if (candidate <= now) candidate.setDate(candidate.getDate() + 1);
    return candidate;
  }

  if (schedule.frequency === 'weekly') {
    const candidate = new Date(now);
    candidate.setHours(hours, minutes, 0, 0);
    let dayDiff = (schedule.dayOfWeek - candidate.getDay() + 7) % 7;
    if (dayDiff === 0 && candidate <= now) dayDiff = 7;
    candidate.setDate(candidate.getDate() + dayDiff);
    return candidate;
  }

  // monthly / quarterly
  const stepMonths = schedule.frequency === 'quarterly' ? 3 : 1;
  let candidate = setClampedDate(new Date(now), schedule.dayOfMonth);
  candidate.setHours(hours, minutes, 0, 0);
  if (candidate <= now) {
    const next = new Date(candidate);
    next.setMonth(next.getMonth() + stepMonths);
    candidate = setClampedDate(next, schedule.dayOfMonth);
    candidate.setHours(hours, minutes, 0, 0);
  }
  return candidate;
}

export function formatScheduleFrequency(schedule: ReportSchedule): string {
  switch (schedule.frequency) {
    case 'daily':
      return `Daily at ${schedule.timeOfDay}`;
    case 'weekly':
      return `Weekly on ${DAY_NAMES[schedule.dayOfWeek]} at ${schedule.timeOfDay}`;
    case 'monthly':
      return `Monthly on day ${schedule.dayOfMonth} at ${schedule.timeOfDay}`;
    case 'quarterly':
      return `Quarterly on day ${schedule.dayOfMonth} at ${schedule.timeOfDay}`;
    default:
      return '';
  }
}

export const WEEKDAY_OPTIONS = DAY_NAMES.map((label, value) => ({ value, label }));
