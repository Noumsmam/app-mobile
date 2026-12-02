import type { User } from '../types/flash';
import { ref } from 'vue';

const user = ref<User | null>(null);

export function useUser() {
  function setUser(newUser: User | null) {
    user.value = newUser;
  }

  return {
    user,
    setUser,
  };
}