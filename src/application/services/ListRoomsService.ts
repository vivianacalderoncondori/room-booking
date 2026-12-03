import { RoomView } from '../ports/in/dtos';
import { ListRoomsUseCase } from '../ports/in/ListRoomsUseCase';
import { RoomRepository } from '../ports/out/RoomRepository';
import { toRoomView } from './mappers';

export class ListRoomsService implements ListRoomsUseCase {
  constructor(private readonly rooms: RoomRepository) {}

  execute(): RoomView[] {
    return this.rooms.findAll().map(toRoomView);
  }
}
