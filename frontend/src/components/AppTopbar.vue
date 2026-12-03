<template>
  <header class="topbar">
    <router-link class="brand" to="/home" aria-label="Flash Store, accueil">
      <span class="brand-mark" aria-hidden="true">F</span>
      <span>FLASH<span class="brand-light">STORE</span></span>
    </router-link>

    <div class="topbar-actions">
      <router-link class="cart-button" to="/cart" aria-label="Voir le panier">
        <ion-icon :icon="cartOutline" aria-hidden="true" />
        <ion-badge v-if="nombreArticles > 0" color="danger" class="cart-badge">{{ nombreArticles }}</ion-badge>
      </router-link>
      <router-link class="profile-button" to="/profile">
        <ion-icon :icon="personCircleOutline" aria-hidden="true" />
        <span>Profil</span>
      </router-link>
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
</template>

<script setup lang="ts">
import { IonButton, IonIcon, IonBadge } from '@ionic/vue';
import { cartOutline, logOutOutline, personCircleOutline } from 'ionicons/icons';
import { useRouter } from 'vue-router';
import { useUser } from '../composables/useUser';
import { usePanier } from '../composables/usePanier';

const router = useRouter();
const { setUser } = useUser();
const { nombreArticles } = usePanier();

function deconnecter() {
  setUser(null);
  router.replace({ name: 'login' });
}
</script>

<style scoped>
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

.profile-button {
  align-items: center;
  color: #fff;
  display: inline-flex;
  font-size: 0.82rem;
  font-weight: 600;
  gap: 0.35rem;
  text-decoration: none;
}

.cart-button {
  align-items: center;
  color: #fff;
  display: inline-flex;
  justify-content: center;
  text-decoration: none;
}

.cart-button ion-icon {
  font-size: 1.3rem;
}

.profile-button ion-icon {
  font-size: 1.35rem;
}

.logout-button {
  --color: #fff;
  --color-activated: #cbd4ff;
  margin: 0;
}

.logout-button ion-icon {
  font-size: 1.3rem;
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
}
</style>
