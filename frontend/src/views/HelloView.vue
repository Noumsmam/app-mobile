<template>
  <ion-page>
    <ion-content class="ion-padding">
      <main class="hello-page">
        <ion-card class="hello-card">
          <ion-card-content>
            <p class="eyebrow">FLASH · API CI4</p>
            <h1>Réponse du serveur</h1>

            <ion-spinner v-if="loading" name="crescent" aria-label="Chargement" />
            <template v-else-if="error">
              <p class="error-message">{{ error }}</p>
              <ion-button @click="chargerMessage">Réessayer</ion-button>
            </template>
            <template v-else>
              <p class="api-message">{{ user?.username }}</p>
              <p class="api-status">Statut : {{ status }}</p>
            </template>
          </ion-card-content>
        </ion-card>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonPage,
  IonSpinner,
} from '@ionic/vue';
import { getHello } from '@/services/api';
import type { User } from '../types/flash';
import { useUser } from '../composables/useUser';

const message = ref('');
const status = ref('');
const loading = ref(true);
const error = ref('');

const { user } = useUser();

async function chargerMessage(): Promise<void> {
  loading.value = true;
  error.value = '';

  try {
    const data = await getHello();
    message.value = data.message;
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : "Impossible de joindre l'API.";
  } finally {
    loading.value = false;
  }
}

onMounted(chargerMessage);
</script>

<style scoped>
.hello-page {
  align-items: center;
  display: flex;
  justify-content: center;
  min-height: 100%;
}

.hello-card {
  margin: 0;
  max-width: 32rem;
  text-align: center;
  width: 100%;
}

.eyebrow {
  color: var(--ion-color-primary);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

h1 {
  margin: 0.75rem 0 1.5rem;
}

.api-message {
  font-size: clamp(1.75rem, 8vw, 3rem);
  font-weight: 700;
  margin: 1.5rem 0;
}

.api-status {
  color: var(--ion-color-medium);
}

.error-message {
  color: var(--ion-color-danger);
}
</style>
