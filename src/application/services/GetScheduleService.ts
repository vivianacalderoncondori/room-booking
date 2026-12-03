import { RoomNotFoundError } from '../../domain/errors';
import { validateDate } from '../../domain/time';
import { BookingView, ScheduleQuery } from '../ports/in/dtos';
import { GetScheduleUseCase } from '../ports/in/GetScheduleUseCase';
import { BookingRepository } from '../ports/out/BookingRepository';
import { RoomRepository } from '../ports/out/RoomRepository';
import { toBookingView } from './mappers';

export class GetScheduleService implements GetScheduleUseCase {
  constructor(
    private readonly rooms: RoomRepository,
    private readonly bookings: BookingRepository,
  ) {}

  execute(query: ScheduleQuery): BookingView[] {
    const room = this.rooms.findByName(query.roomName.trim());
    if (!room) {
      throw new RoomNotFoundError(`No existe la sala "${query.roomName}".`);
    }
    const date = validateDate(query.date);

    return this.bookings
      .findActiveByRoomAndDate(room.name, date)
      .sort((a, b) => a.startMinutes - b.startMinutes)
      .map(toBookingView);
  }
}
