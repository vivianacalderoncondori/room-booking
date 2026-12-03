import { InvalidRoomError } from './errors';

export class Room {
  private constructor(
    readonly name: string,
    readonly capacity: number,
  ) {}

  static create(name: string, capacity: number): Room {
    const cleanName = name.trim();
    if (cleanName.length === 0) {
      throw new InvalidRoomError('El nombre de la sala es obligatorio.');
    }
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new InvalidRoomError(
        'La capacidad de la sala debe ser un número entero mayor que cero.',
      );
    }
    return new Room(cleanName, capacity);
  }
}
