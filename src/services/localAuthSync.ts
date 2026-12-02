const BASE_URL = process.env.EXPO_PUBLIC_LOCAL_API_URL || 'http://localhost:3001';

export interface AuthResponse {
  token: string;
  email: string;
  progress: Record<string, unknown> | null;
}

export async function registerLocalUser(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Registrierung fehlgeschlagen.');
  }
  return data;
}

export async function loginLocalUser(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Anmeldung fehlgeschlagen.');
  }
  return data;
}

export async function saveLocalProgress(
  token: string,
  progress: Record<string, unknown>
): Promise<void> {
  try {
    await fetch(`${BASE_URL}/api/progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ progress }),
    });
  } catch {
    // Keep local AsyncStorage state intact if server is temporarily offline
  }
}
