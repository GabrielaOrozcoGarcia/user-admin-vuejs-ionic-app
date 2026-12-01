import type { CalificacionUseCases } from '../ports/in/calificacion-use-cases';
import type { CalificacionGateway } from '../../domain/ports/out/CalificacionGateway';
import type { SaveCalificacionCommand, DeleteCalificacionCommand } from '../dto/commands/calificacion-commands';
import type { GetCalificacionQuery, ListCalificacionesQuery, ReporteAsignaturaQuery, ReporteEstudianteQuery } from '../dto/queries/calificacion-queries';
import type { CalificacionResponse, DefinitivaAsignatura } from '../dto/responses/calificacion-responses';
import { Calificacion } from '../../domain/model/Calificacion';
import { DomainError } from '../../domain/exceptions/errors';
import { NOTA_APROBATORIA, NOTA_MAXIMA, NOTA_MINIMA } from '../../domain/constants/calificacion';
import { toCalificacionResponse } from '../mapper/CalificacionMapper';

// Compara sin tildes ni mayúsculas: "Pérez" coincide con "perez".
const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
const contains = (value: string, search: string) => normalize(value).includes(normalize(search));
const round = (n: number) => Math.round(n * 100) / 100;
const average = (values: number[]) => (values.length ? round(values.reduce((a, b) => a + b, 0) / values.length) : null);
const byFecha = (a: CalificacionResponse, b: CalificacionResponse) => b.fecha.localeCompare(a.fecha) || b.id - a.id;

export class CalificacionApplicationService implements CalificacionUseCases {
  constructor(private readonly gateway: CalificacionGateway) {}

  private async all() { return (await this.gateway.list()).map(toCalificacionResponse).sort(byFecha); }

  async listCalificaciones(query: ListCalificacionesQuery = {}) {
    const rows = await this.all();
    const search = query.search?.trim();
    return search ? rows.filter(c => contains(`${c.estudiante} ${c.docente} ${c.asignatura} ${c.periodo} ${c.actividadEvaluada}`, search)) : rows;
  }

  async getCalificacion(q: GetCalificacionQuery) {
    if (!Number.isInteger(q.id) || q.id <= 0) throw new DomainError('El identificador de la calificación no es válido.');
    return toCalificacionResponse(await this.gateway.get(q.id));
  }

  async saveCalificacion(c: SaveCalificacionCommand) {
    const calificacion = new Calificacion({ ...c, id: c.id ?? null });
    return toCalificacionResponse(calificacion.id ? await this.gateway.update(calificacion) : await this.gateway.create(calificacion));
  }

  deleteCalificacion(c: DeleteCalificacionCommand) { return this.gateway.delete(c.id); }

  async resumen() {
    const rows = await this.all();
    return {
      total: rows.length,
      promedio: average(rows.map(r => r.nota)),
      aprobadas: rows.filter(r => r.nota >= NOTA_APROBATORIA).length,
      estudiantes: new Set(rows.map(r => normalize(r.estudiante))).size,
      asignaturas: new Set(rows.map(r => normalize(r.asignatura))).size,
    };
  }

  /** Reporte 1: calificaciones de un estudiante y su nota definitiva ponderada por asignatura. */
  async reportePorEstudiante(q: ReporteEstudianteQuery) {
    if (!q.estudiante?.trim()) throw new DomainError('Ingresa el nombre del estudiante.');
    const periodo = q.periodo?.trim();
    const rows = (await this.all()).filter(c => contains(c.estudiante, q.estudiante) && (!periodo || contains(c.periodo, periodo)));
    const groups = new Map<string, CalificacionResponse[]>();
    for (const r of rows) {
      const key = `${normalize(r.estudiante)}|${normalize(r.asignatura)}|${normalize(r.periodo)}`;
      groups.set(key, [...(groups.get(key) ?? []), r]);
    }
    const definitivas: DefinitivaAsignatura[] = [...groups.values()].map(items => {
      const porcentajeEvaluado = round(items.reduce((sum, i) => sum + i.porcentaje, 0));
      const definitiva = round(items.reduce((sum, i) => sum + (i.nota * i.porcentaje) / 100, 0));
      const estado: DefinitivaAsignatura['estado'] = porcentajeEvaluado < 100 ? 'EN CURSO' : definitiva >= NOTA_APROBATORIA ? 'APROBADA' : 'REPROBADA';
      return { asignatura: items[0]!.asignatura, periodo: items[0]!.periodo, porcentajeEvaluado, definitiva, estado };
    }).sort((a, b) => a.asignatura.localeCompare(b.asignatura));
    return { rows, definitivas, promedio: average(rows.map(r => r.nota)) };
  }

  /** Reporte 2: calificaciones de una asignatura (y docente opcional) con nota dentro de un rango. */
  async reportePorAsignatura(q: ReporteAsignaturaQuery) {
    if (!q.asignatura?.trim()) throw new DomainError('Ingresa la asignatura.');
    const min = Number(q.notaMinima), max = Number(q.notaMaxima);
    if (!Number.isFinite(min) || !Number.isFinite(max) || min < NOTA_MINIMA || max > NOTA_MAXIMA || min > max) {
      throw new DomainError('El rango de notas debe estar entre 0.0 y 5.0, y la mínima no puede ser mayor que la máxima.');
    }
    const docente = q.docente?.trim();
    const rows = (await this.all()).filter(c => contains(c.asignatura, q.asignatura) && (!docente || contains(c.docente, docente)) && c.nota >= min && c.nota <= max);
    const notas = rows.map(r => r.nota);
    return {
      rows,
      promedio: average(notas),
      notaMasAlta: notas.length ? Math.max(...notas) : null,
      notaMasBaja: notas.length ? Math.min(...notas) : null,
      aprobados: notas.filter(n => n >= NOTA_APROBATORIA).length,
      reprobados: notas.filter(n => n < NOTA_APROBATORIA).length,
    };
  }
}
