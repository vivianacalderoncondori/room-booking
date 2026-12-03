import { BookingNotFoundError } from '../../domain/errors';
import { BookingView } from '../ports/in/dtos';
import { CancelBookingUseCase } from '../ports/in/CancelBookingUseCase';
import { BookingRepository } from '../ports/out/BookingRepository';
import { Notifier } from '../ports/out/Notifier';
import { toBookingView } from './mappers';

export class CancelBookingService implements CancelBookingUseCase {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly notifier: Notifier,
  ) {}

  execute(bookingId: string): BookingView {
    const booking = this.bookings.findById(bookingId.trim());
    if (!booking) {
      throw new BookingNotFoundError(`No existe la reserva "${bookingId}".`);
    }

    booking.cancel();
    this.bookings.save(booking);

    this.notifier.notify({
      recipientName: booking.requester.name,
      recipientEmail: booking.requester.email,
      subject: 'Reserva cancelada',
      body: `Su reserva ${booking.id} de la sala "${booking.roomName}" el ${booking.date} de ${booking.startTime} a ${booking.endTime} fue cancelada.`,
    });

    return toBookingView(booking);
  }
}
