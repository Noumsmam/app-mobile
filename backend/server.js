import http from 'node:http';
import { URL } from 'node:url';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { db } from './dist/firebase.js';

const PORT = process.env.PORT || 3000;
const LATENCE_MS = Number(process.env.LATENCE_MS || 300); // simule un réseau mobile
const COLLECTION_UTILISATEURS = 'user';
const COLLECTION_JEUX = 'jeux';
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// Fiche 05 : la « version 2 » de l'API renomme le champ `nom` des plats en `libelle`.
//   npm run start:v2      (ou : node server.js --v2)
const API_VERSION = process.argv.includes('--v2') ? '2' : '1';

/* ------------------------------------------------------------------ */
/*  Données                                                            */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  Outils                                                             */
/* ------------------------------------------------------------------ */

function envoyer(res, statut, donnees) {
  const corps = donnees === undefined ? '' : JSON.stringify(donnees);
  setTimeout(() => {
    res.writeHead(statut, {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    });
    res.end(corps);
  }, LATENCE_MS);
}

function lireCorps(req) {
  return new Promise((resolve, reject) => {
    let brut = '';
    req.on('data', (morceau) => (brut += morceau));
    req.on('error', reject);
    req.on('end', () => {
      if (!brut) return resolve({});
      try { resolve(JSON.parse(brut)); } catch { resolve(null); }
    });
  });
}

function serialiserDocument(snapshot) {
  const donnees = snapshot.data();
  return { ...donnees, id: donnees.id ?? snapshot.id };
}

async function trouverDocument(collectionName, id) {
  const document = await getDoc(doc(db, collectionName, id));
  if (document.exists()) return serialiserDocument(document);

  const idNumerique = Number(id);
  if (!Number.isFinite(idNumerique)) return null;

  const resultats = await getDocs(
    query(collection(db, collectionName), where('id', '==', idNumerique), limit(1)),
  );
  return resultats.empty ? null : serialiserDocument(resultats.docs[0]);
}


/* ------------------------------------------------------------------ */
/*  Routes                                                             */
/* ------------------------------------------------------------------ */
async function router(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const chemin = url.pathname.replace(/\/+$/, '');
  const m = req.method;
  let r;

  if (m === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    return res.end();
  }

  // GET /api/hello
  if (m === 'GET' && chemin === '/api/hello') return envoyer(res, 200, { message: 'Hello, World!' });

  // GET /api/utilisateurs/:id
  if (m === 'GET' && chemin.startsWith('/api/utilisateurs/')) {
    const id = chemin.split('/').pop();
    const user = await trouverDocument(COLLECTION_UTILISATEURS, id);
    if (!user) return envoyer(res, 404, { message: `Utilisateur ${id} non trouvé.` });
    return envoyer(res, 200, user);
  }

  // GET /api/utilisateurs       ?email='alice'
  if (m === 'GET' && chemin === '/api/utilisateurs') {
    const email = url.searchParams.get('email');
    const utilisateurs = collection(db, COLLECTION_UTILISATEURS);
    const resultat = email
      ? await getDocs(query(utilisateurs, where('email', '==', email)))
      : await getDocs(utilisateurs);
    const retour = resultat.docs.map(serialiserDocument);
    return envoyer(res, 200, retour);
  }

  // POST /api/utilisateurs
  if (m === 'POST' && chemin === '/api/utilisateurs') {
    const corps = await lireCorps(req);
    if (!corps || !corps.username || !corps.email) return envoyer(res, 400, { message: 'Corps invalide.' });
    const utilisateursExistant = await getDocs(
      query(
        collection(db, COLLECTION_UTILISATEURS),
        where('email', '==', corps.email),
        limit(1),
      ),
    );
    if (!utilisateursExistant.empty) {
      return envoyer(res, 409, { message: `Utilisateur avec email ${corps.email} existe déjà.` });
    }
    const donneesUtilisateur = { username: corps.username, email: corps.email };
    const reference = await addDoc(collection(db, COLLECTION_UTILISATEURS), donneesUtilisateur);
    const user = { id: reference.id, ...donneesUtilisateur };
    return envoyer(res, 201, user);
  }

  // GET /api/jeux
  if (m === 'GET' && chemin === '/api/jeux') {
    const resultats = await getDocs(collection(db, COLLECTION_JEUX));
    return envoyer(res, 200, resultats.docs.map(serialiserDocument));
  }

  // GET /api/jeux/:id
  if (m === 'GET' && chemin.startsWith('/api/jeux/')) {
    const id = chemin.split('/').pop();
    const jeu = await trouverDocument(COLLECTION_JEUX, id);
    if (!jeu) return envoyer(res, 404, { message: `Jeu ${id} non trouvé.` });
    return envoyer(res, 200, jeu);
  }

  return envoyer(res, 404, { message: `Route inconnue : ${m} ${chemin}` });
}

http.createServer((req, res) => {
  router(req, res).catch((e) => {
    console.error(e);
    envoyer(res, 500, { message: 'Erreur interne.' });
  });
}).listen(PORT, () => {
  console.log(`API Flash (version ${API_VERSION}) prête sur http://localhost:${PORT}/api`);
  console.log('Routes : GET /api/hello');
  console.log('Routes : GET /api/utilisateurs');
  console.log('Routes : GET /api/utilisateurs/:id');
  console.log('Routes : GET /api/utilisateurs?email=...');
  console.log('Routes : POST /api/utilisateurs');
});
