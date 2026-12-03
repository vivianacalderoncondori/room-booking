import { RoomView } from './dtos';

export interface ListRoomsUseCase {
  execute(): RoomView[];
}
