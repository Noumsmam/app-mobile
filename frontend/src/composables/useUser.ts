import type { User } from '../types/flash';
import { ref } from 'vue';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, authPersistenceReady } from '../services/firebase';
import { getUtilisateurById } from '../services/firestore';

const user = ref<User | null>(null);
let sessionInitialization: Promise<User | null> | null = null;

export function useUser() {
  function setUser(newUser: User | null) {
    user.value = newUser;
  }

  function restoreUserSession(): Promise<User | null> {
    if (!sessionInitialization) {
      sessionInitialization = authPersistenceReady.then(
        () =>
          new Promise<User | null>((resolve, reject) => {
            let unsubscribe = () => {};
            unsubscribe = onAuthStateChanged(
              auth,
              async (authenticatedUser) => {
                unsubscribe();
                try {
                  const restoredUser = authenticatedUser
                    ? await getUtilisateurById(authenticatedUser.uid)
                    : null;
                  if (authenticatedUser && !restoredUser) {
                    await signOut(auth);
                  }
                  user.value = restoredUser;
                  resolve(restoredUser);
                } catch (error) {
                  reject(error);
                }
              },
              reject,
            );
          }),
      );
    }
    return sessionInitialization;
  }

  return {
    user,
    setUser,
    restoreUserSession,
  };
}