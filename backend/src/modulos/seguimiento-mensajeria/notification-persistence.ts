import { DataSource, DeepPartial } from 'typeorm';
import { Notification } from './entidades/notification.entity';
import { NotificationStatus } from './entidades/tracking.enums';
import { CHANNEL_DISABLED_REASON } from './notification-omission';

export async function persistNotification(dataSource: DataSource, values: DeepPartial<Notification>): Promise<Notification> {
  try {
    return await dataSource.transaction(async manager => {
      // Disabling cannot pass this lock between checking the channel and saving the message.
      const channels = await manager.query('SELECT id FROM configuraciones_canal WHERE activa FOR SHARE');
      const repository = manager.getRepository(Notification);
      const existing = await repository.findOneBy({ idempotencyKey: values.idempotencyKey });
      if (existing) return existing;
      const omissionReason = values.omissionReason ?? (channels.length ? null : CHANNEL_DISABLED_REASON);
      return repository.save(repository.create({ ...values, omissionReason,
        status: omissionReason ? NotificationStatus.OMITTED : NotificationStatus.PENDING,
        processedAt: omissionReason ? new Date() : null,
      }));
    });
  } catch (error) {
    // A concurrent publisher may have committed the same event first.
    const duplicate = await dataSource.getRepository(Notification).findOneBy({ idempotencyKey: values.idempotencyKey });
    if (duplicate) return duplicate;
    throw error;
  }
}
