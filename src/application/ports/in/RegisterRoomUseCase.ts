import { RegisterRoomCommand, RoomView } from './dtos';

export interface RegisterRoomUseCase {
  execute(command: RegisterRoomCommand): RoomView;
}
