import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FileNotifier } from '../../src/adapters/out/notification/file/FileNotifier';
import { openSqliteDatabase } from '../../src/adapters/out/persistence/sqlite/database';
import { SqliteBookingRepository } from '../../src/adapters/out/persistence/sqlite/SqliteBookingRepository';
import { SqliteRoomRepository } from '../../src/adapters/out/persistence/sqlite/SqliteRoomRepository';
import { Booking } from '../../src/domain/Booking';
import { Room } from '../../src/domain/Room';

let dir: string;
let dbPath: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'room-booking-'));
  dbPath = join(dir, 'test.db');
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

const newBooking = (id: string) =>
  Booking.create(
    {
      id,
      roomName: 'Sala Sajama',
      requesterName: 'Ana Pérez',
      requesterEmail: 'ana@mail.com',
      date: '2026-12-10',
      startTime: '10:00',
      durationMinutes: 60,
    },
    new Date('2026-12-03T08:00:00'),
  );

describe('Repositorio SQLite (integración)', () => {
  it('conserva salas y reservas al cerrar y volver a abrir la base', () => {
    const db1 = openSqliteDatabase(dbPath);
    new SqliteRoomRepository(db1).save(Room.create('Sala Sajama', 20));
    const bookings1 = new SqliteBookingRepository(db1);
    bookings1.save(newBooking(bookings1.nextId()));
    db1.close();

    const db2 = openSqliteDatabase(dbPath);
    expect(new SqliteRoomRepository(db2).findByName('Sala Sajama')?.capacity).toBe(20);
    const restored = new SqliteBookingRepository(db2).findById('R-0001');
    expect(restored?.startTime).toBe('10:00');
    db2.close();
  });

  it('guarda la cancelación y la excluye de las reservas activas', () => {
    const db = openSqliteDatabase(dbPath);
    const repo = new SqliteBookingRepository(db);
    const booking = newBooking(repo.nextId());
    repo.save(booking);
    booking.cancel();
    repo.save(booking);

    expect(repo.findById(booking.id)?.status).toBe('CANCELLED');
    expect(repo.findActiveByRoomAndDate('Sala Sajama', '2026-12-10')).toHaveLength(0);
    db.close();
  });
});

describe('Notificador de archivo (integración)', () => {
  it('escribe la notificación en el archivo de registro', () => {
    const logPath = join(dir, 'logs', 'notifications.log');
    new FileNotifier(logPath).notify({
      recipientName: 'Ana Pérez',
      recipientEmail: 'ana@mail.com',
      subject: 'Reserva confirmada',
      body: 'Prueba',
    });
    expect(readFileSync(logPath, 'utf8')).toContain('Reserva confirmada');
  });
});
