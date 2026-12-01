import type { Calificacion } from '../../domain/model/Calificacion';
import type { CalificacionResponse } from '../dto/responses/calificacion-responses';
export const toCalificacionResponse = (c: Calificacion): CalificacionResponse => ({
  id: c.id ?? 0, fecha: c.fecha, estudiante: c.estudiante, docente: c.docente, asignatura: c.asignatura, carrera: c.carrera,
  universidad: c.universidad, periodo: c.periodo, actividadEvaluada: c.actividadEvaluada, porcentaje: c.porcentaje, nota: c.nota,
});
