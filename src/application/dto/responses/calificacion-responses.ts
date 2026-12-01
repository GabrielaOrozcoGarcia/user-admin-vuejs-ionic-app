export interface CalificacionResponse {
  id: number; fecha: string; estudiante: string; docente: string; asignatura: string; carrera: string;
  universidad: string; periodo: string; actividadEvaluada: string; porcentaje: number; nota: number;
}
export interface DefinitivaAsignatura {
  asignatura: string; periodo: string; porcentajeEvaluado: number; definitiva: number;
  estado: 'APROBADA' | 'REPROBADA' | 'EN CURSO';
}
export interface ReporteEstudianteResponse { rows: CalificacionResponse[]; definitivas: DefinitivaAsignatura[]; promedio: number | null }
export interface ReporteAsignaturaResponse { rows: CalificacionResponse[]; promedio: number | null; notaMasAlta: number | null; notaMasBaja: number | null; aprobados: number; reprobados: number }
export interface ResumenCalificaciones { total: number; promedio: number | null; aprobadas: number; estudiantes: number; asignaturas: number }
