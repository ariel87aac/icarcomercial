import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotificationWorkerService } from './notification-worker.service';

afterEach(() => vi.useRealTimers());

describe('recuperación periódica del trabajador', () => {
  it('recupera en ciclos posteriores al arranque y antes de tomar nuevos mensajes', async () => {
    vi.useFakeTimers();
    const events: string[] = [];
    const notifications = {
      recoverInterruptedProcessing: vi.fn(async () => { events.push('recover'); return { sent: 0, retried: 0, failed: 0 }; }),
      processNext: vi.fn(async () => { events.push('send'); return false; }),
    };
    const worker = new NotificationWorkerService(notifications as never,
      { get: (_key: string, fallback: unknown) => fallback } as never,
      { refreshStock: async () => {}, flushPendingUpdates: async () => {} } as never,
      { flushPending: async () => { events.push('outbox'); } } as never);
    worker.onModuleInit();
    await vi.advanceTimersByTimeAsync(10_000);
    worker.onModuleDestroy();
    expect(notifications.recoverInterruptedProcessing).toHaveBeenCalledTimes(3);
    expect(events).toEqual(['recover', 'outbox', 'send', 'recover', 'outbox', 'send', 'recover', 'outbox', 'send']);
  });

  it('no inicia el trabajador cuando está desactivado', () => {
    const notifications = { recoverInterruptedProcessing: vi.fn() };
    new NotificationWorkerService(notifications as never, { get: () => 'false' } as never,
      {} as never, {} as never).onModuleInit();
    expect(notifications.recoverInterruptedProcessing).not.toHaveBeenCalled();
  });
});
