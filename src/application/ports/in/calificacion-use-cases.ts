import type { SaveCalificacionCommand, DeleteCalificacionCommand } from '../../dto/commands/calificacion-commands';
import type { GetCalificacionQuery, ListCalificacionesQuery, ReporteAsignaturaQuery, ReporteEstudianteQuery } from '../../dto/queries/calificacion-queries';
import type { CalificacionResponse, ReporteAsignaturaResponse, ReporteEstudianteResponse, ResumenCalificaciones } from '../../dto/responses/calificacion-responses';
export interface ListCalificacionesUseCase { listCalificaciones(query?: ListCalificacionesQuery): Promise<CalificacionResponse[]> }
export interface GetCalificacionUseCase { getCalificacion(query: GetCalificacionQuery): Promise<CalificacionResponse> }
export interface SaveCalificacionUseCase { saveCalificacion(command: SaveCalificacionCommand): Promise<CalificacionResponse> }
export interface DeleteCalificacionUseCase { deleteCalificacion(command: DeleteCalificacionCommand): Promise<void> }
export interface ResumenCalificacionesUseCase { resumen(): Promise<ResumenCalificaciones> }
export interface ReporteEstudianteUseCase { reportePorEstudiante(query: ReporteEstudianteQuery): Promise<ReporteEstudianteResponse> }
export interface ReporteAsignaturaUseCase { reportePorAsignatura(query: ReporteAsignaturaQuery): Promise<ReporteAsignaturaResponse> }
export type CalificacionUseCases = ListCalificacionesUseCase & GetCalificacionUseCase & SaveCalificacionUseCase & DeleteCalificacionUseCase & ResumenCalificacionesUseCase & ReporteEstudianteUseCase & ReporteAsignaturaUseCase;
