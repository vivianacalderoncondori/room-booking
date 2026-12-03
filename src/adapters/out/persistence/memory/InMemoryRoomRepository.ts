import { RoomRepository } from '../../../../application/ports/out/RoomRepository';
import { Room } from '../../../../domain/Room';

export class InMemoryRoomRepository implements RoomRepository {
  private readonly rooms = new Map<string, { name: string; capacity: number }>();

  save(room: Room): void {
    this.rooms.set(room.name, { name: room.name, capacity: room.capacity });
  }

  findByName(name: string): Room | null {
    const row = this.rooms.get(name);
    return row ? Room.create(row.name, row.capacity) : null;
  }

  findAll(): Room[] {
    return [...this.rooms.values()].map((row) => Room.create(row.name, row.capacity));
  }
}
