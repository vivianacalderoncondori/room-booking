import { Room } from '../../../domain/Room';

export interface RoomRepository {
  save(room: Room): void;
  findByName(name: string): Room | null;
  findAll(): Room[];
}
