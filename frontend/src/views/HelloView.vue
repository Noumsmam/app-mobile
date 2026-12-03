<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="home-page">
        <AppTopbar />

        <main class="home-content">
          <section class="welcome-section">
            <p class="eyebrow">VOTRE UNIVERS DE JEU</p>
            <h1>Prêt pour la prochaine aventure<span>.</span></h1>
            <p>Bonjour {{ user?.username }}, découvrez notre sélection du moment.</p>
          </section>

          <section class="games-section" aria-labelledby="games-title">
            <div class="section-heading">
              <div>
                <p class="eyebrow">LA SÉLECTION FLASH</p>
                <h2 id="games-title">Jeux à découvrir</h2>
              </div>
              <span class="games-count">{{ games.length }} jeux</span>
            </div>

            <div class="games-grid">
              <article v-for="(game, index) in games" :key="game.id" class="game-card">
                <router-link
                  class="game-card-link"
                  :to="{ name: 'game-detail', params: { id: game.id } }"
                >
                  <div class="game-cover" :class="coverColors[index % coverColors.length]">
                    <span class="game-cover-title">{{ game.coverTitle }}</span>
                    <span class="cover-orb" aria-hidden="true"></span>
                  </div>
                  <div class="game-info">
                    <div>
                      <p class="game-genre">{{ game.categorie.nom }}</p>
                      <h3>{{ game.libelle }}</h3>
                    </div>
                    <span class="game-price">{{formatAriary(Number(game.prix))}}</span>
                  </div>
                </router-link>
                <ion-button
                  class="add-game-icon"
                  fill="clear"
                  :aria-label="`Ajouter ${game.libelle} au panier`"
                  @click.stop="ajouter(game, 1)"
                >
                  <ion-icon :icon="addOutline" aria-hidden="true" />
                </ion-button>
              </article>
            </div>
          </section>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButton, IonContent, IonIcon, IonPage, toastController } from '@ionic/vue';
import { addOutline } from 'ionicons/icons';
import { onMounted, ref } from 'vue';
import AppTopbar from '../components/AppTopbar.vue';
import { useUser } from '../composables/useUser';
import type { Jeu, PanierLigne } from '../types/flash';
import { getJeux } from '../services/firestore';
import { formatAriary } from '../utils/format';
import { usePanier } from '../composables/usePanier';

const { user } = useUser();
const { ajouterAuPanier, panier, panierLignes } = usePanier();
const games = ref<Jeu[]>([]);
const coverColors = ['cover-blue', 'cover-pink', 'cover-gold', 'cover-green', 'cover-violet', 'cover-orange'] as const;

async function toutGames() {
  try {
    const jeux: Jeu[] = await getJeux();
    games.value = jeux;
  } catch (error) {
    console.error('Erreur lors de la récupération des jeux :', error);
  }
}

async function ajouter(jeu: Jeu, quantite: number) {
  if (jeu) {
    const prixTotal = Number(jeu.prix) * Number(quantite);
    const panierLigne: PanierLigne = {
      id: Number(jeu.id),
      panier: panier.value!,
      jeu: jeu,
      quantite: quantite,
      prixTotal: prixTotal.toString(),
    };
    await ajouterAuPanier(panierLigne);
    const toast = await toastController.create({
      message: `${jeu.libelle} a été ajouté au panier.`,
      duration: 1000,
      position: 'top',
      color: 'success',
    });
    await toast.present();
  } else {
    console.error('Aucun jeu disponible pour l\'ajout au panier.');
  }
}

onMounted(() => {
  toutGames();
});
</script>

<style scoped>
.home-page {
  background: #f7f8fc;
  color: #141a2b;
  font-family: Inter, "Segoe UI", sans-serif;
  min-height: 100%;
}

.home-content {
  margin: 0 auto;
  max-width: 78rem;
  padding: clamp(2.5rem, 6vw, 5rem) clamp(1.25rem, 5vw, 3rem);
}

.welcome-section {
  background:
    radial-gradient(ellipse at 86% 30%, rgb(101 127 255 / 27%), transparent 30%),
    linear-gradient(115deg, #121d48, #263d9e);
  border-radius: 1.35rem;
  color: #fff;
  overflow: hidden;
  padding: clamp(2rem, 5vw, 3.75rem);
  position: relative;
}

.welcome-section::after {
  border: 1px solid rgb(255 255 255 / 15%);
  border-radius: 50%;
  content: "";
  height: 23rem;
  position: absolute;
  right: -7rem;
  top: -12rem;
  width: 23rem;
}

.eyebrow {
  color: #7185f0;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.19em;
  margin: 0 0 0.75rem;
}

.welcome-section .eyebrow {
  color: #aab8ff;
}

.welcome-section h1 {
  font-size: clamp(1.8rem, 4vw, 3.2rem);
  letter-spacing: -0.06em;
  line-height: 1.08;
  margin: 0;
  max-width: 45rem;
  position: relative;
  z-index: 1;
}

.welcome-section h1 span {
  color: #93a6ff;
}

.welcome-section > p:last-child {
  color: rgb(255 255 255 / 72%);
  font-size: 0.9rem;
  margin: 1rem 0 0;
  position: relative;
  z-index: 1;
}

.games-section {
  margin-top: clamp(2.5rem, 5vw, 4rem);
}

.section-heading {
  align-items: end;
  display: flex;
  justify-content: space-between;
  margin-bottom: 1.4rem;
}

.section-heading h2 {
  color: #151a2b;
  font-size: clamp(1.5rem, 3vw, 2rem);
  letter-spacing: -0.05em;
  margin: 0;
}

.games-count {
  color: #777e90;
  font-size: 0.75rem;
  padding-bottom: 0.2rem;
}

.games-grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.game-card {
  background: #fff;
  border: 1px solid #e9ebf2;
  border-radius: 1rem;
  box-shadow: 0 0.7rem 2rem rgb(23 35 79 / 5%);
  min-width: 0;
  overflow: hidden;
  position: relative;
  transition: box-shadow 180ms ease, transform 180ms ease;
}

.game-card:hover {
  box-shadow: 0 1rem 2.5rem rgb(23 35 79 / 12%);
  transform: translateY(-3px);
}

.game-card-link {
  color: inherit;
  display: block;
  text-decoration: none;
}

.game-cover {
  align-items: flex-start;
  aspect-ratio: 1.65;
  background: linear-gradient(145deg, #8bd3e8, #1a2c72 75%);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  padding: 1rem;
  position: relative;
}

.game-cover::after {
  background: linear-gradient(110deg, transparent 20%, rgb(255 255 255 / 14%), transparent 70%);
  content: "";
  inset: 0;
  position: absolute;
}

.cover-blue {
  background: linear-gradient(145deg, #6fc9e6, #263d9e 68%, #111a3d);
}

.cover-pink {
  background: linear-gradient(145deg, #f8a7a5, #893d8e 55%, #271b54);
}

.cover-gold {
  background: linear-gradient(145deg, #f5c879, #b45b35 54%, #32203b);
}

.cover-green {
  background: linear-gradient(145deg, #b6d790, #3f806f 55%, #1c344b);
}

.cover-violet {
  background: linear-gradient(145deg, #b5a5fc, #5d50aa 54%, #202449);
}

.cover-orange {
  background: linear-gradient(145deg, #ffc879, #e46b4f 52%, #633465);
}

.game-platform,
.game-cover-title {
  position: relative;
  z-index: 1;
}

.game-platform {
  border: 1px solid rgb(255 255 255 / 55%);
  border-radius: 2rem;
  font-size: 0.48rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  padding: 0.35rem 0.55rem;
}

.game-cover-title {
  font-size: clamp(1.1rem, 2.5vw, 1.7rem);
  font-weight: 800;
  letter-spacing: 0.045em;
  line-height: 0.95;
  white-space: pre-line;
}

.add-game-icon {
  --background: #fff;
  --background-activated: #e8ebfa;
  --background-hover: #f2f4ff;
  --border-radius: 50%;
  --color: #263d9e;
  --padding-bottom: 0;
  --padding-end: 0;
  --padding-start: 0;
  --padding-top: 0;
  height: 2.2rem;
  margin: 0;
  position: absolute;
  right: 0.75rem;
  top: 0.75rem;
  width: 2.2rem;
  z-index: 2;
}

.add-game-icon ion-icon {
  font-size: 1.15rem;
}

.cover-orb {
  background: rgb(255 235 198 / 75%);
  border-radius: 50%;
  box-shadow: 0 0 3rem rgb(255 231 188 / 55%);
  height: 30%;
  position: absolute;
  right: 14%;
  top: 24%;
  width: 20%;
}

.game-info {
  align-items: center;
  display: flex;
  gap: 0.5rem;
  justify-content: space-between;
  padding: 1rem;
}

.game-genre {
  color: #858b9b;
  font-size: 0.63rem;
  margin: 0 0 0.35rem;
}

.game-info h3 {
  color: #1d2336;
  font-size: 0.9rem;
  letter-spacing: -0.02em;
  margin: 0;
}

.game-price {
  color: #354da9;
  font-size: 0.78rem;
  font-weight: 800;
  white-space: nowrap;
}

@media (max-width: 760px) {
  .games-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .home-content {
    padding: 2rem 1rem;
  }

  .welcome-section {
    border-radius: 1rem;
    padding: 1.7rem 1.35rem;
  }

  .games-grid {
    gap: 0.75rem;
  }

  .game-cover {
    aspect-ratio: 1.25;
    padding: 0.7rem;
  }

  .game-platform {
    font-size: 0.4rem;
    padding: 0.3rem 0.4rem;
  }

  .game-info {
    align-items: flex-start;
    flex-direction: column;
    padding: 0.75rem;
  }
}
</style>
