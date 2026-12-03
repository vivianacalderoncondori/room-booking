import { RoomRepository } from '../../../../application/ports/out/RoomRepository';
import { Room } from '../../../../domain/Room';
import { SqliteDb } from './database';

interface RoomRow {
  name: string;
  capacity: number;
}

const toRoom = (row: RoomRow): Room => Room.create(row.name, row.capacity);

export class SqliteRoomRepository implements RoomRepository {
  constructor(private readonly db: SqliteDb) {}

  save(room: Room): void {
    this.db
      .prepare(
        'INSERT INTO rooms (name, capacity) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET capacity = excluded.capacity',
      )
      .run(room.name, room.capacity);
  }

  findByName(name: string): Room | null {
    const row = this.db.prepare('SELECT name, capacity FROM rooms WHERE name = ?').get(name) as
      RoomRow | undefined;
    return row ? toRoom(row) : null;
  }

  findAll(): Room[] {
    const rows = this.db
      .prepare('SELECT name, capacity FROM rooms ORDER BY name')
      .all() as RoomRow[];
    return rows.map(toRoom);
  }
}
