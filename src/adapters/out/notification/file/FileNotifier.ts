import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { NotificationMessage, Notifier } from '../../../../application/ports/out/Notifier';

export class FileNotifier implements Notifier {
  constructor(private readonly filePath: string) {
    mkdirSync(dirname(filePath), { recursive: true });
  }

  notify(message: NotificationMessage): void {
    const line =
      `[${new Date().toISOString()}] Para: ${message.recipientName} <${message.recipientEmail}>` +
      ` | ${message.subject} | ${message.body}\n`;
    appendFileSync(this.filePath, line, 'utf8');
  }
}
