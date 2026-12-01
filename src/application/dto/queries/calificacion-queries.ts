export interface GetCalificacionQuery { id: number }
export interface ListCalificacionesQuery { search?: string }
/** Reporte 1 de calificaciones: notas de un estudiante, opcionalmente en un periodo. */
export interface ReporteEstudianteQuery { estudiante: string; periodo?: string }
/** Reporte 2 de calificaciones: notas de una asignatura (y docente opcional) dentro de un rango. */
export interface ReporteAsignaturaQuery { asignatura: string; docente?: string; notaMinima: number; notaMaxima: number }
