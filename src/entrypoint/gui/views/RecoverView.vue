<script setup lang="ts">
import { ref } from 'vue';
import { IonPage, IonContent, IonInput, onIonViewWillEnter } from '@ionic/vue';
import { KeyRound } from 'lucide-vue-next';
import { useApplication, errorMessage } from '../context';
const app = useApplication();
const email = ref(''); const busy = ref(false); const error = ref(''); const message = ref('');
onIonViewWillEnter(() => { error.value = ''; message.value = ''; });
async function submit() {
  if (busy.value) return;
  busy.value = true; error.value = ''; message.value = '';
  try { message.value = await app.recoverPassword({ email: email.value }); }
  catch (e) { error.value = errorMessage(e); } finally { busy.value = false; }
}
</script>
<template><IonPage><IonContent class="auth-content">
  <main class="auth-card">
    <div class="brand"><KeyRound :size="32"/> recuperar<span>.</span></div>
    <p class="eyebrow">RECORDATORIO DE CLAVE</p><h1>¿Olvidaste tu contraseña?</h1>
    <p class="muted">Escribe el correo de tu cuenta. Te enviaremos una contraseña temporal para que puedas entrar y cambiarla.</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <section v-if="message" class="success" role="status">
      <p><strong>Solicitud enviada.</strong> {{ message }}</p>
      <p>Revisa también la carpeta de spam.</p>
    </section>
    <form @submit.prevent="submit">
      <IonInput v-model="email" label="Correo electrónico" label-placement="stacked" fill="outline" type="email" inputmode="email" autocomplete="email" autocapitalize="off" :spellcheck="false" enterkeyhint="send" required />
      <button class="button primary full" :disabled="busy">{{ busy ? 'Enviando…' : 'Enviar contraseña temporal' }}</button>
    </form>
    <RouterLink to="/login" class="text-link">Volver al inicio de sesión</RouterLink>
  </main>
</IonContent></IonPage></template>
