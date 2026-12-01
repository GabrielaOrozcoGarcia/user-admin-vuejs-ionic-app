<script setup lang="ts">
import { ref, computed } from 'vue';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, onIonViewWillEnter } from '@ionic/vue';
import { useApplication, useCalificaciones, errorMessage, roleLabel, formatNota } from '../context';
import type { ResumenCalificaciones } from '../../../application/dto/responses/calificacion-responses';
const app = useApplication(); const notas = useCalificaciones();
const resumen = ref<ResumenCalificaciones | null>(null); const error = ref(''); const busy = ref(false);
const session = computed(() => app.currentSession());
async function load() {
  error.value = ''; busy.value = true;
  try { resumen.value = await notas.resumen(); } catch (e) { resumen.value = null; error.value = errorMessage(e); } finally { busy.value = false; }
}
onIonViewWillEnter(load);
const value = (n: number | undefined) => (busy.value ? '…' : n ?? '—');
</script>
<template><IonPage><IonHeader><IonToolbar><IonTitle>Calificaciones</IonTitle></IonToolbar></IonHeader><IonContent>
<main class="page-content">
  <p class="eyebrow">PANEL ACADÉMICO</p><h1>Bienvenido a tu panel.</h1><p class="muted">Registra, consulta y analiza las notas de tus estudiantes.</p>
  <section class="welcome"><span class="pill">EJERCICIO 22</span><h2>Cada nota cuenta.</h2><p>Lleva el control de actividades, porcentajes y definitivas por asignatura y periodo.</p><RouterLink to="/calificaciones/crear" class="button mint">Registrar calificación</RouterLink></section>
  <p v-if="busy" class="notice" role="status">Cargando el resumen… si el servidor estaba dormido puede tardar cerca de un minuto.</p>
  <div v-if="error" class="error" role="alert">{{ error }}<button class="button secondary" @click="load">Reintentar</button></div>
  <section class="stats">
    <article class="panel"><small>Calificaciones registradas</small><strong>{{ value(resumen?.total) }}</strong></article>
    <article class="panel"><small>Promedio general</small><strong>{{ busy ? '…' : formatNota(resumen?.promedio) }}</strong></article>
    <article class="panel"><small>Notas aprobatorias (≥ 3.0)</small><strong>{{ value(resumen?.aprobadas) }}</strong></article>
    <article class="panel"><small>Estudiantes · Asignaturas</small><strong>{{ busy ? '…' : resumen ? `${resumen.estudiantes} · ${resumen.asignaturas}` : '—' }}</strong></article>
    <article class="panel"><small>Tu rol</small><strong>{{ roleLabel[session?.role || ''] }}</strong></article>
  </section>
  <h2>¿Qué quieres hacer hoy?</h2>
  <div class="quick-links">
    <RouterLink to="/calificaciones" class="panel action"><strong>Ver calificaciones</strong><span>Consulta, edita o elimina notas →</span></RouterLink>
    <RouterLink to="/reportes" class="panel action"><strong>Reportes</strong><span>Por estudiante, asignatura y usuarios →</span></RouterLink>
    <RouterLink to="/usuarios" class="panel action"><strong>Usuarios</strong><span>Cuentas, roles y estados →</span></RouterLink>
  </div>
</main></IonContent></IonPage></template>
