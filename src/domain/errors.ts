export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidRoomError extends DomainError {}
export class DuplicateRoomError extends DomainError {}
export class RoomNotFoundError extends DomainError {}
export class InvalidBookingError extends DomainError {}
export class OutsideBusinessHoursError extends DomainError {}
export class InvalidDurationError extends DomainError {}
export class OverlappingBookingError extends DomainError {}
export class PastBookingError extends DomainError {}
export class BookingNotFoundError extends DomainError {}
export class BookingNotActiveError extends DomainError {}
