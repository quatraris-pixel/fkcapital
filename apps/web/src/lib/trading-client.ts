'use client';
import { playSuccessBeep } from './sound';

import {
  getState,
  placeOrder as localPlaceOrder,
  type OrderSide,
  type OrderType,
  type SimOrder,
  type SimBalance,
} from './store';
import type { ExecutionMode } from './trading-modes';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/v1';

function authHeaders(): HeadersInit {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const h: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) (h as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  return h;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T | null> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { ...authHeaders(), ...(options.headers || {}) },
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function submitOrder(input: {
  symbol: string;
  side: OrderSide;
  type: OrderType;
  price: number;
  quantity: number;
  stopPrice?: number;
  mode?: ExecutionMode;
}): Promise<{ ok: boolean; message: string; source: 'api' | 'local' }> {
  // API expects symbol like BTCUSDT
  const pair = input.symbol.includes('USDT')
    ? input.symbol.toUpperCase()
    : `${input.symbol.toUpperCase()}USDT`;

  const api = await apiFetch<any>('/trading/orders', {
    method: 'POST',
    body: JSON.stringify({
      symbol: pair,
      type: input.type,
      side: input.side,
      quantity: input.quantity,
      price: input.price,
      stopPrice: input.stopPrice,
      mode: input.mode || 'SIMULATION',
    }),
  });

  if (api && api.id) {
    // Also mirror locally for UI consistency
    localPlaceOrder({
      symbol: input.symbol.replace('/USDT', '').replace('USDT', ''),
      side: input.side,
      type: input.type,
      price: input.price,
      quantity: input.quantity,
      stopPrice: input.stopPrice,
      mode: input.mode,
    });
    return {
      ok: true,
      message: `Ordre serveur exécuté (${api.mode || 'SIMULATION'})`,
      source: 'api',
    };
  }

  const local = localPlaceOrder({
    symbol: input.symbol.replace('/USDT', '').replace('USDT', ''),
    side: input.side,
    type: input.type,
    price: input.price,
    quantity: input.quantity,
    stopPrice: input.stopPrice,
    mode: input.mode,
  });
  return {
    ok: local.ok,
    message: local.message + (local.ok ? ' [local]' : ''),
    source: 'local',
  };
}

export async function fetchOrders(): Promise<{
  orders: SimOrder[];
  source: 'api' | 'local';
}> {
  const api = await apiFetch<any[]>('/trading/orders');
  if (api && Array.isArray(api) && api.length >= 0 && localStorage.getItem('accessToken')) {
    // If API responds with array (even empty) and we have token, prefer API
    if (Array.isArray(api)) {
      const mapped: SimOrder[] = api.map((o: any) => ({
        id: o.id,
        symbol: o.pair?.symbol || o.symbol || '—',
        side: o.side,
        type: o.type,
        price: Number(o.price || o.avgFillPrice || 0),
        quantity: Number(o.quantity || 0),
        total: Number(o.quantity || 0) * Number(o.avgFillPrice || o.price || 0),
        fee: Number(o.fee || 0),
        feeAsset: o.feeAsset || 'USDT',
        mode: o.mode || 'SIMULATION',
        status: o.status === 'FILLED' ? 'FILLED' : o.status === 'CANCELLED' ? 'CANCELLED' : 'OPEN',
        createdAt: o.createdAt || new Date().toISOString(),
      }));
      // If API returned data use it; if empty still ok
      return { orders: mapped, source: 'api' };
    }
  }
  return { orders: getState().orders, source: 'local' };
}

export async function fetchBalances(): Promise<{
  balances: SimBalance[];
  source: 'api' | 'local';
}> {
  const api = await apiFetch<any>('/wallets/balances');
  if (api && typeof api === 'object' && localStorage.getItem('accessToken')) {
    const balances: SimBalance[] = Object.entries(api).map(
      ([symbol, v]: [string, any]) => ({
        symbol,
        name: symbol,
        amount: parseFloat(v.available || '0') || 0,
        priceUsd: symbol === 'USDT' ? 1 : 0,
      }),
    );
    if (balances.length > 0) {
      return { balances, source: 'api' };
    }
  }
  return { balances: getState().balances, source: 'local' };
}
