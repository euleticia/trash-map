import type { ProximityStatus } from '../types/entities';

export function proximityCopy(status: ProximityStatus, etaMinutes: number): string {
  if (status === 'far') {
    return 'Caminhão longe';
  }
  if (status === 'passed') {
    return 'Caminhão passou';
  }
  const minutes = Math.max(1, Math.round(etaMinutes));
  return `Caminhão se aproximando (a ${minutes} minutos)`;
}
