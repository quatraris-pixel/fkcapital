'use client';

import { loginUser, registerUser, setUser, type SimUser } from './store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/v1';

export type AuthResult = {
  ok: boolean;
  message: string;
  source: 'api' | 'local';
  user?: SimUser;
};

async function apiTry<T>(path: string, body: object): Promise<T | null> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 5000);
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Inscription : tente l'API NestJS, sinon compte local (localStorage).
 */
export async function registerAccount(input: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}): Promise<AuthResult> {
  const api = await apiTry<{
    user: { id: string; email: string; firstName?: string; lastName?: string };
    accessToken?: string;
    refreshToken?: string;
  }>('/auth/register', {
    email: input.email,
    password: input.password,
    firstName: input.firstName,
    lastName: input.lastName,
    locale: 'fr',
  });

  if (api?.user) {
    if (api.accessToken) {
      localStorage.setItem('accessToken', api.accessToken);
    }
    if (api.refreshToken) {
      localStorage.setItem('refreshToken', api.refreshToken);
    }
    const user: SimUser = {
      email: api.user.email,
      firstName: api.user.firstName || 'Utilisateur',
      lastName: api.user.lastName || '',
    };
    setUser(user);
    return {
      ok: true,
      message: 'Compte créé sur le serveur',
      source: 'api',
      user,
    };
  }

  // Fallback local
  registerUser({
    email: input.email,
    password: input.password,
    firstName: input.firstName || '',
    lastName: input.lastName || '',
  });
  return {
    ok: true,
    message: 'Compte créé en local (API hors ligne)',
    source: 'local',
    user: {
      email: input.email,
      firstName: input.firstName || 'Utilisateur',
      lastName: input.lastName || '',
    },
  };
}

/**
 * Connexion : tente l'API, sinon local.
 */
export async function loginAccount(input: {
  email: string;
  password: string;
  mfaCode?: string;
}): Promise<AuthResult> {
  const api = await apiTry<{
    requiresMfa?: boolean;
    message?: string;
    user?: { email: string; firstName?: string; lastName?: string };
    accessToken?: string;
    refreshToken?: string;
  }>('/auth/login', {
    email: input.email,
    password: input.password,
    mfaCode: input.mfaCode,
  });

  if (api?.requiresMfa) {
    return {
      ok: false,
      message: 'Code MFA requis',
      source: 'api',
    };
  }

  if (api?.user) {
    if (api.accessToken) localStorage.setItem('accessToken', api.accessToken);
    if (api.refreshToken) localStorage.setItem('refreshToken', api.refreshToken);
    const user: SimUser = {
      email: api.user.email,
      firstName: api.user.firstName || 'Utilisateur',
      lastName: api.user.lastName || '',
    };
    setUser(user);
    return {
      ok: true,
      message: 'Connecté via API',
      source: 'api',
      user,
    };
  }

  const local = loginUser(input.email, input.password);
  return {
    ok: local.ok,
    message: local.ok
      ? 'Connecté en local (API hors ligne)'
      : local.message,
    source: 'local',
  };
}

export function logoutAccount() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  setUser(null);
}
