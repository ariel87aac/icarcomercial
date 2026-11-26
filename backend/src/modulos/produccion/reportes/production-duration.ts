import { ProductionDetailStage } from '../dominio/production.enums';

export interface ProductionDuration {
  seconds: number | null;
  display: string;
}

export function productionDuration(
  startedAt: string | null, completedAt: string | null, stage: ProductionDetailStage,
): ProductionDuration {
  const unavailable = (display: string): ProductionDuration => ({ seconds: null, display });
  if (stage === ProductionDetailStage.CANCELLED) return unavailable('No aplica');
  if (!completedAt) {
    return unavailable([ProductionDetailStage.COMPLETED, ProductionDetailStage.CLOSED_WITH_INCIDENT].includes(stage)
      ? 'Sin registro' : 'Pendiente');
  }
  if (!startedAt) return unavailable('Sin registro');
  const elapsed = new Date(completedAt).getTime() - new Date(startedAt).getTime();
  if (!Number.isFinite(elapsed) || elapsed < 0) return unavailable('Revisar fechas');
  const seconds = Math.floor(elapsed / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return { seconds, display: [hours, minutes, seconds % 60].map(value => String(value).padStart(2, '0')).join(':') };
}
