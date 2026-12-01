import type { CalificacionRequest } from '../requests/calificacion-requests';
/** El API devuelve porcentaje y nota como BigDecimal: pueden llegar como número o texto. */
export interface ApiCalificacionResponse extends Omit<CalificacionRequest, 'porcentaje' | 'nota'> { id: number; porcentaje: number | string; nota: number | string }
