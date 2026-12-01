import { Calificacion } from '../../domain/model/Calificacion';
import type { ApiCalificacionResponse } from '../dto/responses/calificacion-responses';
import type { CalificacionRequest } from '../dto/requests/calificacion-requests';
export const fromApiCalificacion = (c: ApiCalificacionResponse) => new Calificacion({ ...c, porcentaje: Number(c.porcentaje), nota: Number(c.nota) });
export const toCalificacionRequest = (c: Calificacion): CalificacionRequest => ({
  fecha: c.fecha, estudiante: c.estudiante, docente: c.docente, asignatura: c.asignatura, carrera: c.carrera,
  universidad: c.universidad, periodo: c.periodo, actividadEvaluada: c.actividadEvaluada, porcentaje: c.porcentaje, nota: c.nota,
});
