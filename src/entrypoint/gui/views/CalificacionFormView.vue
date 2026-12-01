<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonInput, onIonViewWillEnter, onIonViewWillLeave } from '@ionic/vue';
import { useCalificaciones, errorMessage, today } from '../context';
const notas = useCalificaciones(); const route = useRoute(); const router = useRouter();
const editing = computed(() => typeof route.params.id === 'string');
const empty = () => ({ fecha: today(), estudiante: '', docente: '', asignatura: '', carrera: '', universidad: '', periodo: '', actividadEvaluada: '', porcentaje: '' as string | number, nota: '' as string | number });
const form = reactive(empty());
const busy = ref(false); const loading = ref(false); const loaded = ref(false); const error = ref(''); const success = ref(false);
let revision = 0;
async function enter() {
  const current = ++revision;
  Object.assign(form, empty()); error.value = ''; success.value = false; loaded.value = !editing.value; loading.value = editing.value;
  if (!editing.value) return;
  try {
    const c = await notas.getCalificacion({ id: Number(route.params.id) });
    if (current !== revision) return;
    Object.assign(form, { ...c }); loaded.value = true;
  } catch (e) { if (current === revision) error.value = errorMessage(e); }
  finally { if (current === revision) loading.value = false; }
}
onIonViewWillEnter(enter);
onIonViewWillLeave(() => { revision++; });
async function submit() {
  if (!loaded.value || busy.value) return;
  busy.value = true; error.value = '';
  try {
    if (form.porcentaje === '' || form.nota === '') throw new Error('Ingresa el porcentaje y la nota.');
    await notas.saveCalificacion({ ...form, id: editing.value ? Number(route.params.id) : null, porcentaje: Number(form.porcentaje), nota: Number(form.nota) });
    success.value = true;
  } catch (e) { error.value = errorMessage(e); } finally { busy.value = false; }
}
function another() { void enter(); }
const fields = [
  { key: 'estudiante', label: 'Estudiante', autocomplete: 'off', max: 150 },
  { key: 'docente', label: 'Docente', autocomplete: 'off', max: 150 },
  { key: 'asignatura', label: 'Asignatura', autocomplete: 'off', max: 150 },
  { key: 'carrera', label: 'Carrera', autocomplete: 'off', max: 150 },
  { key: 'universidad', label: 'Universidad', autocomplete: 'organization', max: 150 },
  { key: 'periodo', label: 'Periodo (ej. 2026-2)', autocomplete: 'off', max: 20 },
  { key: 'actividadEvaluada', label: 'Actividad evaluada (ej. Parcial 1)', autocomplete: 'off', max: 150 },
] as const;
</script>
<template><IonPage><IonHeader><IonToolbar><IonButtons slot="start"><IonBackButton default-href="/calificaciones" text="Volver"/></IonButtons><IonTitle>{{ editing ? 'Editar calificación' : 'Nueva calificación' }}</IonTitle></IonToolbar></IonHeader>
<IonContent><main class="page-content form-content">
<p class="eyebrow">TABLA CALIFICACIONES</p><h1>{{ editing ? `Calificación #${route.params.id}` : 'Registrar una nota.' }}</h1>
<section v-if="success" class="panel success" role="status">
  <h2>{{ editing ? 'Calificación actualizada' : 'Calificación registrada' }}</h2>
  <p>Los datos se guardaron en la base de datos.</p>
  <div class="card-actions"><button class="button primary" @click="router.push('/calificaciones')">Ver calificaciones</button><button v-if="!editing" class="button secondary" @click="another">Registrar otra</button></div>
</section>
<section v-else class="panel">
  <p v-if="error" class="error" role="alert">{{ error }}<button v-if="!loaded" class="button secondary" @click="enter">Reintentar</button></p>
  <p v-if="loading" class="empty" role="status">Cargando calificación…</p>
  <form v-else @submit.prevent="submit">
    <fieldset :disabled="busy || !loaded">
      <IonInput v-model="form.fecha" label="Fecha" label-placement="stacked" fill="outline" type="date" :disabled="busy || !loaded" required/>
      <IonInput v-for="f in fields" :key="f.key" v-model="form[f.key]" :label="f.label" label-placement="stacked" fill="outline" :autocomplete="f.autocomplete" autocapitalize="words" enterkeyhint="next" :maxlength="f.max" :disabled="busy || !loaded" required/>
      <div class="two-cols">
        <IonInput v-model="form.porcentaje" label="Porcentaje (0-100)" label-placement="stacked" fill="outline" type="number" inputmode="decimal" :min="0" :max="100" step="0.01" :disabled="busy || !loaded" required/>
        <IonInput v-model="form.nota" label="Nota (0.0-5.0)" label-placement="stacked" fill="outline" type="number" inputmode="decimal" :min="0" :max="5" step="0.01" :disabled="busy || !loaded" required/>
      </div>
      <button class="button primary full" :disabled="busy || !loaded">{{ busy ? 'Guardando…' : editing ? 'Guardar cambios' : 'Registrar calificación' }}</button>
    </fieldset>
    <RouterLink to="/calificaciones" class="button secondary full">Cancelar</RouterLink>
  </form>
</section>
</main></IonContent></IonPage></template>
