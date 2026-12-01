import type { Calificacion } from '../../model/Calificacion';
export interface CalificacionGateway {
  list(): Promise<Calificacion[]>;
  get(id: number): Promise<Calificacion>;
  create(calificacion: Calificacion): Promise<Calificacion>;
  update(calificacion: Calificacion): Promise<Calificacion>;
  delete(id: number): Promise<void>;
}
