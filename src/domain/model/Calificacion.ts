import { DomainError } from '../exceptions/errors';
import { NOTA_MAXIMA, NOTA_MINIMA, PERIODO_MAXIMO, PORCENTAJE_MAXIMO, TEXTO_MAXIMO } from '../constants/calificacion';

export interface CalificacionProps {
  id: number | null;
  fecha: string;
  estudiante: string;
  docente: string;
  asignatura: string;
  carrera: string;
  universidad: string;
  periodo: string;
  actividadEvaluada: string;
  porcentaje: number;
  nota: number;
}

const LABELS: Record<string, string> = {
  estudiante: 'El estudiante', docente: 'El docente', asignatura: 'La asignatura', carrera: 'La carrera',
  universidad: 'La universidad', periodo: 'El periodo', actividadEvaluada: 'La actividad evaluada',
};

function texto(field: keyof typeof LABELS, value: string, max = TEXTO_MAXIMO) {
  const clean = (value ?? '').trim();
  if (!clean) throw new DomainError(`${LABELS[field]} es obligatorio.`);
  if (clean.length > max) throw new DomainError(`${LABELS[field]} no puede tener más de ${max} caracteres.`);
  return clean;
}

function fechaValida(value: string) {
  const clean = (value ?? '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  const date = match ? new Date(Date.UTC(+match[1]!, +match[2]! - 1, +match[3]!)) : null;
  if (!date || date.toISOString().slice(0, 10) !== clean) throw new DomainError('La fecha debe tener el formato AAAA-MM-DD.');
  return clean;
}

function numero(value: number, min: number, max: number, mensaje: string) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max) throw new DomainError(mensaje);
  return Math.round(n * 100) / 100;
}

/** Tabla del ejercicio 22: Calificaciones. */
export class Calificacion {
  readonly id: number | null;
  readonly fecha: string;
  readonly estudiante: string;
  readonly docente: string;
  readonly asignatura: string;
  readonly carrera: string;
  readonly universidad: string;
  readonly periodo: string;
  readonly actividadEvaluada: string;
  readonly porcentaje: number;
  readonly nota: number;
  constructor(p: CalificacionProps) {
    this.id = p.id;
    this.fecha = fechaValida(p.fecha);
    this.estudiante = texto('estudiante', p.estudiante);
    this.docente = texto('docente', p.docente);
    this.asignatura = texto('asignatura', p.asignatura);
    this.carrera = texto('carrera', p.carrera);
    this.universidad = texto('universidad', p.universidad);
    this.periodo = texto('periodo', p.periodo, PERIODO_MAXIMO);
    this.actividadEvaluada = texto('actividadEvaluada', p.actividadEvaluada);
    this.porcentaje = numero(p.porcentaje, 0, PORCENTAJE_MAXIMO, 'El porcentaje debe estar entre 0 y 100.');
    this.nota = numero(p.nota, NOTA_MINIMA, NOTA_MAXIMA, 'La nota debe estar entre 0.0 y 5.0.');
  }
  /** Aporte de esta actividad a la nota definitiva (nota × porcentaje). */
  get aporte() { return (this.nota * this.porcentaje) / 100; }
}
