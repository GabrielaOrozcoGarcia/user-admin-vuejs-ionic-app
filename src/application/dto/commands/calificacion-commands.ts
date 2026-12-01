export interface SaveCalificacionCommand {
  id?: number | null;
  fecha: string; estudiante: string; docente: string; asignatura: string; carrera: string;
  universidad: string; periodo: string; actividadEvaluada: string; porcentaje: number; nota: number;
}
export interface DeleteCalificacionCommand { id: number }
