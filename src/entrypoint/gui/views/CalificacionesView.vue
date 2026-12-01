<script setup lang="ts">
import { ref, computed } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonRefresher, IonRefresherContent, IonAlert, onIonViewWillEnter } from '@ionic/vue';
import { useCalificaciones, errorMessage, formatNota, formatPorcentaje } from '../context';
import { NOTA_APROBATORIA } from '../../../domain/constants/calificacion';
import type { CalificacionResponse } from '../../../application/dto/responses/calificacion-responses';
const notas = useCalificaciones();
const rows = ref<CalificacionResponse[]>([]); const search = ref(''); const busy = ref(false); const deleting = ref(false);
const error = ref(''); const success = ref(''); const selected = ref<CalificacionResponse | null>(null);
const normalize = (v: string) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const filtered = computed(() => {
  const s = normalize(search.value.trim());
  return s ? rows.value.filter(c => normalize(`${c.estudiante} ${c.docente} ${c.asignatura} ${c.periodo} ${c.actividadEvaluada} ${c.carrera}`).includes(s)) : rows.value;
});
async function load(event?: CustomEvent) {
  error.value = ''; busy.value = true;
  try { rows.value = await notas.listCalificaciones(); } catch (e) { rows.value = []; error.value = errorMessage(e); }
  finally { busy.value = false; await event?.detail.complete(); }
}
onIonViewWillEnter(() => { selected.value = null; success.value = ''; void load(); });
async function remove() {
  if (!selected.value || deleting.value) return;
  deleting.value = true; error.value = '';
  try { await notas.deleteCalificacion({ id: selected.value.id }); success.value = 'Calificación eliminada correctamente.'; selected.value = null; await load(); }
  catch (e) { error.value = errorMessage(e); } finally { deleting.value = false; selected.value = null; }
}
const deleteButtons = [{ text: 'Cancelar', role: 'cancel' }, { text: 'Eliminar', role: 'destructive', handler: () => { void remove(); } }];
</script>
<template><IonPage><IonHeader><IonToolbar><IonTitle>Calificaciones</IonTitle></IonToolbar></IonHeader>
<IonContent><IonRefresher slot="fixed" @ionRefresh="load"><IonRefresherContent pulling-text="Desliza para actualizar" refreshing-text="Actualizando…"/></IonRefresher>
<main class="page-content">
<div class="heading-row"><div><p class="eyebrow">TABLA CALIFICACIONES</p><h1>Notas registradas.</h1></div><RouterLink to="/calificaciones/crear" class="button primary">Nueva calificación</RouterLink></div>
<section class="panel filters">
  <IonSearchbar v-model="search" aria-label="Buscar calificaciones" placeholder="Estudiante, docente, asignatura o periodo" :debounce="0"/>
  <button class="button secondary" :disabled="busy" @click="load()">Actualizar</button>
</section>
<p v-if="error" class="error" role="alert">{{ error }}<button class="button secondary" @click="load()">Reintentar</button></p>
<p v-if="success" class="success" role="status">{{ success }}</p>
<p v-if="busy" class="empty" role="status">Cargando calificaciones…</p>
<section v-else-if="!filtered.length" class="panel empty"><h2>{{ error ? 'No se pudieron cargar las calificaciones' : 'No hay calificaciones para mostrar' }}</h2><p>{{ search ? 'Prueba con otra búsqueda.' : 'Registra la primera calificación.' }}</p></section>
<template v-else>
  <p class="muted">{{ filtered.length }} calificaciones</p>
  <div class="user-grid">
    <article v-for="c in filtered" :key="c.id" class="panel user-card">
      <div class="grade-heading">
        <div><h2>{{ c.estudiante }}</h2><p class="muted">{{ c.asignatura }} · {{ c.actividadEvaluada }}</p></div>
        <span class="grade" :class="c.nota >= NOTA_APROBATORIA ? 'ok' : 'low'" :aria-label="`Nota ${formatNota(c.nota)}`">{{ formatNota(c.nota) }}</span>
      </div>
      <dl class="details">
        <div><dt>Fecha</dt><dd>{{ c.fecha }}</dd></div>
        <div><dt>Periodo</dt><dd>{{ c.periodo }}</dd></div>
        <div><dt>Porcentaje</dt><dd>{{ formatPorcentaje(c.porcentaje) }}</dd></div>
        <div><dt>Docente</dt><dd>{{ c.docente }}</dd></div>
        <div><dt>Carrera</dt><dd>{{ c.carrera }}</dd></div>
        <div><dt>Universidad</dt><dd>{{ c.universidad }}</dd></div>
      </dl>
      <div class="card-actions">
        <RouterLink :to="`/calificaciones/${c.id}/editar`" class="button secondary" :aria-label="`Editar calificación de ${c.estudiante}`">Editar</RouterLink>
        <button class="button danger-outline" :disabled="deleting" :aria-label="`Eliminar calificación de ${c.estudiante}`" @click="selected = c">Eliminar</button>
      </div>
    </article>
  </div>
</template>
<IonAlert :is-open="!!selected" :header="'¿Eliminar esta calificación?'" :message="`${selected?.estudiante} · ${selected?.asignatura} · ${selected?.actividadEvaluada}. Esta acción no se puede deshacer.`" :buttons="deleteButtons" @didDismiss="selected = null"/>
</main></IonContent></IonPage></template>
