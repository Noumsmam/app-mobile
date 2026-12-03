export interface User {
  id: string;
  username: string;
  email: string;
}

export interface UserSolde {
  id: number;
  userId: number;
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