import { describe, expect, it } from 'vitest';
import { Booking, NewBookingData } from '../../src/domain/Booking';
import { Room } from '../../src/domain/Room';
import {
  InvalidDurationError,
  InvalidRoomError,
  OutsideBusinessHoursError,
  OverlappingBookingError,
  PastBookingError,
} from '../../src/domain/errors';

const now = new Date('2026-12-03T08:00:00');

const data = (overrides: Partial<NewBookingData> = {}): NewBookingData => ({
  id: 'b1',
  roomName: 'Sala Illimani',
  requesterName: 'Ana Pérez',
  requesterEmail: 'ana@mail.com',
  date: '2026-12-10',
  startTime: '10:00',
  durationMinutes: 60,
  ...overrides,
});

describe('Room', () => {
  it('rechaza capacidad cero o negativa', () => {
    expect(() => Room.create('Sala X', 0)).toThrow(InvalidRoomError);
  });
});

describe('Booking - reglas de negocio', () => {
  it('crea una reserva válida y activa', () => {
    const booking = Booking.create(data(), now);
    expect(booking.isActive).toBe(true);
    expect(booking.endTime).toBe('11:00');
  });

  it('rechaza una reserva que termina después de las 18:00', () => {
    expect(() => Booking.create(data({ startTime: '17:00', durationMinutes: 120 }), now)).toThrow(
      OutsideBusinessHoursError,
    );
  });

  it('rechaza una reserva que empieza antes de las 08:00', () => {
    expect(() => Booking.create(data({ startTime: '07:30' }), now)).toThrow(
      OutsideBusinessHoursError,
    );
  });

  it('rechaza una duración mayor a 4 horas', () => {
    expect(() => Booking.create(data({ durationMinutes: 270 }), now)).toThrow(InvalidDurationError);
  });

  it('rechaza una duración que no es múltiplo de 30', () => {
    expect(() => Booking.create(data({ durationMinutes: 45 }), now)).toThrow(InvalidDurationError);
  });

  it('rechaza una reserva en el pasado', () => {
    expect(() => Booking.create(data({ date: '2026-12-01' }), now)).toThrow(PastBookingError);
  });

  it('detecta solapamiento en la misma sala y fecha', () => {
    const existing = Booking.create(
      data({ id: 'b1', startTime: '10:00', durationMinutes: 120 }),
      now,
    );
    const candidate = Booking.create(data({ id: 'b2', startTime: '11:00' }), now);
    expect(() => candidate.ensureNoOverlap([existing])).toThrow(OverlappingBookingError);
  });

  it('una reserva que termina justo cuando empieza otra no se solapa', () => {
    const existing = Booking.create(data({ id: 'b1', startTime: '10:00' }), now);
    const candidate = Booking.create(data({ id: 'b2', startTime: '11:00' }), now);
    expect(() => candidate.ensureNoOverlap([existing])).not.toThrow();
  });
});
