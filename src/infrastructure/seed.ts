import { RegisterRoomUseCase } from '../application/ports/in/RegisterRoomUseCase';
import { RoomRepository } from '../application/ports/out/RoomRepository';

export const SAMPLE_ROOMS = [
  { name: 'Sala Illimani', capacity: 6 },
  { name: 'Sala Sajama', capacity: 20 },
  { name: 'Sala Tunari', capacity: 10 },
];

export function seedRooms(rooms: RoomRepository, registerRoom: RegisterRoomUseCase): void {
  if (rooms.findAll().length > 0) return;
  for (const room of SAMPLE_ROOMS) {
    registerRoom.execute(room);
  }
}
