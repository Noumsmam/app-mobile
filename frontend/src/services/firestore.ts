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
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  orderBy,
  limit,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import type { Categorie, Jeu, User } from '../types/flash';
import { auth, authPersistenceReady, db } from './firebase';

const COLLECTION_UTILISATEURS = 'user';
const COLLECTION_JEUX = 'jeux';
const COLLECTION_CATEGORIES = 'categorie';
const COLLECTION_SOLDES = 'user_solde';
const COLLECTION_CODES_RECHARGE = 'code_recharge';
const COLLECTION_PANIERS = 'panier';
const COLLECTION_LIGNES_PANIER = 'LignePanier';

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

function toCategorie(id: string, data: DocumentData): Categorie {
  const categorieId = data.id ?? Number(id);
  if (
    (typeof categorieId !== 'number' && typeof categorieId !== 'string') ||
    !Number.isFinite(Number(categorieId)) ||
    typeof data.nom !== 'string'
  ) {
    throw new Error("Un document catégorie Firestore n'a pas le format attendu.");
  }
  return { id: Number(categorieId), nom: data.nom };
}

export async function getCategorieByid(id: string | number): Promise<Categorie | null> {
  const document = await getDoc(doc(db, 'categorie', String(id)));
  if (document.exists()) {
    return toCategorie(document.id, document.data());
  }

  const idNumber = Number(id);
  const idsARechercher: Array<string | number> = [id];
  if (Number.isFinite(idNumber) && idNumber !== id) {
    idsARechercher.push(idNumber);
  }

  for (const idRecherche of idsARechercher) {
    const result = await getDocs(
      query(collection(db, 'categorie'), where('id', '==', idRecherche)),
    );
    if (!result.empty) {
      const categorie = result.docs[0];
      return toCategorie(categorie.id, categorie.data());
    }
  }

  return null;
}

async function toJeu(snapshot: QueryDocumentSnapshot<DocumentData>): Promise<Jeu> {
  const data = snapshot.data();
  const categorieBrute = data.categorie ?? data.id_categorie;

  if (
    typeof data.libelle !== 'string' ||
    typeof data.prix !== 'string' ||
    typeof data.coverTitle !== 'string'
  ) {
    throw new Error("Un document jeu Firestore n'a pas le format attendu.");
  }

  let categorie: Categorie | null = null;
  if (
    typeof categorieBrute === 'object' &&
    categorieBrute !== null &&
    typeof categorieBrute.nom === 'string' &&
    Number.isFinite(Number(categorieBrute.id))
  ) {
    categorie = { id: Number(categorieBrute.id), nom: categorieBrute.nom };
  } else {
    const categorieId =
      typeof categorieBrute === 'string' || typeof categorieBrute === 'number'
        ? categorieBrute
        : typeof categorieBrute === 'object' &&
            categorieBrute !== null &&
            'id' in categorieBrute &&
            (typeof categorieBrute.id === 'string' || typeof categorieBrute.id === 'number')
          ? categorieBrute.id
          : null;

    if (categorieId !== null) {
      categorie = await getCategorieByid(categorieId);
    }
  }

  if (!categorie) {
    throw new Error(`La catégorie du jeu "${data.libelle}" est introuvable ou invalide.`);
  }

  return {
    id: snapshot.id,
    libelle: data.libelle,
    prix: data.prix,
    coverTitle: data.coverTitle,
    categorie,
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

  const soldeRef = doc(collection(db, COLLECTION_SOLDES));
  const batch = writeBatch(db);
  batch.set(doc(db, COLLECTION_UTILISATEURS, credential.user.uid), {
    username: user.username,
    email: user.email,
  });
  batch.set(soldeRef, {
    id: soldeRef.id,
    id_user: credential.user.uid,
    solde: '0',
  });

  try {
    await batch.commit();
  } catch (error) {
    try {
      await deleteUser(credential.user);
    } catch (cleanupError) {
      throw new Error(
        `Le profil et le solde Firestore n’ont pas été créés, et le compte Auth n’a pas pu être annulé : ${messageErreur(cleanupError)}`,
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
  return Promise.all(result.docs.map(toJeu));
}

async function getSoldeDocumentByUserId(
  id_user: string,
): Promise<QueryDocumentSnapshot<DocumentData>> {
  const result = await getDocs(
    query(collection(db, 'user_solde'), where('id_user', '==', id_user)),
  );
  if (result.empty) {
    throw new Error('Le solde de l’utilisateur n’a pas été trouvé.');
  }
  if (result.size > 1) {
    throw new Error('Plusieurs soldes correspondent à cet utilisateur.');
  }
  return result.docs[0];
}

export async function getSoldeByUserId(id_user: string): Promise<number> {
  const soldeDoc = await getSoldeDocumentByUserId(id_user);
  const solde = soldeDoc.data().solde;
  if (typeof solde !== 'string' || solde.trim() === '' || !Number.isFinite(Number(solde))) {
    throw new Error('Le solde de l’utilisateur n’a pas le format attendu.');
  }
  return Number(solde);
}

export async function updateSoldeByUserId(id_user: string, newSolde: number): Promise<void> {
  if (!Number.isFinite(newSolde) || newSolde < 0) {
    throw new Error('Le nouveau solde doit être un nombre positif ou nul.');
  }
  const soldeDoc = await getSoldeDocumentByUserId(id_user);
  await updateDoc(soldeDoc.ref, { solde: String(newSolde) });
}

export async function getCodeRechargeByCode(code: string): Promise<number> {
  const codeRechargeDoc = await getDoc(doc(db, COLLECTION_CODES_RECHARGE, code));
  if (!codeRechargeDoc.exists()) {
    throw new Error('Le code de recharge n’a pas été trouvé.');
  }

  const valeur = codeRechargeDoc.data().valeur;
  if (typeof valeur !== 'number' || !Number.isFinite(valeur)) {
    throw new Error('La valeur du code de recharge n’a pas le format attendu.');
  }
  return valeur;
}

export async function getJeuById(id: string): Promise<Jeu | null> {
  const document = await getDoc(doc(db, COLLECTION_JEUX, id));
  if (document.exists()) {
    return toJeu(document);
  }
  return null;
}

async function getDernierPanierId(): Promise<number> {
  const result = await getDocs(
    query(collection(db, COLLECTION_PANIERS), orderBy('id', 'desc'), limit(1)),
  );
  if (result.empty) {
    return 0;
  }

  const dernierPanierData = result.docs[0].data();
  const dernierPanierId = dernierPanierData.id;
  if (typeof dernierPanierId !== 'number' || !Number.isSafeInteger(dernierPanierId)) {
    throw new Error('L’identifiant du dernier panier n’a pas le format attendu.');
  }
  return dernierPanierId;
}

export async function createPanier(id_user: string): Promise<number> {
  await authPersistenceReady;
  if (!id_user || auth.currentUser?.uid !== id_user) {
    throw new Error('Vous ne pouvez créer un panier que pour votre propre compte.');
  }

  const id = (await getDernierPanierId()) + 1;
  const panierRef = doc(collection(db, COLLECTION_PANIERS));
  await setDoc(panierRef, { id, date: Timestamp.now(), id_user });
  return id;
}

async function getDernierLignePanierId(): Promise<number> {
  const result = await getDocs(
    query(collection(db, COLLECTION_LIGNES_PANIER), orderBy('id', 'desc'), limit(1)),
  );
  if (result.empty) {
    return 0;
  }

  const dernierId = result.docs[0].data().id;
  if (typeof dernierId !== 'number' || !Number.isSafeInteger(dernierId)) {
    throw new Error('L’identifiant de la dernière ligne panier n’a pas le format attendu.');
  }
  return dernierId;
}

export async function createPanierLigne(
  id_jeu: number,
  id_panier: number,
  prix_total: string,
  quantite: number,
): Promise<number> {
  await authPersistenceReady;
  if (!auth.currentUser) {
    throw new Error('Vous devez être connecté pour ajouter une ligne au panier.');
  }
  if (!Number.isSafeInteger(id_jeu) || id_jeu <= 0) {
    throw new Error('L’identifiant du jeu doit être un entier positif.');
  }
  if (!Number.isSafeInteger(id_panier) || id_panier <= 0) {
    throw new Error('L’identifiant du panier doit être un entier positif.');
  }
  if (typeof prix_total !== 'string') {
    throw new Error('Le prix total doit être une chaîne de caractères.');
  }
  if (!Number.isSafeInteger(quantite) || quantite <= 0) {
    throw new Error('La quantité doit être un entier positif.');
  }

  const id = (await getDernierLignePanierId()) + 1;
  const lignePanierRef = doc(db, COLLECTION_LIGNES_PANIER, String(id));
  await setDoc(lignePanierRef, { id, id_jeu, id_panier, prix_total, quantite });
  return id;
}
