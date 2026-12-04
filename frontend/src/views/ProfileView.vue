<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="profile-page">
        <AppTopbar />

        <main class="profile-content">
          <section class="profile-heading">
            <p class="eyebrow">VOTRE ESPACE PERSONNEL</p>
            <h1>Mon profil<span>.</span></h1>
            <p>Retrouvez vos informations et gérez votre solde Flash.</p>
          </section>

          <section class="profile-grid" aria-label="Informations du profil">
            <article class="details-card">
              <p class="eyebrow">VOS INFORMATIONS</p>
              <h2>Informations personnelles</h2>
              <dl class="user-details">
                <div>
                  <dt>Nom d’utilisateur</dt>
                  <dd>{{ user?.username }}</dd>
                </div>
                <div>
                  <dt>Adresse e-mail</dt>
                  <dd>{{ user?.email }}</dd>
                </div>
              </dl>
            </article>

            <article class="balance-card">
              <div>
                <p class="eyebrow">VOTRE PORTE-MONNAIE</p>
                <h2>Solde disponible</h2>
              </div>
              <p class="balance-amount">{{ formatAriary(solde) }}</p>
              <p class="balance-note">Rechargez votre solde pour profiter de vos jeux préférés.</p>
            </article>

            <article class="recharge-card">
              <div class="recharge-heading">
                <p class="eyebrow">AJOUTER DES FONDS</p>
                <h2>Recharger mon solde</h2>
                <p>Saisissez votre code de recharge pour créditer votre porte-monnaie.</p>
              </div>

              <form class="recharge-form" @submit.prevent="recharger">
                <label class="field-label" for="code">Code de recharge</label>
                <ion-input
                  id="code"
                  v-model="code"
                  class="recharge-input"
                  type="text"
                  autocomplete="off"
                  placeholder="Saisissez votre code"
                  required
                />
                <p v-if="message" class="form-message" :class="{ 'is-error': erreur }" role="status">
                  {{ message }}
                </p>
                <ion-button class="submit-button" type="submit" expand="block">
                  Recharger mon solde
                </ion-button>
              </form>
            </article>
          </section>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButton, IonContent, IonInput, IonPage, toastController, onIonViewWillEnter } from '@ionic/vue';
import { ref, onMounted } from 'vue';
import AppTopbar from '../components/AppTopbar.vue';
import { formatAriary } from '../utils/format';
import { useUser } from '../composables/useUser';
import { getSoldeByUserId, updateSoldeByUserId, getCodeRechargeByCode } from '../services/firestore';

const { user } = useUser();

const solde = ref(0);
const code = ref('');
const message = ref('');
const erreur = ref(false);

async function recupererSolde() {
  if (user.value) {
    try {
      const retour = await getSoldeByUserId(user.value.id.toString());
      solde.value = Number(retour);
    } catch (err) {
      console.error('Erreur lors de la récupération du solde :', err);
      message.value = err instanceof Error ? err.message : 'Une erreur inattendue est survenue.';
      erreur.value = true;
    }
  }
}

async function recharger() {
  if (user.value) {
    try {
      const valeurRecharge = await getCodeRechargeByCode(code.value.trim());
      await updateSoldeByUserId(
        user.value.id.toString(),
        Number(solde.value) + valeurRecharge,
      );
      const toast = await toastController.create({
        message: `Votre solde a été rechargé de ${formatAriary(valeurRecharge)}.`,
        position: 'top',
        duration: 1500,
        color: 'success',
      });
      await toast.present();
      await recupererSolde();
      code.value = '';
    } catch (error) {
      console.error('Erreur lors de la mise à jour du solde :', error);
      message.value = `Le code que vous avez saisi est invalide . Veuillez vérifier et réessayer.`;
      erreur.value = true;
    }
  }
}
onIonViewWillEnter(() => {
  recupererSolde();
});
onMounted(() => {
  recupererSolde();
});
</script>

<style scoped>
.profile-page {
  background: #f7f8fc;
  color: #141a2b;
  font-family: Inter, "Segoe UI", sans-serif;
  min-height: 100%;
}

.profile-content {
  margin: 0 auto;
  max-width: 78rem;
  padding: clamp(2.5rem, 6vw, 5rem) clamp(1.25rem, 5vw, 3rem);
}

.profile-heading {
  background:
    radial-gradient(ellipse at 86% 30%, rgb(101 127 255 / 27%), transparent 30%),
    linear-gradient(115deg, #121d48, #263d9e);
  border-radius: 1.35rem;
  color: #fff;
  overflow: hidden;
  padding: clamp(2rem, 5vw, 3.75rem);
  position: relative;
}

.profile-heading::after {
  border: 1px solid rgb(255 255 255 / 15%);
  border-radius: 50%;
  content: "";
  height: 19rem;
  position: absolute;
  right: -6rem;
  top: -11rem;
  width: 19rem;
}

.eyebrow {
  color: #7185f0;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.19em;
  margin: 0 0 0.75rem;
}

.profile-heading .eyebrow {
  color: #aab8ff;
}

.profile-heading h1 {
  font-size: clamp(1.8rem, 4vw, 3.2rem);
  letter-spacing: -0.06em;
  line-height: 1.08;
  margin: 0;
  position: relative;
  z-index: 1;
}

.profile-heading h1 span {
  color: #93a6ff;
}

.profile-heading > p:last-child {
  color: rgb(255 255 255 / 72%);
  font-size: 0.9rem;
  margin: 1rem 0 0;
  position: relative;
  z-index: 1;
}

.profile-grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 2rem;
}

.details-card,
.recharge-card {
  background: #fff;
  border: 1px solid #e9ebf2;
  border-radius: 1rem;
  box-shadow: 0 0.7rem 2rem rgb(23 35 79 / 5%);
  padding: clamp(1.25rem, 3vw, 2rem);
}

.details-card h2,
.balance-card h2,
.recharge-heading h2 {
  color: #151a2b;
  font-size: 1.2rem;
  letter-spacing: -0.04em;
  margin: 0;
}

.user-details {
  display: grid;
  gap: 1.25rem;
  margin: 1.75rem 0 0;
}

.user-details dt,
.field-label {
  color: #777e90;
  font-size: 0.72rem;
  font-weight: 600;
}

.user-details dd {
  color: #1d2336;
  font-size: 0.9rem;
  font-weight: 700;
  margin: 0.35rem 0 0;
  overflow-wrap: anywhere;
}

.balance-card {
  background:
    radial-gradient(ellipse at 90% 15%, rgb(145 163 255 / 35%), transparent 34%),
    linear-gradient(120deg, #182656, #354da9);
  border-radius: 1rem;
  box-shadow: 0 0.7rem 2rem rgb(23 35 79 / 12%);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 13rem;
  overflow: hidden;
  padding: clamp(1.25rem, 3vw, 2rem);
}

.balance-card .eyebrow {
  color: #aab8ff;
}

.balance-card h2 {
  color: #fff;
}

.balance-amount {
  font-size: clamp(1.7rem, 4vw, 2.5rem);
  font-weight: 800;
  letter-spacing: -0.06em;
  margin: 1.5rem 0 0.25rem;
}

.balance-note {
  color: rgb(255 255 255 / 70%);
  font-size: 0.72rem;
  line-height: 1.5;
  margin: 0;
}

.recharge-card {
  grid-column: 1 / -1;
}

.recharge-heading > p:last-child {
  color: #777e90;
  font-size: 0.82rem;
  margin: 0.55rem 0 0;
}

.recharge-form {
  display: flex;
  flex-direction: column;
  margin-top: 1.5rem;
  max-width: 30rem;
}

.field-label {
  color: #292f41;
  font-weight: 700;
}

.recharge-input {
  --background: #fff;
  --border-color: #e2e5ed;
  --border-radius: 0.65rem;
  --border-style: solid;
  --border-width: 1px;
  --color: #161b2c;
  --highlight-color-focused: #526be3;
  --padding-bottom: 0.85rem;
  --padding-end: 1rem;
  --padding-start: 1rem;
  --padding-top: 0.85rem;
  font-size: 0.82rem;
  margin-top: 0.55rem;
}

.form-message {
  color: #257654;
  font-size: 0.75rem;
  margin: 0.65rem 0 0;
}

.form-message.is-error {
  color: #b42318;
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
  margin: 1.1rem 0 0;
  text-transform: none;
}

@media (max-width: 640px) {
  .profile-content {
    padding: 2rem 1rem;
  }

  .profile-heading {
    border-radius: 1rem;
    padding: 1.7rem 1.35rem;
  }

  .profile-grid {
    grid-template-columns: 1fr;
  }

  .recharge-card {
    grid-column: auto;
  }
}
</style>
