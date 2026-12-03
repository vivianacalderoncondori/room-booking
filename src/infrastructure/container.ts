import { CliApp } from '../adapters/in/cli/CliApp';
import { FixedClock } from '../adapters/out/clock/fixed/FixedClock';
import { SystemClock } from '../adapters/out/clock/system/SystemClock';
import { ConsoleNotifier } from '../adapters/out/notification/console/ConsoleNotifier';
import { FileNotifier } from '../adapters/out/notification/file/FileNotifier';
import { InMemoryBookingRepository } from '../adapters/out/persistence/memory/InMemoryBookingRepository';
import { InMemoryRoomRepository } from '../adapters/out/persistence/memory/InMemoryRoomRepository';
import { openSqliteDatabase } from '../adapters/out/persistence/sqlite/database';
import { SqliteBookingRepository } from '../adapters/out/persistence/sqlite/SqliteBookingRepository';
import { SqliteRoomRepository } from '../adapters/out/persistence/sqlite/SqliteRoomRepository';
import { BookingRepository } from '../application/ports/out/BookingRepository';
import { Clock } from '../application/ports/out/Clock';
import { Notifier } from '../application/ports/out/Notifier';
import { RoomRepository } from '../application/ports/out/RoomRepository';
import { BookRoomService } from '../application/services/BookRoomService';
import { CancelBookingService } from '../application/services/CancelBookingService';
import { GetScheduleService } from '../application/services/GetScheduleService';
import { ListRoomsService } from '../application/services/ListRoomsService';
import { RegisterRoomService } from '../application/services/RegisterRoomService';
import { AppConfig } from './config';
import { seedRooms } from './seed';

export function buildContainer(config: AppConfig): { cli: CliApp; close: () => void } {
  let rooms: RoomRepository;
  let bookings: BookingRepository;
  let close: () => void = () => undefined;

  if (config.repository === 'sqlite') {
    const db = openSqliteDatabase(config.dbPath);
    rooms = new SqliteRoomRepository(db);
    bookings = new SqliteBookingRepository(db);
    close = () => db.close();
  } else {
    rooms = new InMemoryRoomRepository();
    bookings = new InMemoryBookingRepository();
  }

  const notifier: Notifier =
    config.notifier === 'file' ? new FileNotifier(config.notificationsLog) : new ConsoleNotifier();

  const clock: Clock =
    config.clock === 'fixed' ? new FixedClock(new Date(config.fixedNow)) : new SystemClock();

  const registerRoom = new RegisterRoomService(rooms);
  seedRooms(rooms, registerRoom);

  const cli = new CliApp(
    {
      registerRoom,
      bookRoom: new BookRoomService(rooms, bookings, notifier, clock),
      cancelBooking: new CancelBookingService(bookings, notifier),
      getSchedule: new GetScheduleService(rooms, bookings),
      listRooms: new ListRoomsService(rooms),
    },
    `Repositorio: ${config.repository} | Notificador: ${config.notifier} | Reloj: ${config.clock}`,
  );

  return { cli, close };
}
