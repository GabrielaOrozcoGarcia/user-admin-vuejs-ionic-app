<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonInput, IonSelect, IonSelectOption, IonSegment, IonSegmentButton, IonLabel } from '@ionic/vue';
import { useApplication, useCalificaciones, errorMessage, formatNota, formatPorcentaje, roleLabel, statusLabel } from '../context';
import { USER_ROLES, USER_STATUSES } from '../../../domain/constants/user';
import { NOTA_APROBATORIA } from '../../../domain/constants/calificacion';
import type { ReporteAsignaturaResponse, ReporteEstudianteResponse } from '../../../application/dto/responses/calificacion-responses';
import type { UsersReportResponse } from '../../../application/dto/responses/user-responses';
import type { UsersSearchQuery } from '../../../application/dto/queries/user-queries';

type ReportKey = 'estudiante' | 'asignatura' | 'rol' | 'buscar';
const app = useApplication(); const notas = useCalificaciones();
const canReadUsers = computed(() => ['ADMIN', 'REVIEWER'].includes(app.currentSession()?.role || ''));
const active = ref<ReportKey>('estudiante');
const busy = ref(false); const error = ref('');

// Parámetros de cada reporte
const pEstudiante = reactive({ estudiante: '', periodo: '' });
const pAsignatura = reactive({ asignatura: '', docente: '', notaMinima: '0' as string | number, notaMaxima: '5' as string | number });
const pRol = reactive({ role: '', status: '' });
const pBuscar = reactive<{ field: UsersSearchQuery['field']; text: string }>({ field: 'name', text: '' });

// Resultados
const rEstudiante = ref<ReporteEstudianteResponse | null>(null);
const rAsignatura = ref<ReporteAsignaturaResponse | null>(null);
const rRol = ref<UsersReportResponse | null>(null);
const rBuscar = ref<UsersReportResponse | null>(null);

const reports: { key: ReportKey; label: string; users?: boolean }[] = [
  { key: 'estudiante', label: 'Por estudiante' },
  { key: 'asignatura', label: 'Por asignatura' },
  { key: 'rol', label: 'Usuarios por rol', users: true },
  { key: 'buscar', label: 'Buscar usuarios', users: true },
];

async function run() {
  if (busy.value) return;
  busy.value = true; error.value = '';
  try {
    if (active.value === 'estudiante') rEstudiante.value = await notas.reportePorEstudiante({ ...pEstudiante });
    if (active.value === 'asignatura') rAsignatura.value = await notas.reportePorAsignatura({ ...pAsignatura, notaMinima: Number(pAsignatura.notaMinima), notaMaxima: Number(pAsignatura.notaMaxima) });
    if (active.value === 'rol') rRol.value = await app.reportByRoleStatus({ role: pRol.role as never, status: pRol.status as never });
    if (active.value === 'buscar') rBuscar.value = await app.reportBySearch({ ...pBuscar });
  } catch (e) { error.value = errorMessage(e); } finally { busy.value = false; }
}
function select(key: unknown) { active.value = key as ReportKey; error.value = ''; }
const usersResult = computed(() => (active.value === 'rol' ? rRol.value : active.value === 'buscar' ? rBuscar.value : null));
const fieldLabel: Record<UsersSearchQuery['field'], string> = { name: 'Nombre', username: 'Usuario', email: 'Correo' };
</script>
<template><IonPage><IonHeader><IonToolbar><IonTitle>Reportes</IonTitle></IonToolbar></IonHeader><IonContent>
<main class="page-content">
<p class="eyebrow">REPORTES PARAMETRIZADOS</p><h1>Reportes.</h1>
<p class="muted">Dos reportes por cada tabla. Elige uno, ingresa los parámetros y pulsa <strong>Generar reporte</strong>.</p>

<IonSegment :value="active" scrollable class="report-tabs" @ionChange="select($event.detail.value)">
  <IonSegmentButton v-for="r in reports" :key="r.key" :value="r.key"><IonLabel>{{ r.label }}</IonLabel></IonSegmentButton>
</IonSegment>

<section class="panel">
  <form @submit.prevent="run">
    <template v-if="active === 'estudiante'">
      <h2>Calificaciones de un estudiante</h2>
      <p class="field-hint">Muestra sus notas y calcula la definitiva ponderada (nota × porcentaje) por asignatura.</p>
      <IonInput v-model="pEstudiante.estudiante" label="Estudiante" label-placement="stacked" fill="outline" placeholder="Ej. Ana Perez" required/>
      <IonInput v-model="pEstudiante.periodo" label="Periodo (opcional)" label-placement="stacked" fill="outline" placeholder="Ej. 2026-2"/>
    </template>
    <template v-else-if="active === 'asignatura'">
      <h2>Calificaciones por asignatura y rango de notas</h2>
      <p class="field-hint">Filtra por asignatura, docente (opcional) y un rango de notas; muestra promedio, aprobados y reprobados.</p>
      <IonInput v-model="pAsignatura.asignatura" label="Asignatura" label-placement="stacked" fill="outline" placeholder="Ej. Electiva II" required/>
      <IonInput v-model="pAsignatura.docente" label="Docente (opcional)" label-placement="stacked" fill="outline"/>
      <div class="two-cols">
        <IonInput v-model="pAsignatura.notaMinima" label="Nota mínima" label-placement="stacked" fill="outline" type="number" inputmode="decimal" :min="0" :max="5" step="0.1" required/>
        <IonInput v-model="pAsignatura.notaMaxima" label="Nota máxima" label-placement="stacked" fill="outline" type="number" inputmode="decimal" :min="0" :max="5" step="0.1" required/>
      </div>
    </template>
    <template v-else-if="!canReadUsers">
      <p class="notice" role="alert">Los reportes de usuarios solo están disponibles para los roles Administrador y Revisor.</p>
    </template>
    <template v-else-if="active === 'rol'">
      <h2>Usuarios por rol y estado</h2>
      <p class="field-hint">Deja un filtro en "Todos" para no aplicarlo.</p>
      <IonSelect v-model="pRol.role" label="Rol" label-placement="stacked" fill="outline" interface="alert"><IonSelectOption value="">Todos los roles</IonSelectOption><IonSelectOption v-for="r in USER_ROLES" :key="r" :value="r">{{ roleLabel[r] }}</IonSelectOption></IonSelect>
      <IonSelect v-model="pRol.status" label="Estado" label-placement="stacked" fill="outline" interface="alert"><IonSelectOption value="">Todos los estados</IonSelectOption><IonSelectOption v-for="s in USER_STATUSES" :key="s" :value="s">{{ statusLabel[s] }}</IonSelectOption></IonSelect>
    </template>
    <template v-else>
      <h2>Buscar usuarios</h2>
      <p class="field-hint">Busca un texto dentro del campo elegido.</p>
      <IonSelect v-model="pBuscar.field" label="Buscar en" label-placement="stacked" fill="outline" interface="alert"><IonSelectOption v-for="(label, key) in fieldLabel" :key="key" :value="key">{{ label }}</IonSelectOption></IonSelect>
      <IonInput v-model="pBuscar.text" label="Texto a buscar" label-placement="stacked" fill="outline" autocapitalize="off" required/>
    </template>
    <button v-if="!reports.find(r => r.key === active)?.users || canReadUsers" class="button primary full" :disabled="busy">{{ busy ? 'Generando…' : 'Generar reporte' }}</button>
  </form>
</section>

<p v-if="error" class="error" role="alert">{{ error }}</p>

<!-- Reporte 1: estudiante -->
<template v-if="active === 'estudiante' && rEstudiante">
  <section class="stats">
    <article class="panel"><small>Calificaciones encontradas</small><strong>{{ rEstudiante.rows.length }}</strong></article>
    <article class="panel"><small>Promedio simple</small><strong>{{ formatNota(rEstudiante.promedio) }}</strong></article>
    <article class="panel"><small>Asignaturas</small><strong>{{ rEstudiante.definitivas.length }}</strong></article>
  </section>
  <section v-if="rEstudiante.definitivas.length" class="panel table-wrap">
    <h2>Definitiva por asignatura</h2>
    <table><thead><tr><th>Asignatura</th><th>Periodo</th><th>% evaluado</th><th>Definitiva</th><th>Estado</th></tr></thead>
    <tbody><tr v-for="d in rEstudiante.definitivas" :key="d.asignatura + d.periodo"><td>{{ d.asignatura }}</td><td>{{ d.periodo }}</td><td>{{ formatPorcentaje(d.porcentajeEvaluado) }}</td><td><strong>{{ d.definitiva.toFixed(2) }}</strong></td><td><span class="badge" :class="d.estado === 'APROBADA' ? 'active' : d.estado === 'REPROBADA' ? 'blocked' : 'pending'">{{ d.estado }}</span></td></tr></tbody></table>
  </section>
  <section class="panel table-wrap">
    <h2>Detalle</h2>
    <p v-if="!rEstudiante.rows.length" class="empty">No hay calificaciones con esos parámetros.</p>
    <table v-else><thead><tr><th>Fecha</th><th>Estudiante</th><th>Asignatura</th><th>Actividad</th><th>%</th><th>Nota</th></tr></thead>
    <tbody><tr v-for="c in rEstudiante.rows" :key="c.id"><td>{{ c.fecha }}</td><td>{{ c.estudiante }}</td><td>{{ c.asignatura }}</td><td>{{ c.actividadEvaluada }}</td><td>{{ formatPorcentaje(c.porcentaje) }}</td><td :class="c.nota >= NOTA_APROBATORIA ? 'ok-text' : 'low-text'">{{ formatNota(c.nota) }}</td></tr></tbody></table>
  </section>
</template>

<!-- Reporte 2: asignatura -->
<template v-if="active === 'asignatura' && rAsignatura">
  <section class="stats">
    <article class="panel"><small>Calificaciones</small><strong>{{ rAsignatura.rows.length }}</strong></article>
    <article class="panel"><small>Promedio</small><strong>{{ formatNota(rAsignatura.promedio) }}</strong></article>
    <article class="panel"><small>Más alta · Más baja</small><strong>{{ formatNota(rAsignatura.notaMasAlta) }} · {{ formatNota(rAsignatura.notaMasBaja) }}</strong></article>
    <article class="panel"><small>Aprobados · Reprobados</small><strong>{{ rAsignatura.aprobados }} · {{ rAsignatura.reprobados }}</strong></article>
  </section>
  <section class="panel table-wrap">
    <h2>Detalle</h2>
    <p v-if="!rAsignatura.rows.length" class="empty">No hay calificaciones con esos parámetros.</p>
    <table v-else><thead><tr><th>Fecha</th><th>Estudiante</th><th>Docente</th><th>Periodo</th><th>Actividad</th><th>%</th><th>Nota</th></tr></thead>
    <tbody><tr v-for="c in rAsignatura.rows" :key="c.id"><td>{{ c.fecha }}</td><td>{{ c.estudiante }}</td><td>{{ c.docente }}</td><td>{{ c.periodo }}</td><td>{{ c.actividadEvaluada }}</td><td>{{ formatPorcentaje(c.porcentaje) }}</td><td :class="c.nota >= NOTA_APROBATORIA ? 'ok-text' : 'low-text'">{{ formatNota(c.nota) }}</td></tr></tbody></table>
  </section>
</template>

<!-- Reportes 3 y 4: usuarios -->
<template v-if="canReadUsers && usersResult">
  <section class="stats">
    <article class="panel"><small>Usuarios encontrados</small><strong>{{ usersResult.total }}</strong></article>
    <article class="panel"><small>Por rol</small><p class="mini-list"><span v-for="(n, k) in usersResult.byRole" :key="k">{{ roleLabel[k] }}: <b>{{ n }}</b></span><span v-if="!usersResult.total">—</span></p></article>
    <article class="panel"><small>Por estado</small><p class="mini-list"><span v-for="(n, k) in usersResult.byStatus" :key="k">{{ statusLabel[k] }}: <b>{{ n }}</b></span><span v-if="!usersResult.total">—</span></p></article>
  </section>
  <section class="panel table-wrap">
    <h2>Detalle</h2>
    <p v-if="!usersResult.rows.length" class="empty">No hay usuarios con esos parámetros.</p>
    <table v-else><thead><tr><th>Usuario</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th></tr></thead>
    <tbody><tr v-for="u in usersResult.rows" :key="u.id"><td>{{ u.username || '—' }}</td><td>{{ u.name }}</td><td class="break">{{ u.email }}</td><td>{{ roleLabel[u.role] }}</td><td><span class="badge" :class="u.status.toLowerCase()">{{ statusLabel[u.status] }}</span></td></tr></tbody></table>
  </section>
</template>
</main></IonContent></IonPage></template>
