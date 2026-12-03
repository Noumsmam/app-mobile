import { createRouter, createWebHistory } from '@ionic/vue-router';
import HelloView from '@/views/HelloView.vue';
import CartView from '@/views/CartView.vue';
import GameDetailView from '@/views/GameDetailView.vue';
import LoginView from '@/views/login.vue';
import ProfileView from '@/views/ProfileView.vue';
import SignupView from '@/views/signup.vue';
import { useUser } from '@/composables/useUser';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/signup',
      name: 'signup',
      component: SignupView,
    },
    {
      path: '/home',
      name: 'home',
      component: HelloView,
      beforeEnter: () => {
        const { user } = useUser();
        return user.value ? true : { name: 'login' };
      },
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      beforeEnter: () => {
        const { user } = useUser();
        return user.value ? true : { name: 'login' };
      },
    },
    {
      path: '/cart',
      name: 'cart',
      component: CartView,
      beforeEnter: () => {
        const { user } = useUser();
        return user.value ? true : { name: 'login' };
      },
    },
    {
      path: '/jeux/:id',
      name: 'game-detail',
      component: GameDetailView,
      beforeEnter: () => {
        const { user } = useUser();
        return user.value ? true : { name: 'login' };
      },
      props: true,
    },
  ],
});

export default router;
