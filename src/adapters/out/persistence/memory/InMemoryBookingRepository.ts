import { BookingRepository } from '../../../../application/ports/out/BookingRepository';
import { Booking, BookingProps } from '../../../../domain/Booking';

export class InMemoryBookingRepository implements BookingRepository {
  private readonly items = new Map<string, BookingProps>();
  private sequence = 0;

  nextId(): string {
    this.sequence += 1;
    return `R-${String(this.sequence).padStart(4, '0')}`;
  }

  save(booking: Booking): void {
    this.items.set(booking.id, booking.toSnapshot());
  }

  findById(id: string): Booking | null {
    const props = this.items.get(id);
    return props ? Booking.restore(props) : null;
  }

  findActiveByRoomAndDate(roomName: string, date: string): Booking[] {
    return [...this.items.values()]
      .filter((p) => p.status === 'ACTIVE' && p.roomName === roomName && p.date === date)
      .map((p) => Booking.restore(p));
  }
}
