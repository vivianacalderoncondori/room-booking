import { BookingView, BookRoomCommand } from './dtos';

export interface BookRoomUseCase {
  execute(command: BookRoomCommand): BookingView;
}
