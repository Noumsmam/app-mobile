import { createRouter, createWebHistory } from '@ionic/vue-router';
import HelloView from '@/views/HelloView.vue';
import LoginView from '@/views/login.vue';
import SignupView from '@/views/signup.vue';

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
    },
  ],
});

export default router;
