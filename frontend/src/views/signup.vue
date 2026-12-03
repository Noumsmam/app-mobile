<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <main class="signup-layout">
        <section class="showcase" aria-label="Flash Store">
          <a class="brand" href="/login" aria-label="Flash Store, accueil">
            <span class="brand-mark" aria-hidden="true">F</span>
            <span>FLASH<span class="brand-light">STORE</span></span>
          </a>

          <div class="showcase-copy">
            <p class="eyebrow">LE JEU, SANS LIMITES</p>
            <h1>Votre prochaine<br />aventure commence ici.</h1>
            <p class="showcase-description">
              Rejoignez Flash Store et retrouvez vos jeux, vos envies et votre communauté au même endroit.
            </p>
            <div class="game-art" aria-hidden="true">
              <div class="game-card game-card-back">
                <span>EXPLORE<br />THE UNKNOWN</span>
                <i class="art-orbit"></i>
              </div>
              <div class="game-card game-card-front">
                <span class="game-label">FLASH · ORIGINALS</span>
                <span class="game-title">BEYOND<br />THE BLUE</span>
                <span class="game-caption">UNE NOUVELLE ODYSSÉE VOUS ATTEND</span>
                <i class="art-sun"></i>
              </div>
            </div>
          </div>

          <div class="showcase-footer">
            <span>JEUX · CONTENU · COMMUNAUTÉ</span>
            <span>FAIT POUR JOUER <span class="footer-star">✳</span></span>
          </div>
        </section>

        <section class="signup-panel">
          <div class="mobile-brand">
            <span class="brand-mark" aria-hidden="true">F</span>
            <span>FLASH<span class="brand-light">STORE</span></span>
          </div>

          <div class="signup-content">
            <div class="signup-heading">
              <p class="eyebrow">BIENVENUE CHEZ FLASH STORE</p>
              <h2>Créer un compte</h2>
              <p>Inscrivez-vous pour rejoindre votre univers de jeu.</p>
            </div>

            <form class="signup-form" @submit.prevent="inscrire">
              <label class="field-label" for="username">Nom d’utilisateur</label>
              <ion-input
                id="username"
                v-model="username"
                class="signup-input"
                type="text"
                autocomplete="username"
                placeholder="Votre nom d’utilisateur"
                required
              />

              <label class="field-label email-label" for="email">Adresse e-mail</label>
              <ion-input
                id="email"
                v-model="email"
                class="signup-input"
                type="email"
                autocomplete="email"
                placeholder="nom@exemple.com"
                required
              />

              <label class="field-label email-label" for="password">Mot de passe</label>
              <ion-input
                id="password"
                v-model="password"
                class="signup-input"
                type="password"
                autocomplete="new-password"
                :minlength="6"
                placeholder="6 caractères minimum"
                required
              />

              <ion-button class="submit-button" type="submit" expand="block">
                Créer mon compte
                <span class="button-arrow" aria-hidden="true">→</span>
              </ion-button>
            </form>

            <div class="divider"><span>OU</span></div>

            <p class="signup-prompt">
              Vous avez déjà un compte ?
              <a href="/login">Se connecter</a>
            </p>
          </div>

          <footer class="panel-footer">
            <span>© 2025 FLASH STORE</span>
            <a href="#" @click.prevent>Aide &amp; assistance</a>
          </footer>
        </section>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButton, IonContent, IonInput, IonPage, toastController } from '@ionic/vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { createUtilisateur } from '../services/firestore';
import type { User } from '../types/flash';
import { useUser } from '../composables/useUser'

const router = useRouter();

const { setUser } = useUser();

const username = ref('');
const email = ref('');
const password = ref('');

async function inscrire() {
  if (!username.value.trim() || !email.value.trim() || !password.value) {
    const toast = await toastController.create({
        message: 'Veuillez remplir tous les champs.',
        duration: 1500, position: 'top', color: 'danger',
      });
    await toast.present();
    return;
  }

  try {
    const newUser: User = await createUtilisateur(username.value, email.value, password.value);
    if (newUser) {
      setUser(newUser);
      const toast = await toastController.create({
        message: 'Utilisateur créé avec succès !',
        duration: 1500, position: 'top', color: 'success',
      });
      await toast.present();
      router.push('/home');
    }
  } catch (error) {
    if (error instanceof Error) {
      const toast = await toastController.create({
        message: error.message,
        duration: 2000, position: 'top', color: 'danger',
      });
      await toast.present();
    } else {
      console.error('Erreur lors de la création de l’utilisateur :', error);
    }
  }
}
</script>

<style scoped>
.signup-layout {
  background: #f7f8fc;
  color: #141a2b;
  display: grid;
  font-family: Inter, "Segoe UI", sans-serif;
  grid-template-columns: minmax(0, 1.08fr) minmax(380px, 0.92fr);
  min-height: 100%;
}

.showcase {
  background:
    radial-gradient(ellipse at 68% 58%, rgb(79 111 255 / 28%), transparent 37%),
    linear-gradient(145deg, #0d1532 4%, #111e4b 52%, #152d73 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 100vh;
  overflow: hidden;
  padding: clamp(2rem, 5vw, 4.5rem);
  position: relative;
}

.showcase::after {
  border: 1px solid rgb(255 255 255 / 8%);
  border-radius: 50%;
  content: "";
  height: 42rem;
  position: absolute;
  right: -14rem;
  top: 20%;
  width: 42rem;
}

.brand,
.showcase-footer {
  align-items: center;
  display: flex;
  justify-content: space-between;
  position: relative;
  z-index: 1;
}

.brand {
  color: #fff;
  font-size: 1rem;
  font-weight: 800;
  gap: 0.65rem;
  justify-content: flex-start;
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

.showcase-copy {
  margin: 3rem 0 2rem;
  max-width: 39rem;
  position: relative;
  z-index: 1;
}

.eyebrow {
  color: #9bacff;
  font-size: 0.67rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  margin: 0 0 1rem;
}

.showcase h1 {
  font-size: clamp(3rem, 5.2vw, 5.3rem);
  letter-spacing: -0.075em;
  line-height: 0.98;
  margin: 0;
}

.showcase-description {
  color: rgb(255 255 255 / 70%);
  font-size: 0.95rem;
  line-height: 1.7;
  margin: 1.4rem 0 0;
  max-width: 25rem;
}

.game-art {
  height: clamp(12rem, 25vw, 20rem);
  margin: 1.6rem 0 0 1.8rem;
  max-width: 35rem;
  position: relative;
}

.game-card {
  border: 1px solid rgb(255 255 255 / 22%);
  border-radius: 1rem;
  box-shadow: 0 2rem 5rem rgb(0 0 0 / 32%);
  overflow: hidden;
  position: absolute;
}

.game-card-back {
  background:
    linear-gradient(145deg, rgb(55 202 203 / 24%), transparent 45%),
    linear-gradient(160deg, #22416b, #10182c);
  height: 82%;
  right: 3%;
  top: 2%;
  transform: rotate(7deg);
  width: 66%;
}

.game-card-back span {
  color: rgb(255 255 255 / 65%);
  font-size: clamp(0.7rem, 1.3vw, 1.1rem);
  font-weight: 700;
  left: 10%;
  letter-spacing: 0.18em;
  line-height: 1.45;
  position: absolute;
  top: 12%;
}

.art-orbit {
  border: 1px solid rgb(107 230 216 / 75%);
  border-radius: 50%;
  height: 9rem;
  position: absolute;
  right: -1rem;
  top: 37%;
  transform: rotate(-24deg) scaleX(1.7);
  width: 9rem;
}

.game-card-front {
  background:
    radial-gradient(ellipse at 73% 48%, rgb(67 184 237 / 72%), transparent 24%),
    linear-gradient(145deg, #a5e5ee 0%, #4568a8 40%, #171e49 85%);
  bottom: 1%;
  height: 88%;
  left: 2%;
  transform: rotate(-5deg);
  width: 63%;
}

.game-card-front::after {
  background: linear-gradient(transparent, rgb(9 15 38 / 65%));
  content: "";
  inset: 0;
  position: absolute;
}

.game-label,
.game-title,
.game-caption {
  left: 9%;
  position: absolute;
  z-index: 1;
}

.game-label {
  font-size: 0.5rem;
  letter-spacing: 0.18em;
  top: 9%;
}

.game-title {
  bottom: 24%;
  font-size: clamp(1.15rem, 2.5vw, 2rem);
  font-weight: 800;
  letter-spacing: 0.04em;
  line-height: 0.96;
}

.game-caption {
  bottom: 10%;
  color: rgb(255 255 255 / 76%);
  font-size: 0.45rem;
  letter-spacing: 0.15em;
}

.art-sun {
  background: linear-gradient(140deg, #ffe1ad, #ed967e);
  border-radius: 50%;
  box-shadow: 0 0 3rem rgb(250 193 170 / 55%);
  height: 29%;
  position: absolute;
  right: 15%;
  top: 27%;
  width: 29%;
}

.showcase-footer,
.panel-footer {
  color: rgb(255 255 255 / 48%);
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.footer-star {
  color: #9bacff;
  font-size: 0.95rem;
  margin-left: 0.35rem;
}

.signup-panel {
  align-items: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 100vh;
  padding: 3rem clamp(2rem, 6vw, 6.5rem);
  position: relative;
}

.signup-content {
  margin: auto;
  max-width: 25rem;
  padding: 3rem 0;
  width: 100%;
}

.signup-heading h2 {
  color: #151a2b;
  font-size: clamp(2rem, 3vw, 2.55rem);
  letter-spacing: -0.055em;
  margin: 0;
}

.signup-heading > p:last-child {
  color: #777e90;
  font-size: 0.88rem;
  margin: 0.6rem 0 2rem;
}

.signup-form {
  display: flex;
  flex-direction: column;
}

.field-label {
  color: #292f41;
  font-size: 0.75rem;
  font-weight: 700;
}

.email-label {
  margin-top: 1.1rem;
}

.signup-input {
  --background: #fff;
  --border-color: #e2e5ed;
  --border-radius: 0.65rem;
  --border-style: solid;
  --border-width: 1px;
  --color: #161b2c;
  --highlight-color-focused: #526be3;
  --padding-bottom: 0.95rem;
  --padding-end: 1rem;
  --padding-start: 1rem;
  --padding-top: 0.95rem;
  font-size: 0.82rem;
  margin-top: 0.55rem;
}

.signup-input:focus-within {
  --border-color: #526be3;
}

.submit-button {
  --background: #263d9e;
  --background-activated: #1d307e;
  --border-radius: 0.65rem;
  --box-shadow: 0 0.6rem 1.4rem rgb(38 61 158 / 20%);
  --color: #fff;
  font-size: 0.82rem;
  font-weight: 700;
  height: 3.2rem;
  margin: 1.6rem 0 0;
  text-transform: none;
}

.button-arrow {
  font-size: 1.2rem;
  margin-left: 0.7rem;
}

.divider {
  align-items: center;
  color: #a0a5b2;
  display: flex;
  font-size: 0.6rem;
  font-weight: 700;
  gap: 0.9rem;
  letter-spacing: 0.12em;
  margin: 1.6rem 0;
}

.divider::before,
.divider::after {
  background: #e5e7ee;
  content: "";
  flex: 1;
  height: 1px;
}

.signup-prompt {
  color: #777e90;
  font-size: 0.76rem;
  text-align: center;
}

.signup-prompt a,
.panel-footer a {
  color: #4a63d8;
  font-size: 0.73rem;
  font-weight: 700;
  text-decoration: none;
}

.signup-prompt a {
  margin-left: 0.2rem;
}

.panel-footer {
  align-items: center;
  bottom: 1.8rem;
  display: flex;
  justify-content: space-between;
  left: clamp(2rem, 6vw, 6.5rem);
  letter-spacing: 0.08em;
  position: absolute;
  right: clamp(2rem, 6vw, 6.5rem);
}

.panel-footer a {
  color: #777e90;
  font-size: 0.65rem;
  letter-spacing: 0;
}

.mobile-brand {
  display: none;
}

@media (max-width: 900px) {
  .signup-layout {
    grid-template-columns: minmax(0, 0.9fr) minmax(360px, 1.1fr);
  }

  .showcase {
    padding: 2rem;
  }

  .signup-panel {
    padding-left: 2.5rem;
    padding-right: 2.5rem;
  }

  .panel-footer {
    left: 2.5rem;
    right: 2.5rem;
  }
}

@media (max-width: 680px) {
  .signup-layout {
    display: block;
  }

  .showcase {
    display: none;
  }

  .signup-panel {
    justify-content: flex-start;
    min-height: 100vh;
    padding: 1.7rem 1.5rem 5.5rem;
  }

  .mobile-brand {
    align-items: center;
    color: #17285f;
    display: flex;
    font-size: 0.95rem;
    font-weight: 800;
    gap: 0.6rem;
    letter-spacing: 0.09em;
    width: 100%;
  }

  .mobile-brand .brand-mark {
    background: #263d9e;
    color: #fff;
  }

  .mobile-brand .brand-light {
    color: #64708c;
  }

  .signup-content {
    margin: auto 0;
    padding: 3.5rem 0 2rem;
  }

  .panel-footer {
    bottom: 1.5rem;
    left: 1.5rem;
    right: 1.5rem;
  }
}
</style>
