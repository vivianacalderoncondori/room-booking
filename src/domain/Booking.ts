import { BusinessRules } from './BusinessRules';
import {
  BookingNotActiveError,
  InvalidBookingError,
  InvalidDurationError,
  OutsideBusinessHoursError,
  OverlappingBookingError,
  PastBookingError,
} from './errors';
import { formatTime, parseTime, toDateTime, validateDate } from './time';

export type BookingStatus = 'ACTIVE' | 'CANCELLED';

export interface Requester {
  readonly name: string;
  readonly email: string;
}

export interface BookingProps {
  id: string;
  roomName: string;
  requester: Requester;
  date: string;
  startMinutes: number;
  durationMinutes: number;
  status: BookingStatus;
}

export interface NewBookingData {
  id: string;
  roomName: string;
  requesterName: string;
  requesterEmail: string;
  date: string;
  startTime: string;
  durationMinutes: number;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class Booking {
  private constructor(private props: BookingProps) {}

  static create(data: NewBookingData, now: Date): Booking {
    const name = data.requesterName.trim();
    const email = data.requesterEmail.trim();
    if (name.length === 0) {
      throw new InvalidBookingError('El nombre del solicitante es obligatorio.');
    }
    if (!EMAIL_PATTERN.test(email)) {
      throw new InvalidBookingError(`Correo inválido "${email}".`);
    }

    const date = validateDate(data.date);
    const startMinutes = parseTime(data.startTime);

    Booking.ensureValidDuration(data.durationMinutes);
    Booking.ensureWithinBusinessHours(startMinutes, data.durationMinutes);
    if (toDateTime(date, startMinutes) < now) {
      throw new PastBookingError(
        `No se puede reservar en el pasado: ${date} ${formatTime(startMinutes)} ya pasó.`,
      );
    }

    return new Booking({
      id: data.id,
      roomName: data.roomName,
      requester: { name, email },
      date,
      startMinutes,
      durationMinutes: data.durationMinutes,
      status: 'ACTIVE',
    });
  }

  static restore(props: BookingProps): Booking {
    return new Booking({ ...props, requester: { ...props.requester } });
  }

  private static ensureValidDuration(minutes: number): void {
    const slot = BusinessRules.SLOT_MINUTES;
    const max = BusinessRules.MAX_DURATION_HOURS * 60;
    if (!Number.isInteger(minutes) || minutes <= 0 || minutes % slot !== 0) {
      throw new InvalidDurationError(
        `La duración debe ser mayor que cero y múltiplo de ${slot} minutos.`,
      );
    }
    if (minutes > max) {
      throw new InvalidDurationError(
        `La duración máxima de una reserva es de ${BusinessRules.MAX_DURATION_HOURS} horas (${max} minutos).`,
      );
    }
  }

  private static ensureWithinBusinessHours(start: number, duration: number): void {
    const opening = BusinessRules.OPENING_HOUR * 60;
    const closing = BusinessRules.CLOSING_HOUR * 60;
    if (start < opening || start + duration > closing) {
      throw new OutsideBusinessHoursError(
        `Fuera del horario de atención: la reserva debe estar entre ${formatTime(opening)} y ${formatTime(closing)}.`,
      );
    }
  }

  get id(): string {
    return this.props.id;
  }
  get roomName(): string {
    return this.props.roomName;
  }
  get requester(): Requester {
    return this.props.requester;
  }
  get date(): string {
    return this.props.date;
  }
  get startMinutes(): number {
    return this.props.startMinutes;
  }
  get durationMinutes(): number {
    return this.props.durationMinutes;
  }
  get endMinutes(): number {
    return this.props.startMinutes + this.props.durationMinutes;
  }
  get startTime(): string {
    return formatTime(this.startMinutes);
  }
  get endTime(): string {
    return formatTime(this.endMinutes);
  }
  get status(): BookingStatus {
    return this.props.status;
  }
  get isActive(): boolean {
    return this.props.status === 'ACTIVE';
  }

  overlapsWith(other: Booking): boolean {
    return (
      this.isActive &&
      other.isActive &&
      this.roomName === other.roomName &&
      this.date === other.date &&
      this.startMinutes < other.endMinutes &&
      other.startMinutes < this.endMinutes
    );
  }

  ensureNoOverlap(existing: Booking[]): void {
    const conflict = existing.find((b) => b.id !== this.id && this.overlapsWith(b));
    if (conflict) {
      throw new OverlappingBookingError(
        `La sala "${this.roomName}" ya está reservada de ${conflict.startTime} a ${conflict.endTime} el ${this.date}.`,
      );
    }
  }

  cancel(): void {
    if (!this.isActive) {
      throw new BookingNotActiveError(`La reserva ${this.id} ya está cancelada.`);
    }
    this.props.status = 'CANCELLED';
  }

  toSnapshot(): BookingProps {
    return { ...this.props, requester: { ...this.props.requester } };
  }
}
