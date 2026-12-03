import { Clock } from '../../../../application/ports/out/Clock';

export class FixedClock implements Clock {
  constructor(private readonly fixedDate: Date) {}

  now(): Date {
    return new Date(this.fixedDate.getTime());
  }
}
