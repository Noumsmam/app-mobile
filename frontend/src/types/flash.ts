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