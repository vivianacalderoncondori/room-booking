import { BookingView, ScheduleQuery } from './dtos';

export interface GetScheduleUseCase {
  execute(query: ScheduleQuery): BookingView[];
}
