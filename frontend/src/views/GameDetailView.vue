<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="game-detail-page">
        <AppTopbar />

        <main class="game-detail-content">
          <router-link class="back-link" :to="{ name: 'home' }">← Retour aux jeux</router-link>

          <p v-if="loading" class="status-message" role="status">Chargement du jeu…</p>
          <p v-else-if="errorMessage" class="status-message is-error" role="alert">
            {{ errorMessage }}
          </p>

          <section v-else-if="jeu" class="game-detail-card" aria-labelledby="game-title">
            <div class="detail-cover cover-blue">
              <span class="detail-cover-title">{{ jeu.coverTitle }}</span>
              <span class="detail-cover-orb" aria-hidden="true"></span>
            </div>

            <div class="game-detail-info">
              <p class="eyebrow">{{ jeu.categorie.nom }}</p>
              <h1 id="game-title">{{ jeu.libelle }}</h1>
              <dl class="game-facts">
                <div>
                  <dt>Catégorie</dt>
                  <dd>{{ jeu.categorie.nom }}</dd>
                </div>
                <div>
                  <dt>Prix</dt>
                  <dd class="game-detail-price">{{ formatAriary(Number(jeu.prix)) }}</dd>
                </div>
              </dl>

              <ion-button
                class="add-to-cart-button"
                expand="block"
                type="button"
                @click="ajouterAuPanier"
              >
                <ion-icon slot="start" :icon="cartOutline" aria-hidden="true" />
                Ajouter au panier
              </ion-button>
            </div>
          </section>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButton, IonContent, IonIcon, IonPage, toastController } from '@ionic/vue';
import { cartOutline } from 'ionicons/icons';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppTopbar from '../components/AppTopbar.vue';
import { usePanier } from '../composables/usePanier';
import { getJeuById } from '../services/firestore';
import type { Jeu, PanierLigne } from '../types/flash';
import { formatAriary } from '../utils/format';
import { useRoute } from 'vue-router';

const router = useRouter();
const { ajouterAuPanier: ajouterLigne, panier } = usePanier();
const jeu = ref<Jeu | null>(null);
const loading = ref(true);
const errorMessage = ref('');

const props = defineProps<{
  id: string;
}>();

async function chargerJeu() {
  try {
    const jeux = await getJeuById(props.id);
    jeu.value = jeux;
    if (!jeu.value) {
      errorMessage.value = 'Ce jeu est introuvable.';
    }
  } catch (error) {
    console.error('Erreur lors de la récupération du jeu :', error);
    errorMessage.value =
      error instanceof Error ? error.message : 'Impossible de charger les informations du jeu.';
  } finally {
    loading.value = false;
  }
}

async function ajouterAuPanier() {
  if (!jeu.value || !panier.value) {
    errorMessage.value = 'Le jeu ne peut pas être ajouté au panier pour le moment.';
    return;
  }

  const ligne: PanierLigne = {
    id: Date.now(),
    panier: panier.value,
    jeu: jeu.value,
    quantite: 1,
    prixTotal: String(Number(jeu.value.prix)),
  };
  ajouterLigne(ligne);

  const toast = await toastController.create({
    message: `${jeu.value.libelle} a été ajouté au panier.`,
    duration: 1500,
    position: 'top',
    color: 'success',
  });
  await toast.present();
  router.push({ name: 'home' });
}

onMounted(chargerJeu);
</script>

<style scoped>
.game-detail-page {
  background: #f7f8fc;
  color: #141a2b;
  font-family: Inter, "Segoe UI", sans-serif;
  min-height: 100%;
}

.game-detail-content {
  margin: 0 auto;
  max-width: 72rem;
  padding: clamp(2rem, 5vw, 4rem) clamp(1.25rem, 5vw, 3rem);
}

.back-link {
  color: #5263b8;
  display: inline-block;
  font-size: 0.82rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  text-decoration: none;
}

.back-link:hover {
  color: #263d9e;
}

.status-message {
  background: #fff;
  border: 1px solid #e9ebf2;
  border-radius: 0.8rem;
  color: #5263b8;
  padding: 1.2rem;
}

.status-message.is-error {
  color: #b42318;
}

.game-detail-card {
  background: #fff;
  border: 1px solid #e9ebf2;
  border-radius: 1.2rem;
  box-shadow: 0 0.7rem 2rem rgb(23 35 79 / 7%);
  display: grid;
  gap: clamp(1.5rem, 4vw, 3.5rem);
  grid-template-columns: minmax(0, 1.1fr) minmax(16rem, 0.9fr);
  overflow: hidden;
  padding: clamp(1.25rem, 4vw, 2.5rem);
}

.detail-cover {
  align-items: flex-end;
  aspect-ratio: 1.15;
  border-radius: 0.9rem;
  color: #fff;
  display: flex;
  overflow: hidden;
  padding: clamp(1.5rem, 4vw, 3rem);
  position: relative;
}

.cover-blue {
  background: linear-gradient(145deg, #6fc9e6, #263d9e 68%, #111a3d);
}

.detail-cover-title {
  font-size: clamp(2rem, 6vw, 4rem);
  font-weight: 800;
  letter-spacing: 0.035em;
  line-height: 0.95;
  position: relative;
  white-space: pre-line;
  z-index: 1;
}

.detail-cover-orb {
  background: rgb(255 235 198 / 75%);
  border-radius: 50%;
  box-shadow: 0 0 4rem rgb(255 231 188 / 55%);
  height: 35%;
  position: absolute;
  right: 12%;
  top: 15%;
  width: 35%;
}

.game-detail-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.eyebrow {
  color: #7185f0;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  margin: 0 0 0.7rem;
  text-transform: uppercase;
}

.game-detail-info h1 {
  color: #151a2b;
  font-size: clamp(1.8rem, 4vw, 2.8rem);
  letter-spacing: -0.055em;
  line-height: 1.1;
  margin: 0;
}

.game-facts {
  border-bottom: 1px solid #edf0f5;
  border-top: 1px solid #edf0f5;
  display: grid;
  gap: 1rem;
  margin: 2rem 0 0;
  padding: 1.2rem 0;
}

.game-facts dt {
  color: #777e90;
  font-size: 0.72rem;
}

.game-facts dd {
  color: #1d2336;
  font-size: 0.9rem;
  font-weight: 700;
  margin: 0.3rem 0 0;
}

.game-facts .game-detail-price {
  color: #354da9;
  font-size: 1.15rem;
}

.add-to-cart-button {
  --background: #263d9e;
  --background-activated: #1d307e;
  --border-radius: 0.7rem;
  --box-shadow: 0 0.6rem 1.4rem rgb(38 61 158 / 20%);
  --color: #fff;
  font-size: 0.85rem;
  font-weight: 700;
  height: 3.2rem;
  margin: auto 0 0;
  text-transform: none;
}

@media (max-width: 680px) {
  .game-detail-card {
    grid-template-columns: 1fr;
  }

  .detail-cover {
    aspect-ratio: 1.4;
  }
}
</style>
