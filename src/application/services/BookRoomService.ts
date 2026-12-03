import { Booking } from '../../domain/Booking';
import { RoomNotFoundError } from '../../domain/errors';
import { BookingView, BookRoomCommand } from '../ports/in/dtos';
import { BookRoomUseCase } from '../ports/in/BookRoomUseCase';
import { BookingRepository } from '../ports/out/BookingRepository';
import { Clock } from '../ports/out/Clock';
import { Notifier } from '../ports/out/Notifier';
import { RoomRepository } from '../ports/out/RoomRepository';
import { toBookingView } from './mappers';

export class BookRoomService implements BookRoomUseCase {
  constructor(
    private readonly rooms: RoomRepository,
    private readonly bookings: BookingRepository,
    private readonly notifier: Notifier,
    private readonly clock: Clock,
  ) {}

  execute(command: BookRoomCommand): BookingView {
    const room = this.rooms.findByName(command.roomName.trim());
    if (!room) {
      throw new RoomNotFoundError(`No existe la sala "${command.roomName}".`);
    }

    const booking = Booking.create(
      {
        id: this.bookings.nextId(),
        roomName: room.name,
        requesterName: command.requesterName,
        requesterEmail: command.requesterEmail,
        date: command.date,
        startTime: command.startTime,
        durationMinutes: command.durationMinutes,
      },
      this.clock.now(),
    );

    booking.ensureNoOverlap(this.bookings.findActiveByRoomAndDate(room.name, booking.date));
    this.bookings.save(booking);

    this.notifier.notify({
      recipientName: booking.requester.name,
      recipientEmail: booking.requester.email,
      subject: 'Reserva confirmada',
      body: `Su reserva ${booking.id} de la sala "${booking.roomName}" el ${booking.date} de ${booking.startTime} a ${booking.endTime} fue confirmada.`,
    });

    return toBookingView(booking);
  }
}
