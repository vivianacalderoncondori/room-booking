export type RepositoryKind = 'memory' | 'sqlite';
export type NotifierKind = 'console' | 'file';
export type ClockKind = 'system' | 'fixed';

export interface AppConfig {
  repository: RepositoryKind;
  notifier: NotifierKind;
  clock: ClockKind;
  fixedNow: string;
  dbPath: string;
  notificationsLog: string;
}

function pick<T extends string>(
  name: string,
  value: string | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  const normalized = (value ?? fallback).trim().toLowerCase();
  if (!(allowed as readonly string[]).includes(normalized)) {
    throw new Error(`Valor inválido para ${name}: "${value}". Opciones: ${allowed.join(', ')}.`);
  }
  return normalized as T;
}

export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  return {
    repository: pick('REPOSITORY', env.REPOSITORY, ['memory', 'sqlite'] as const, 'sqlite'),
    notifier: pick('NOTIFIER', env.NOTIFIER, ['console', 'file'] as const, 'console'),
    clock: pick('CLOCK', env.CLOCK, ['system', 'fixed'] as const, 'system'),
    fixedNow: env.FIXED_NOW ?? '2026-12-03T08:00:00',
    dbPath: env.DB_PATH ?? 'data/room-booking.db',
    notificationsLog: env.NOTIFICATIONS_LOG ?? 'data/notifications.log',
  };
}
