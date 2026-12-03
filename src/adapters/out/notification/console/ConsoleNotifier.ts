import { NotificationMessage, Notifier } from '../../../../application/ports/out/Notifier';

export class ConsoleNotifier implements Notifier {
  notify(message: NotificationMessage): void {
    console.log(
      `\n[NOTIFICACION] Para: ${message.recipientName} <${message.recipientEmail}>\n` +
        `  Asunto: ${message.subject}\n  ${message.body}\n`,
    );
  }
}
