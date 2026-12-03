export interface User {
  id: string;
  username: string;
  email: string;
}

export interface UserSolde {
  id: number;
  user: User;
  solde: number;
}

export interface Categorie {
  id: number;
  nom: string;
}

export interface Jeu{
  id: number | string;
  libelle: string;
  categorie: Categorie;
  prix: string;
  coverTitle: string;
}

export interface Panier {
  id: number;
  user: User;
  date: string;
}

export interface PanierLigne {
  id: number;
  panier: Panier;
  jeu: Jeu;
  quantite: number;
  prixTotal: string;
}

export interface codeRecharge {
  code: string;
  valeur: number;
}