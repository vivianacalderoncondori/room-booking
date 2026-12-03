import { InvalidBookingError } from './errors';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseTime(value: string): number {
  const match = TIME_PATTERN.exec(value.trim());
  if (!match) {
    throw new InvalidBookingError(`Hora inválida "${value}". Use el formato HH:MM.`);
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatTime(minutes: number): string {
  const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mins = String(minutes % 60).padStart(2, '0');
  return `${hours}:${mins}`;
}

export function validateDate(value: string): string {
  const date = value.trim();
  if (!DATE_PATTERN.test(date) || Number.isNaN(new Date(`${date}T00:00:00`).getTime())) {
    throw new InvalidBookingError(`Fecha inválida "${value}". Use el formato AAAA-MM-DD.`);
  }
  return date;
}

export function toDateTime(date: string, minutes: number): Date {
  return new Date(`${date}T${formatTime(minutes)}:00`);
}
