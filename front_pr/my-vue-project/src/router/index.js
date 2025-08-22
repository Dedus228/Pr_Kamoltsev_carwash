import { createRouter, createWebHistory } from 'vue-router';
import Calendar from '@/components/Calendar.vue';
import ClientList from '@/components/Clients.vue';

const routes = [
  { path: '/', redirect: '/calendar' },
  { path: '/calendar', component: Calendar },
  { path: '/clients', component: ClientList },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;