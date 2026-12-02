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