import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import type { Jeu, User } from '../types/flash';
import { auth, authPersistenceReady, db } from './firebase';

const COLLECTION_UTILISATEURS = 'user';
const COLLECTION_JEUX = 'jeux';

const messagesErreurFirebase: Record<string, string> = {
  'auth/email-already-in-use': 'Cette adresse e-mail est déjà utilisée.',
  'auth/invalid-credential': 'Adresse e-mail ou mot de passe incorrect.',
  'auth/invalid-email': 'Adresse e-mail invalide.',
  'auth/operation-not-allowed': 'Active la connexion par e-mail/mot de passe dans Firebase Authentication.',
  'auth/weak-password': 'Le mot de passe doit contenir au moins 6 caractères.',
  'permission-denied': 'Accès Firestore refusé. Vérifie les règles Firestore.',
};

function messageErreur(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string' &&
    messagesErreurFirebase[error.code]
  ) {
    return messagesErreurFirebase[error.code];
  }
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
}

function toUser(id: string, data: DocumentData): User {
  if (typeof data.username !== 'string' || typeof data.email !== 'string') {
    throw new Error("Le profil Firestore n'a pas le format attendu.");
  }
  return { id, username: data.username, email: data.email };
}

function toJeu(snapshot: QueryDocumentSnapshot<DocumentData>): Jeu {
  const data = snapshot.data();
  const categorie = data.categorie;

  if (
    typeof data.libelle !== 'string' ||
    typeof data.prix !== 'string' ||
    typeof data.coverTitle !== 'string' ||
    typeof categorie !== 'object' ||
    categorie === null ||
    typeof categorie.id !== 'number' ||
    typeof categorie.nom !== 'string'
  ) {
    throw new Error("Un document jeu Firestore n'a pas le format attendu.");
  }

  return {
    id: snapshot.id,
    libelle: data.libelle,
    prix: data.prix,
    coverTitle: data.coverTitle,
    categorie: { id: categorie.id, nom: categorie.nom },
  };
}

export async function getUtilisateurById(uid: string): Promise<User | null> {
  const profile = await getDoc(doc(db, COLLECTION_UTILISATEURS, uid));
  return profile.exists() ? toUser(profile.id, profile.data()) : null;
}

export async function createUtilisateur(
  username: string,
  email: string,
  password: string,
): Promise<User> {
  const nom = username.trim();
  const adresse = email.trim();
  if (!nom || !adresse) {
    throw new Error('Le nom et l’adresse e-mail sont obligatoires.');
  }
  if (password.length < 6) {
    throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
  }

  await authPersistenceReady;
  let credential;
  try {
    credential = await createUserWithEmailAndPassword(auth, adresse, password);
  } catch (error) {
    throw new Error(messageErreur(error));
  }

  const user: User = {
    id: credential.user.uid,
    username: nom,
    email: credential.user.email ?? adresse,
  };

  try {
    await setDoc(doc(db, COLLECTION_UTILISATEURS, credential.user.uid), {
      username: user.username,
      email: user.email,
    });
  } catch (error) {
    try {
      await deleteUser(credential.user);
    } catch (cleanupError) {
      throw new Error(
        `Le profil Firestore n’a pas été créé et le compte Auth n’a pas pu être annulé : ${messageErreur(cleanupError)}`,
      );
    }
    throw new Error(messageErreur(error));
  }

  return user;
}

export async function loginUtilisateur(email: string, password: string): Promise<User> {
  await authPersistenceReady;

  let credential;
  try {
    credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  } catch (error) {
    throw new Error(messageErreur(error));
  }

  let profile: User | null;
  try {
    profile = await getUtilisateurById(credential.user.uid);
  } catch (error) {
    await signOut(auth);
    throw new Error(messageErreur(error));
  }

  if (!profile) {
    await signOut(auth);
    throw new Error('Aucun profil Firestore ne correspond à ce compte.');
  }

  return profile;
}

export async function getJeux(): Promise<Jeu[]> {
  const result = await getDocs(collection(db, COLLECTION_JEUX));
  return result.docs.map(toJeu);
}
