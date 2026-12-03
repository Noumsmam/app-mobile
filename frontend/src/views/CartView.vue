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
                <span>{{ cartItems.length }} articles</span>
              </div>

              <article v-for="(item, index) in cartItems" :key="item.id" class="cart-item">
                <div class="item-cover" :class="item.coverColor" aria-hidden="true">
                  {{ item.initials }}
                </div>
                <div class="item-details">
                  <p class="item-platform">{{ item.platform }}</p>
                  <h3>{{ item.name }}</h3>
                  <p class="item-quantity">Quantité : {{ item.quantity }}</p>
                </div>
                <p class="item-price">{{ formatAriary(item.price * item.quantity) }}</p>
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
import { IonContent, IonPage } from '@ionic/vue';
import { computed } from 'vue';
import AppTopbar from '../components/AppTopbar.vue';
import { formatAriary } from '../utils/format';

const cartItems = [
  {
    id: 1,
    name: 'Stellar Odyssey',
    platform: 'PC · Action-aventure',
    initials: 'SO',
    coverColor: 'cover-blue',
    price: 89_000,
    quantity: 1,
  },
  {
    id: 2,
    name: 'Kingdom of Ashes',
    platform: 'PlayStation 5 · RPG',
    initials: 'KA',
    coverColor: 'cover-violet',
    price: 120_000,
    quantity: 1,
  },
];

const total = computed(() =>
  cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
);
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
}

.section-heading h2,
.summary-card h2 {
  color: #151a2b;
  font-size: 1.15rem;
  letter-spacing: -0.04em;
  margin: 0;
}

.section-heading > span {
  color: #777e90;
  font-size: 0.75rem;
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

.cover-violet {
  background: linear-gradient(145deg, #b5a5fc, #5d50aa 54%, #202449);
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

.item-quantity {
  color: #777e90;
  font-size: 0.7rem;
  margin: 0.45rem 0 0;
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

  .item-cover {
    flex-basis: 3.5rem;
  }

  .item-price {
    font-size: 0.72rem;
  }
}
</style>
