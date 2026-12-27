const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/v1';
const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export function isApiEnabled() {
  return USE_API;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || 'Erreur API');
  }

  return res.json();
}

export const marketsApi = {
  getTop: (limit = 50) => apiFetch<any[]>(`/markets?limit=${limit}`),
  getGlobal: () => apiFetch<any>('/markets/global'),
  getTicker: (symbol: string) => apiFetch<any>(`/markets/${symbol}`),
};

export const authApi = {
  register: (data: any) =>
    apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: any) =>
    apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
};

export const tradingApi = {
  placeOrder: (data: any) =>
    apiFetch('/trading/orders', { method: 'POST', body: JSON.stringify(data) }),
  getOrders: () => apiFetch<any[]>('/trading/orders'),
};
