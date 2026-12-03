import { stdin as input, stdout as output } from 'node:process';
import { createInterface, Interface } from 'node:readline/promises';
import { BookRoomUseCase } from '../../../application/ports/in/BookRoomUseCase';
import { CancelBookingUseCase } from '../../../application/ports/in/CancelBookingUseCase';
import { BookingView } from '../../../application/ports/in/dtos';
import { GetScheduleUseCase } from '../../../application/ports/in/GetScheduleUseCase';
import { ListRoomsUseCase } from '../../../application/ports/in/ListRoomsUseCase';
import { RegisterRoomUseCase } from '../../../application/ports/in/RegisterRoomUseCase';
import { BusinessRules } from '../../../domain/BusinessRules';
import { DomainError } from '../../../domain/errors';

export const AUTHOR_NAME = 'Viviana Judith Calderón Condori';

export interface CliUseCases {
  registerRoom: RegisterRoomUseCase;
  bookRoom: BookRoomUseCase;
  cancelBooking: CancelBookingUseCase;
  getSchedule: GetScheduleUseCase;
  listRooms: ListRoomsUseCase;
}

const LINE = '='.repeat(60);
const pad = (n: number) => String(n).padStart(2, '0');

export class CliApp {
  private rl!: Interface;

  constructor(
    private readonly useCases: CliUseCases,
    private readonly adapterInfo: string,
  ) {}

  async run(): Promise<void> {
    this.rl = createInterface({ input, output });
    this.printHeader();

    let running = true;
    while (running) {
      this.printMenu();
      const option = await this.ask('Opción: ');
      try {
        switch (option) {
          case '1':
            await this.registerRoom();
            break;
          case '2':
            await this.bookRoom();
            break;
          case '3':
            await this.cancelBooking();
            break;
          case '4':
            await this.showSchedule();
            break;
          case '5':
            this.listRooms();
            break;
          case '0':
            running = false;
            break;
          default:
            console.log('\nOpción no válida.\n');
        }
      } catch (error) {
        if (error instanceof DomainError) {
          console.log(`\n✖ Error: ${error.message}\n`);
        } else {
          throw error;
        }
      }
    }

    this.rl.close();
    console.log(`\nGracias por usar el sistema. — ${AUTHOR_NAME}\n`);
  }

  private async ask(question: string): Promise<string> {
    return (await this.rl.question(question)).trim();
  }

  private printHeader(): void {
    console.log(LINE);
    console.log('  SISTEMA DE RESERVAS DE SALAS DE ESTUDIO');
    console.log(`  Bienvenida/o — Autora: ${AUTHOR_NAME}`);
    console.log(
      `  Horario: ${pad(BusinessRules.OPENING_HOUR)}:00 a ${pad(BusinessRules.CLOSING_HOUR)}:00` +
        ` | Duración máxima: ${BusinessRules.MAX_DURATION_HOURS} horas`,
    );
    console.log(`  ${this.adapterInfo}`);
    console.log(LINE);
  }

  private printMenu(): void {
    console.log('1) Registrar sala');
    console.log('2) Reservar sala');
    console.log('3) Cancelar reserva');
    console.log('4) Consultar agenda');
    console.log('5) Listar salas');
    console.log('0) Salir');
  }

  private async registerRoom(): Promise<void> {
    const name = await this.ask('Nombre de la sala: ');
    const capacity = Number(await this.ask('Capacidad: '));
    const room = this.useCases.registerRoom.execute({ name, capacity });
    console.log(`\n✔ Sala registrada: ${room.name} (capacidad ${room.capacity})\n`);
  }

  private async bookRoom(): Promise<void> {
    this.listRooms();
    const roomName = await this.ask('Sala: ');
    const requesterName = await this.ask('Nombre del solicitante: ');
    const requesterEmail = await this.ask('Correo del solicitante: ');
    const date = await this.ask('Fecha (AAAA-MM-DD): ');
    const startTime = await this.ask('Hora de inicio (HH:MM): ');
    const durationMinutes = Number(await this.ask('Duración en minutos (múltiplo de 30): '));

    const booking = this.useCases.bookRoom.execute({
      roomName,
      requesterName,
      requesterEmail,
      date,
      startTime,
      durationMinutes,
    });
    console.log(
      `\n✔ Reserva ${booking.id} confirmada: ${booking.roomName}, ${booking.date} de ${booking.startTime} a ${booking.endTime}\n`,
    );
  }

  private async cancelBooking(): Promise<void> {
    const id = await this.ask('Código de la reserva (ej. R-0001): ');
    const booking = this.useCases.cancelBooking.execute(id);
    console.log(`\n✔ Reserva ${booking.id} cancelada.\n`);
  }

  private async showSchedule(): Promise<void> {
    const roomName = await this.ask('Sala: ');
    const date = await this.ask('Fecha (AAAA-MM-DD): ');
    const agenda = this.useCases.getSchedule.execute({ roomName, date });

    console.log(`\n${LINE}`);
    console.log(`  AGENDA — ${roomName} — ${date}`);
    console.log(`  Reporte generado por: ${AUTHOR_NAME}`);
    console.log(LINE);
    if (agenda.length === 0) {
      console.log('  No hay reservas activas para ese día.');
    } else {
      agenda.forEach((b: BookingView) =>
        console.log(
          `  ${b.startTime}-${b.endTime}  ${b.id}  ${b.requesterName} <${b.requesterEmail}>`,
        ),
      );
    }
    console.log(`${LINE}\n`);
  }

  private listRooms(): void {
    console.log('\nSalas disponibles:');
    this.useCases.listRooms
      .execute()
      .forEach((r) => console.log(`  - ${r.name} (capacidad ${r.capacity})`));
    console.log('');
  }
}
