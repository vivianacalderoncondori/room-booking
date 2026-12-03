import { Booking } from '../../../domain/Booking';

export interface BookingRepository {
  nextId(): string;
  save(booking: Booking): void;
  findById(id: string): Booking | null;
  findActiveByRoomAndDate(roomName: string, date: string): Booking[];
}
