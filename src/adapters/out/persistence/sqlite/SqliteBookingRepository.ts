import { BookingRepository } from '../../../../application/ports/out/BookingRepository';
import { Booking, BookingStatus } from '../../../../domain/Booking';
import { SqliteDb } from './database';

interface BookingRow {
  id: string;
  room_name: string;
  requester_name: string;
  requester_email: string;
  date: string;
  start_minutes: number;
  duration_minutes: number;
  status: string;
}

const toBooking = (row: BookingRow): Booking =>
  Booking.restore({
    id: row.id,
    roomName: row.room_name,
    requester: { name: row.requester_name, email: row.requester_email },
    date: row.date,
    startMinutes: row.start_minutes,
    durationMinutes: row.duration_minutes,
    status: row.status as BookingStatus,
  });

export class SqliteBookingRepository implements BookingRepository {
  constructor(private readonly db: SqliteDb) {}

  nextId(): string {
    const { total } = this.db.prepare('SELECT COUNT(*) AS total FROM bookings').get() as {
      total: number;
    };
    return `R-${String(total + 1).padStart(4, '0')}`;
  }

  save(booking: Booking): void {
    const b = booking.toSnapshot();
    this.db
      .prepare(
        `INSERT INTO bookings (id, room_name, requester_name, requester_email, date, start_minutes, duration_minutes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = excluded.status`,
      )
      .run(
        b.id,
        b.roomName,
        b.requester.name,
        b.requester.email,
        b.date,
        b.startMinutes,
        b.durationMinutes,
        b.status,
      );
  }

  findById(id: string): Booking | null {
    const row = this.db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as
      BookingRow | undefined;
    return row ? toBooking(row) : null;
  }

  findActiveByRoomAndDate(roomName: string, date: string): Booking[] {
    const rows = this.db
      .prepare("SELECT * FROM bookings WHERE status = 'ACTIVE' AND room_name = ? AND date = ?")
      .all(roomName, date) as BookingRow[];
    return rows.map(toBooking);
  }
}
