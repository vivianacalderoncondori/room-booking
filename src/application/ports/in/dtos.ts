export interface RegisterRoomCommand {
  name: string;
  capacity: number;
}

export interface BookRoomCommand {
  roomName: string;
  requesterName: string;
  requesterEmail: string;
  date: string; // AAAA-MM-DD
  startTime: string; // HH:MM
  durationMinutes: number;
}

export interface ScheduleQuery {
  roomName: string;
  date: string;
}

export interface RoomView {
  name: string;
  capacity: number;
}

export interface BookingView {
  id: string;
  roomName: string;
  requesterName: string;
  requesterEmail: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  status: 'ACTIVE' | 'CANCELLED';
}
