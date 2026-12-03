import { DuplicateRoomError } from '../../domain/errors';
import { Room } from '../../domain/Room';
import { RegisterRoomCommand, RoomView } from '../ports/in/dtos';
import { RegisterRoomUseCase } from '../ports/in/RegisterRoomUseCase';
import { RoomRepository } from '../ports/out/RoomRepository';
import { toRoomView } from './mappers';

export class RegisterRoomService implements RegisterRoomUseCase {
  constructor(private readonly rooms: RoomRepository) {}

  execute(command: RegisterRoomCommand): RoomView {
    const room = Room.create(command.name, command.capacity);
    if (this.rooms.findByName(room.name)) {
      throw new DuplicateRoomError(`Ya existe una sala llamada "${room.name}".`);
    }
    this.rooms.save(room);
    return toRoomView(room);
  }
}
