import type { User, Jeu } from '../types/flash';

export interface HelloResponse {
  message: string;
}

function isHelloResponse(value: unknown): value is HelloResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'message' in value &&
    typeof value.message === 'string'
  );
}

const apiUrl = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export async function getHello(): Promise<HelloResponse> {
  const response = await fetch(`${apiUrl}/hello`, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`L'API a répondu avec le statut ${response.status}.`);
  }

  const data: unknown = await response.json();
  if (!isHelloResponse(data)) {
    throw new Error("La réponse de l'API n'a pas le format attendu.");
  }

  return data;
}

function isUserArray(value: unknown): value is User[] {
  return (
    Array.isArray(value) &&
    value.every(
      (user) =>
        typeof user === 'object' &&
        user !== null &&
        'id' in user &&
        typeof user.id === 'number' &&
        'username' in user &&
        typeof user.username === 'string' &&
        'email' in user &&
        typeof user.email === 'string'
    )
  );
}

export async function getUtilisateurs(userId: number | null = null): Promise<User[]>  {
  const retour: User[] = [];
  if (userId === null) {
    const response = await fetch(`${apiUrl}/utilisateurs`, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`L'API a répondu avec le statut ${response.status}.`);
    }

    const data = await response.json();
    if (!isUserArray(data)) {
      throw new Error("La réponse de l'API n'a pas le format attendu.");
    }
    retour.values = data.values;
  }

  if (userId !== null) {
    const response = await fetch(`${apiUrl}/utilisateurs/${userId}`, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`L'API a répondu avec le statut ${response.status}.`);
    }

    const data = await response.json();
    if (!isUserArray(data)) {
      throw new Error("La réponse de l'API n'a pas le format attendu.");
    }
    retour.values = data.values;
  }

  return retour;
}

export async function getUtilisateurByEmail(email: string): Promise<User | null> {
  const response = await fetch(`${apiUrl}/utilisateurs?email=${email}`, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`L'API a répondu avec le statut ${response.status}.`);
  }

  const data = await response.json();
  if (data.length === 0) {
    return null
  }
  const retour: User = data[0];

  return retour;
}

export async function createUtilisateur(username: string, email: string): Promise<User> {
  const response = await fetch(`${apiUrl}/utilisateurs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ username, email }),
  });

  if (response.status === 409) {
    throw new Error(`Utilisateur avec email ${email} existe déjà.`);
  }

  if (!response.ok) {
    throw new Error(`L'API a répondu avec le statut ${response.status}.`);
  }

  const data = await response.json();
  return data as User;
}

export async function getJeux(): Promise<Jeu[]> {
  const response = await fetch(`${apiUrl}/jeux`, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`L'API a répondu avec le statut ${response.status}.`);
  }

  const data = await response.json();
  return data as Jeu[];
}