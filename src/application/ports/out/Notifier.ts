export interface NotificationMessage {
  recipientName: string;
  recipientEmail: string;
  subject: string;
  body: string;
}

export interface Notifier {
  notify(message: NotificationMessage): void;
}
