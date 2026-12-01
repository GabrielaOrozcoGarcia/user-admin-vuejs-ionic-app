import type { InjectionKey } from 'vue';
import { inject } from 'vue';
import type { UseCases } from '../../application/ports/in/use-cases';
import type { CalificacionUseCases } from '../../application/ports/in/calificacion-use-cases';
export const USE_CASES: InjectionKey<UseCases> = Symbol('use-cases');
export const CALIFICACION_USE_CASES: InjectionKey<CalificacionUseCases> = Symbol('calificacion-use-cases');
export function useApplication() {
  const app = inject(USE_CASES);
  if (!app) throw new Error('Falta configurar los casos de uso.');
  return app;
}
export function useCalificaciones() {
  const app = inject(CALIFICACION_USE_CASES);
  if (!app) throw new Error('Falta configurar los casos de uso de calificaciones.');
  return app;
}
export const errorMessage = (e: unknown) => e instanceof Error ? e.message : 'Ocurrió un error inesperado.';
export const roleLabel: Record<string, string> = { ADMIN: 'Administrador', MEMBER: 'Miembro', REVIEWER: 'Revisor' };
export const statusLabel: Record<string, string> = { ACTIVE: 'Activo', INACTIVE: 'Inactivo', PENDING: 'Pendiente', BLOCKED: 'Bloqueado' };
export const formatNota = (n: number | null | undefined) => (n === null || n === undefined ? '—' : n.toFixed(1));
export const formatPorcentaje = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
/** Fecha local de hoy en formato AAAA-MM-DD. */
export const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
