<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="home-page">
        <header class="topbar">
          <router-link class="brand" to="/home" aria-label="Flash Store, accueil">
            <span class="brand-mark" aria-hidden="true">F</span>
            <span>FLASH<span class="brand-light">STORE</span></span>
          </router-link>

          <div class="topbar-actions">
            <div class="profile-wrapper">
              <ion-button
                class="profile-button"
                fill="clear"
                :aria-expanded="profileOpen"
                aria-controls="profile-menu"
                @click="profileOpen = !profileOpen"
              >
                <ion-icon :icon="personCircleOutline" aria-hidden="true" />
                <span>Profil</span>
              </ion-button>
              <div v-if="profileOpen" id="profile-menu" class="profile-menu">
                <strong>{{ user?.username }}</strong>
                <span>{{ user?.email }}</span>
              </div>
            </div>
            <ion-button
              class="logout-button"
              fill="clear"
              aria-label="Se déconnecter"
              @click="deconnecter"
            >
              <ion-icon :icon="logOutOutline" aria-hidden="true" />
            </ion-button>
          </div>
        </header>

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
              </article>
            </div>
          </section>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButton, IonContent, IonIcon, IonPage } from '@ionic/vue';
import { logOutOutline, personCircleOutline } from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUser } from '../composables/useUser';
import type { User, Jeu } from '../types/flash';
import { getJeux } from '../services/firestore';
import { formatAriary } from '../utils/format';

const router = useRouter();
const { user, setUser } = useUser();
const profileOpen = ref(false);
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

function deconnecter() {
  setUser(null);
  router.replace({ name: 'login' });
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

.topbar {
  align-items: center;
  background: linear-gradient(110deg, #0d1532, #172d70);
  box-shadow: 0 0.6rem 2rem rgb(18 31 76 / 14%);
  display: flex;
  justify-content: space-between;
  min-height: 5rem;
  padding: 0 clamp(1.25rem, 6vw, 6rem);
}

.brand {
  align-items: center;
  color: #fff;
  display: inline-flex;
  font-size: 1rem;
  font-weight: 800;
  gap: 0.65rem;
  letter-spacing: 0.09em;
  text-decoration: none;
}

.brand-mark {
  align-items: center;
  background: #fff;
  border-radius: 0.75rem;
  color: #17285f;
  display: inline-flex;
  font-size: 1.2rem;
  height: 2.2rem;
  justify-content: center;
  letter-spacing: -0.08em;
  width: 2.2rem;
}

.brand-light {
  font-weight: 400;
  opacity: 0.74;
}

.topbar-actions {
  align-items: center;
  display: flex;
  gap: 0.5rem;
}

.profile-wrapper {
  position: relative;
}

.profile-button,
.logout-button {
  --color: #fff;
  --color-activated: #cbd4ff;
  margin: 0;
}

.profile-button {
  font-size: 0.82rem;
  font-weight: 600;
  text-transform: none;
}

.profile-button ion-icon {
  font-size: 1.35rem;
  margin-right: 0.35rem;
}

.logout-button ion-icon {
  font-size: 1.3rem;
}

.profile-menu {
  background: #fff;
  border: 1px solid #e6e9f1;
  border-radius: 0.8rem;
  box-shadow: 0 1rem 2.5rem rgb(20 26 43 / 16%);
  display: grid;
  gap: 0.35rem;
  min-width: 13rem;
  padding: 1rem;
  position: absolute;
  right: 0;
  top: calc(100% + 0.6rem);
  z-index: 3;
}

.profile-menu strong {
  color: #151a2b;
  font-size: 0.85rem;
}

.profile-menu span {
  color: #777e90;
  font-size: 0.72rem;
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
  transition: box-shadow 180ms ease, transform 180ms ease;
}

.game-card:hover {
  box-shadow: 0 1rem 2.5rem rgb(23 35 79 / 12%);
  transform: translateY(-3px);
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
  .topbar {
    min-height: 4.5rem;
    padding: 0 1rem;
  }

  .brand {
    font-size: 0.85rem;
    gap: 0.5rem;
  }

  .brand-mark {
    border-radius: 0.6rem;
    height: 1.9rem;
    width: 1.9rem;
  }

  .profile-button {
    font-size: 0.72rem;
  }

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
