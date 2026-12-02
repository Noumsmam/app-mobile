/*
 * Mini-API « Gargote » pour le TP Ionic.
 * Aucune dépendance : lancer avec   node server.js
 * Écoute sur http://localhost:3000/api
 *
 * Les données vivent en mémoire : un redémarrage remet tout à zéro.
 *
 * ATTENTION, comme une vraie API branchée sur PostgreSQL, les montants
 * arrivent sous forme de CHAÎNES ("5000.00") et non de nombres.
 * C'est volontaire : vous verrez pourquoi dans la fiche 05.
 */
const http = require('http');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const LATENCE_MS = Number(process.env.LATENCE_MS || 300); // simule un réseau mobile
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

const utilisateurs = [
  { id: 1, username: 'alice', email: 'alice@example.com' },
  { id: 2, username: 'bob', email: 'bob@example.com' },
  { id: 3, username: 'charlie', email: 'charlie@example.com' },
];
const categories = [
  { id: 1, nom: 'Action' },
  { id: 2, nom: 'Aventure' },
  { id: 3, nom: 'RPG' },
];

const jeux = [
  { id: 1, libelle: 'The Legend of Zelda: Breath of the Wild', categorie: categories[1], prix: '5000.00', coverTitle: 'Zelda' },
  { id: 2, libelle: 'God of War', categorie: categories[0], prix: '4500.00', coverTitle: 'God of War' },
  { id: 3, libelle: 'Red Dead Redemption 2', categorie: categories[1], prix: '5500.00', coverTitle: 'RDR2' },
  { id: 4, libelle: 'Super Mario Odyssey', categorie: categories[1], prix: '4800.00', coverTitle: 'Mario' },
  { id: 5, libelle: 'The Witcher 3: Wild Hunt', categorie: categories[2], prix: '6000.00', coverTitle: 'Witcher 3' },
];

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
  return new Promise((resolve) => {
    let brut = '';
    req.on('data', (morceau) => (brut += morceau));
    req.on('end', () => {
      if (!brut) return resolve({});
      try { resolve(JSON.parse(brut)); } catch { resolve(null); }
    });
  });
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
    const id = Number(chemin.split('/').pop());
    const user = utilisateurs.find((u) => u.id === id);
    if (!user) return envoyer(res, 404, { message: `Utilisateur ${id} non trouvé.` });
    return envoyer(res, 200, user);
  }

  // GET /api/utilisateurs       ?email='alice'
  if (m === 'GET' && chemin === '/api/utilisateurs') {
    const email = url.searchParams.get('email');
    const retour = email ? utilisateurs.filter((u) => u.email === email) : utilisateurs;
    return envoyer(res, 200, retour);
  }

  // POST /api/utilisateurs
  if (m === 'POST' && chemin === '/api/utilisateurs') {
    const corps = await lireCorps(req);
    if (!corps || !corps.username || !corps.email) return envoyer(res, 400, { message: 'Corps invalide.' });
    if (utilisateurs.some((u) => u.email === corps.email)) {
      return envoyer(res, 409, { message: `Utilisateur avec email ${corps.email} existe déjà.` });
    }
    const id = utilisateurs.length ? Math.max(...utilisateurs.map((u) => u.id)) + 1 : 1;
    const user = { id, username: corps.username, email: corps.email };
    utilisateurs.push(user);
    return envoyer(res, 201, user);
  }

  // GET /api/jeux
  if (m === 'GET' && chemin === '/api/jeux') {
    return envoyer(res, 200, jeux);
  }

  // GET /api/jeux/:id
  if (m === 'GET' && chemin.startsWith('/api/jeux/')) {
    const id = Number(chemin.split('/').pop());
    const jeu = jeux.find((j) => j.id === id);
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
