<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="cart-page">
        <AppTopbar />

        <main class="cart-content">
          <section class="cart-heading">
            <p class="eyebrow">VOTRE SÉLECTION</p>
            <h1>Mon panier<span>.</span></h1>
            <p>Retrouvez ici les jeux que vous souhaitez ajouter à votre collection.</p>
          </section>

          <div class="cart-layout">
            <section class="items-card" aria-labelledby="items-title">
              <div class="section-heading">
                <h2 id="items-title">Articles du panier</h2>
                <div class="cart-actions">
                  <span>{{ panierLignes.length }} articles</span>
                  <button
                    class="clear-cart-button"
                    type="button"
                    :disabled="panierLignes.length === 0"
                    @click="viderPanier"
                  >
                    Vider le panier
                  </button>
                </div>
              </div>

              <article v-for="(item, index) in panierLignes" :key="item.id" class="cart-item">
                <div class="item-cover" :class="coverColors[index % coverColors.length]" aria-hidden="true">
                  {{ item.jeu.libelle }}
                </div>
                <div class="item-details">
                  <h3>{{ item.jeu.libelle }}</h3>
                  <div
                    class="quantity-control"
                    role="group"
                    :aria-label="`Quantité de ${item.jeu.libelle}`"
                  >
                    <ion-button
                      class="quantity-button"
                      fill="solid"
                      type="button"
                      :aria-label="`Retirer un ${item.jeu.libelle} du panier`"
                      @click="reduireQuantite(item)"
                    >
                      <ion-icon :icon="removeOutline" aria-hidden="true" />
                    </ion-button>
                    <span class="quantity-value">{{ item.quantite }}</span>
                    <ion-button
                      class="quantity-button"
                      fill="solid"
                      type="button"
                      :aria-label="`Ajouter un ${item.jeu.libelle} au panier`"
                      @click="ajouterAuPanier(item)"
                    >
                      <ion-icon :icon="addOutline" aria-hidden="true" />
                    </ion-button>
                  </div>
                </div>
                <p class="item-price">{{ formatAriary(Number(item.jeu.prix) * item.quantite) }}</p>
              </article>
            </section>

            <aside class="summary-card" aria-labelledby="summary-title">
              <p class="eyebrow">RÉCAPITULATIF</p>
              <h2 id="summary-title">Votre commande</h2>
              <div class="summary-line">
                <span>Sous-total</span>
                <span>{{ formatAriary(total) }}</span>
              </div>
              <div class="summary-line">
                <span>Livraison</span>
                <span class="free-shipping">Gratuite</span>
              </div>
              <div class="summary-total">
                <span>Total</span>
                <strong>{{ formatAriary(total) }}</strong>
              </div>
              <button class="checkout-button" type="button" @click="creerPanier">
                Valider le panier
              </button>
              <router-link class="checkout-button" to="/home">Continuer mes achats</router-link>
              <p class="secure-note">Paiement sécurisé avec votre solde Flash.</p>
            </aside>
          </div>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButton, IonContent, IonIcon, IonPage, toastController } from '@ionic/vue';
import { addOutline, removeOutline } from 'ionicons/icons';
import AppTopbar from '../components/AppTopbar.vue';
import { formatAriary } from '../utils/format';
import { usePanier } from '@/composables/usePanier.ts';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { createPanier, getSoldeByUserId, createPanierLigne, updateSoldeByUserId } from '../services/firestore.ts';
import { useUser } from '../composables/useUser.ts';

const { ajouterAuPanier, panierLignes, reduireQuantite, total, viderPanier } = usePanier();
const { user } = useUser();

const coverColors = ['cover-blue', 'cover-pink', 'cover-gold', 'cover-green', 'cover-violet', 'cover-orange'] as const;

const router = useRouter();

async function creerPanier() {
  try {
    const solde = await getSoldeByUserId(user.value?.id || '');
    if (solde < total.value) {
      const toast = await toastController.create({
        message: 'Solde insuffisant pour valider le panier.',
        duration: 2000,
        position: 'bottom',
      });
      await toast.present();
      return;
    }
    await updateSoldeByUserId(user.value?.id || '', solde - total.value);
    const panierId = await createPanier(user.value?.id || '');
    for (const item of panierLignes.value) {
      await createPanierLigne(Number(item.jeu.id), panierId, item.prixTotal, item.quantite);
    }
    viderPanier();
    const toast = await toastController.create({
      message: 'Panier validé avec succès !',
      duration: 2000,
      position: 'top',
      color: 'success',
    });
    await toast.present();
    router.push({ name: 'home'});
  } catch (error) {
    console.error('Erreur lors de la création du panier :', error);
  }
}
</script>

<style scoped>
.cart-page {
  background: #f7f8fc;
  color: #141a2b;
  font-family: Inter, "Segoe UI", sans-serif;
  min-height: 100%;
}

.cart-content {
  margin: 0 auto;
  max-width: 78rem;
  padding: clamp(2.5rem, 6vw, 5rem) clamp(1.25rem, 5vw, 3rem);
}

.cart-heading {
  background:
    radial-gradient(ellipse at 86% 30%, rgb(101 127 255 / 27%), transparent 30%),
    linear-gradient(115deg, #121d48, #263d9e);
  border-radius: 1.35rem;
  color: #fff;
  overflow: hidden;
  padding: clamp(2rem, 5vw, 3.75rem);
  position: relative;
}

.cart-heading::after {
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

.cart-heading .eyebrow {
  color: #aab8ff;
}

.cart-heading h1 {
  font-size: clamp(1.8rem, 4vw, 3.2rem);
  letter-spacing: -0.06em;
  line-height: 1.08;
  margin: 0;
  position: relative;
  z-index: 1;
}

.cart-heading h1 span {
  color: #93a6ff;
}

.cart-heading > p:last-child {
  color: rgb(255 255 255 / 72%);
  font-size: 0.9rem;
  margin: 1rem 0 0;
  position: relative;
  z-index: 1;
}

.cart-layout {
  align-items: start;
  display: grid;
  gap: 1.25rem;
  grid-template-columns: minmax(0, 1fr) 20rem;
  margin-top: 2rem;
}

.items-card,
.summary-card {
  background: #fff;
  border: 1px solid #e9ebf2;
  border-radius: 1rem;
  box-shadow: 0 0.7rem 2rem rgb(23 35 79 / 5%);
  padding: clamp(1.25rem, 3vw, 2rem);
}

.section-heading {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.section-heading h2,
.summary-card h2 {
  color: #151a2b;
  font-size: 1.15rem;
  letter-spacing: -0.04em;
  margin: 0;
}

.cart-actions {
  align-items: center;
  display: flex;
  gap: 0.8rem;
}

.cart-actions > span {
  color: #777e90;
  font-size: 0.75rem;
  white-space: nowrap;
}

.clear-cart-button {
  background: transparent;
  border: 0;
  color: #5263b8;
  cursor: pointer;
  font: inherit;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.4rem 0;
  white-space: nowrap;
}

.clear-cart-button:disabled {
  color: #a6aaba;
  cursor: not-allowed;
}

.cart-item {
  align-items: center;
  border-top: 1px solid #edf0f5;
  display: flex;
  gap: 1rem;
  margin-top: 1.25rem;
  padding-top: 1.25rem;
}

.item-cover {
  align-items: center;
  aspect-ratio: 1;
  border-radius: 0.75rem;
  color: #fff;
  display: flex;
  flex: 0 0 4.5rem;
  font-size: 1.1rem;
  font-weight: 800;
  justify-content: center;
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

.item-details {
  flex: 1;
  min-width: 0;
}

.item-platform {
  color: #858b9b;
  font-size: 0.65rem;
  margin: 0 0 0.35rem;
}

.item-details h3 {
  color: #1d2336;
  font-size: 0.9rem;
  margin: 0;
}

.quantity-control {
  align-items: center;
  display: flex;
  gap: 0.55rem;
  margin-top: 0.55rem;
}

.quantity-value {
  color: #1d2336;
  font-size: 0.78rem;
  font-weight: 700;
  min-width: 1rem;
  text-align: center;
}

.quantity-button {
  --background: #f0f2f8;
  --background-activated: #dfe4f4;
  --background-hover: #e8ebf5;
  --border-radius: 50%;
  --color: #263d9e;
  --padding-bottom: 0;
  --padding-end: 0;
  --padding-start: 0;
  --padding-top: 0;
  height: 1.8rem;
  margin: 0;
  width: 1.8rem;
}

.quantity-button ion-icon {
  font-size: 1rem;
}

.item-price {
  color: #354da9;
  font-size: 0.82rem;
  font-weight: 800;
  margin: 0;
  white-space: nowrap;
}

.summary-card .eyebrow {
  margin-bottom: 0.55rem;
}

.summary-line,
.summary-total {
  align-items: center;
  color: #777e90;
  display: flex;
  font-size: 0.78rem;
  justify-content: space-between;
  margin-top: 1.2rem;
}

.free-shipping {
  color: #257654;
  font-weight: 700;
}

.summary-total {
  border-top: 1px solid #edf0f5;
  color: #1d2336;
  font-weight: 700;
  margin-top: 1.35rem;
  padding-top: 1.2rem;
}

.summary-total strong {
  color: #263d9e;
  font-size: 1rem;
}

.checkout-button {
  background: #263d9e;
  border: 0;
  border-radius: 0.65rem;
  color: #fff;
  cursor: pointer;
  display: block;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  margin-top: 1.35rem;
  min-height: 3rem;
  padding: 0.95rem 1rem;
  text-align: center;
  text-decoration: none;
  width: 100%;
}

.checkout-button:hover {
  background: #1d307e;
}

.secure-note {
  color: #858b9b;
  font-size: 0.68rem;
  line-height: 1.5;
  margin: 0.9rem 0 0;
  text-align: center;
}

@media (max-width: 760px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .cart-content {
    padding: 2rem 1rem;
  }

  .cart-heading {
    border-radius: 1rem;
    padding: 1.7rem 1.35rem;
  }

  .cart-item {
    gap: 0.7rem;
  }

  .cart-actions {
    align-items: flex-end;
    flex-direction: column;
    gap: 0.2rem;
  }

  .item-cover {
    flex-basis: 3.5rem;
  }

  .item-price {
    font-size: 0.72rem;
  }
}
</style>
