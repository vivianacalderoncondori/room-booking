import { Booking } from '../../domain/Booking';
import { Room } from '../../domain/Room';
import { BookingView, RoomView } from '../ports/in/dtos';

export const toRoomView = (room: Room): RoomView => ({
  name: room.name,
  capacity: room.capacity,
});

export const toBookingView = (booking: Booking): BookingView => ({
  id: booking.id,
  roomName: booking.roomName,
  requesterName: booking.requester.name,
  requesterEmail: booking.requester.email,
  date: booking.date,
  startTime: booking.startTime,
  endTime: booking.endTime,
  durationMinutes: booking.durationMinutes,
  status: booking.status,
});
