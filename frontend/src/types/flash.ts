export interface User {
  id?: number;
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
  id: number;
  libelle: string;
  categorie: Categorie;
  prix: string;
  coverTitle: string;
}