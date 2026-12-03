import { BookingView } from './dtos';

export interface CancelBookingUseCase {
  execute(bookingId: string): BookingView;
}
