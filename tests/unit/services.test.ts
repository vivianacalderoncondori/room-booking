import { describe, expect, it } from 'vitest';
import { FixedClock } from '../../src/adapters/out/clock/fixed/FixedClock';
import { InMemoryBookingRepository } from '../../src/adapters/out/persistence/memory/InMemoryBookingRepository';
import { InMemoryRoomRepository } from '../../src/adapters/out/persistence/memory/InMemoryRoomRepository';
import { BookRoomCommand } from '../../src/application/ports/in/dtos';
import { NotificationMessage, Notifier } from '../../src/application/ports/out/Notifier';
import { BookRoomService } from '../../src/application/services/BookRoomService';
import { CancelBookingService } from '../../src/application/services/CancelBookingService';
import { GetScheduleService } from '../../src/application/services/GetScheduleService';
import { RegisterRoomService } from '../../src/application/services/RegisterRoomService';
import {
  BookingNotActiveError,
  DuplicateRoomError,
  OverlappingBookingError,
  PastBookingError,
  RoomNotFoundError,
} from '../../src/domain/errors';

class SpyNotifier implements Notifier {
  sent: NotificationMessage[] = [];
  notify(message: NotificationMessage): void {
    this.sent.push(message);
  }
}

function setup(now = '2026-12-03T09:00:00') {
  const rooms = new InMemoryRoomRepository();
  const bookings = new InMemoryBookingRepository();
  const notifier = new SpyNotifier();
  const clock = new FixedClock(new Date(now));
  const registerRoom = new RegisterRoomService(rooms);
  registerRoom.execute({ name: 'Sala Illimani', capacity: 6 });
  return {
    notifier,
    registerRoom,
    bookRoom: new BookRoomService(rooms, bookings, notifier, clock),
    cancelBooking: new CancelBookingService(bookings, notifier),
    getSchedule: new GetScheduleService(rooms, bookings),
  };
}

const request = (overrides: Partial<BookRoomCommand> = {}): BookRoomCommand => ({
  roomName: 'Sala Illimani',
  requesterName: 'Ana Pérez',
  requesterEmail: 'ana@mail.com',
  date: '2026-12-10',
  startTime: '10:00',
  durationMinutes: 60,
  ...overrides,
});

describe('Servicios de aplicación', () => {
  it('rechaza registrar una sala con nombre duplicado', () => {
    const { registerRoom } = setup();
    expect(() => registerRoom.execute({ name: 'Sala Illimani', capacity: 8 })).toThrow(
      DuplicateRoomError,
    );
  });

  it('reserva una sala y notifica al solicitante', () => {
    const { bookRoom, notifier } = setup();
    const booking = bookRoom.execute(request());
    expect(booking.status).toBe('ACTIVE');
    expect(notifier.sent).toHaveLength(1);
    expect(notifier.sent[0].subject).toBe('Reserva confirmada');
  });

  it('rechaza reservar una sala que no existe', () => {
    const { bookRoom } = setup();
    expect(() => bookRoom.execute(request({ roomName: 'Sala Fantasma' }))).toThrow(
      RoomNotFoundError,
    );
  });

  it('rechaza una reserva que se solapa con otra activa', () => {
    const { bookRoom } = setup();
    bookRoom.execute(request({ startTime: '10:00', durationMinutes: 120 }));
    expect(() => bookRoom.execute(request({ startTime: '11:30' }))).toThrow(
      OverlappingBookingError,
    );
  });

  it('cancela una reserva, notifica y libera el horario', () => {
    const { bookRoom, cancelBooking, notifier } = setup();
    const booking = bookRoom.execute(request());
    cancelBooking.execute(booking.id);
    expect(notifier.sent[1].subject).toBe('Reserva cancelada');
    expect(() => bookRoom.execute(request())).not.toThrow();
  });

  it('no permite cancelar dos veces la misma reserva', () => {
    const { bookRoom, cancelBooking } = setup();
    const booking = bookRoom.execute(request());
    cancelBooking.execute(booking.id);
    expect(() => cancelBooking.execute(booking.id)).toThrow(BookingNotActiveError);
  });

  it('usa el reloj fijo para rechazar horas que ya pasaron hoy', () => {
    const { bookRoom } = setup('2026-12-03T09:00:00');
    expect(() => bookRoom.execute(request({ date: '2026-12-03', startTime: '08:30' }))).toThrow(
      PastBookingError,
    );
    expect(() =>
      bookRoom.execute(request({ date: '2026-12-03', startTime: '09:30' })),
    ).not.toThrow();
  });

  it('la agenda devuelve solo reservas activas ordenadas por hora', () => {
    const { bookRoom, cancelBooking, getSchedule } = setup();
    bookRoom.execute(request({ startTime: '14:00' }));
    bookRoom.execute(request({ startTime: '09:00' }));
    const cancelled = bookRoom.execute(request({ startTime: '11:00' }));
    cancelBooking.execute(cancelled.id);

    const agenda = getSchedule.execute({ roomName: 'Sala Illimani', date: '2026-12-10' });
    expect(agenda.map((b) => b.startTime)).toEqual(['09:00', '14:00']);
  });
});
