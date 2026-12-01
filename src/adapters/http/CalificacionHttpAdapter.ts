import type { CalificacionGateway } from '../../domain/ports/out/CalificacionGateway';
import type { Calificacion } from '../../domain/model/Calificacion';
import type { ApiCalificacionResponse } from '../dto/responses/calificacion-responses';
import { fromApiCalificacion, toCalificacionRequest } from '../mapper/CalificacionApiMapper';
import { HttpClient } from './HttpClient';
export class CalificacionHttpAdapter implements CalificacionGateway {
  constructor(private readonly http: HttpClient) {}
  async list() { return (await this.http.request<ApiCalificacionResponse[]>('/calificaciones')).map(fromApiCalificacion); }
  async get(id: number) { return fromApiCalificacion(await this.http.request<ApiCalificacionResponse>(`/calificaciones/${id}`)); }
  async create(c: Calificacion) { return fromApiCalificacion(await this.http.request<ApiCalificacionResponse>('/calificaciones', 'POST', toCalificacionRequest(c))); }
  async update(c: Calificacion) { return fromApiCalificacion(await this.http.request<ApiCalificacionResponse>(`/calificaciones/${c.id}`, 'PUT', toCalificacionRequest(c))); }
  delete(id: number) { return this.http.request<void>(`/calificaciones/${id}`, 'DELETE'); }
}
