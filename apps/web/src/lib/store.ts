'use client';
import { playSuccessBeep } from './sound';

import {
  type ExecutionMode,
  isModeAllowed,
  calcFee,
  FEE_RATE,
} from './trading-modes';
import { logSecurityEvent } from './security-log';
import { markStep } from './onboarding';
import { addFunding } from './funding';

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'STOP_LOSS' | 'TAKE_PROFIT';

export interface SimBalance {
  symbol: string;
  name: string;
  amount: number;
  priceUsd: number;
}

export interface SimOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  price: number;
  stopPrice?: number;
  quantity: number;
  total: number;
  fee: number;
  feeAsset: string;
  mode: ExecutionMode;
  status: 'FILLED' | 'OPEN' | 'CANCELLED' | 'REJECTED';
  createdAt: string;
}

export interface TokenProject {
  id: string;
  name: string;
  symbol: string;
  description: string;
  totalSupply: string;
  chain: string;
  status: 'DRAFT' | 'PENDING_REVIEW' | 'DEPLOYED';
  mode: ExecutionMode;
  createdAt: string;
  contractAddress?: string;
}

export interface SimUser {
  email: string;
  firstName: string;
  lastName: string;
}

export interface AppState {
  user: SimUser | null;
  balances: SimBalance[];
  orders: SimOrder[];
  projects: TokenProject[];
  preferredMode: ExecutionMode;
}

const STORAGE_KEY = 'crypto-platform-sim-v2';

const DEFAULT_BALANCES: SimBalance[] = [
  { symbol: 'BTC', name: 'Bitcoin', amount: 0.15, priceUsd: 98000 },
  { symbol: 'ETH', name: 'Ethereum', amount: 2.5, priceUsd: 3500 },
  { symbol: 'SOL', name: 'Solana', amount: 45, priceUsd: 220 },
  { symbol: 'USDT', name: 'Tether', amount: 10000, priceUsd: 1 },
];

function load(): AppState {
  if (typeof window === 'undefined') {
    return {
      user: null,
      balances: DEFAULT_BALANCES,
      orders: [],
      projects: [],
      preferredMode: 'SIMULATION',
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        user: null,
        balances: DEFAULT_BALANCES,
        orders: [],
        projects: [],
        preferredMode: 'SIMULATION',
      };
    }
    const parsed = JSON.parse(raw) as AppState;
    return {
      user: parsed.user ?? null,
      balances: parsed.balances?.length ? parsed.balances : DEFAULT_BALANCES,
      orders: parsed.orders ?? [],
      projects: parsed.projects ?? [],
      preferredMode: parsed.preferredMode ?? 'SIMULATION',
    };
  } catch {
    return {
      user: null,
      balances: DEFAULT_BALANCES,
      orders: [],
      projects: [],
      preferredMode: 'SIMULATION',
    };
  }
}

function save(state: AppState) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getState(): AppState {
  return load();
}

export function setPreferredMode(mode: ExecutionMode) {
  const check = isModeAllowed(mode);
  if (!check.allowed) {
    return { ok: false as const, message: check.reason || 'Mode non autorisé' };
  }
  const s = load();
  s.preferredMode = mode;
  save(s);
  return { ok: true as const, message: `Mode ${mode} activé` };
}

export function setUser(user: SimUser | null) {
  const s = load();
  s.user = user;
  save(s);
  return s;
}

export function registerUser(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) {
  const user: SimUser = {
    email: data.email,
    firstName: data.firstName || 'Utilisateur',
    lastName: data.lastName || '',
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(
      'crypto-platform-sim-pass',
      JSON.stringify({ email: data.email, password: data.password }),
    );
  }
  const s = setUser(user);
  logSecurityEvent('register', `Inscription : ${user.email}`);
  markStep('register');
  return s;
}

export function loginUser(
  email: string,
  password: string,
): { ok: boolean; message: string } {
  if (typeof window === 'undefined') {
    return { ok: false, message: 'Indisponible' };
  }
  setUser({ email, firstName: 'Demo', lastName: 'User' });
  logSecurityEvent('login', `Connexion : ${email}`);
  markStep('register');
  return { ok: true, message: 'Connecté' };
}

export function logoutUser() {
  setUser(null);
}

export function placeOrder(input: {
  symbol: string;
  side: OrderSide;
  type: OrderType;
  price: number;
  quantity: number;
  stopPrice?: number;
  mode?: ExecutionMode;
}): { ok: boolean; message: string; order?: SimOrder } {
  try { markStep('trade'); } catch {}
  const s = load();
  const mode = input.mode || s.preferredMode || 'SIMULATION';
  const allowed = isModeAllowed(mode);
  if (!allowed.allowed) {
    return { ok: false, message: allowed.reason || 'Mode non autorisé' };
  }

  // MAINNET never executes here without flags (already blocked by isModeAllowed)
  if (mode === 'MAINNET') {
    return {
      ok: false,
      message: 'Exécution mainnet refusée — feature flag et conformité requis.',
    };
  }

  const quote = 'USDT';
  const total = input.price * input.quantity;
  const fee = calcFee(total, input.type === 'MARKET');

  const base = s.balances.find((b) => b.symbol === input.symbol);
  const usdt = s.balances.find((b) => b.symbol === quote);

  if (!usdt) {
    return { ok: false, message: 'Solde USDT introuvable' };
  }

  // STOP_LOSS / TAKE_PROFIT en simulation : enregistrés comme OPEN puis fill immédiat pour la démo
  const immediateFill =
    input.type === 'MARKET' ||
    input.type === 'LIMIT' ||
    mode === 'SIMULATION';

  if (input.side === 'BUY') {
    const need = total + fee;
    if (usdt.amount < need) {
      return {
        ok: false,
        message: `Solde USDT insuffisant (besoin ${need.toFixed(2)} incl. frais)`,
      };
    }
    if (immediateFill) {
      usdt.amount -= need;
      if (base) {
        base.amount += input.quantity;
        base.priceUsd = input.price;
      } else {
        s.balances.push({
          symbol: input.symbol,
          name: input.symbol,
          amount: input.quantity,
          priceUsd: input.price,
        });
      }
    }
  } else {
    if (!base || base.amount < input.quantity) {
      return { ok: false, message: `Solde ${input.symbol} insuffisant` };
    }
    if (immediateFill) {
      base.amount -= input.quantity;
      usdt.amount += total - fee;
    }
  }

  const order: SimOrder = {
    id: `ord_${Date.now()}`,
    symbol: `${input.symbol}/USDT`,
    side: input.side,
    type: input.type,
    price: input.price,
    stopPrice: input.stopPrice,
    quantity: input.quantity,
    total,
    fee,
    feeAsset: 'USDT',
    mode,
    status: immediateFill ? 'FILLED' : 'OPEN',
    createdAt: new Date().toISOString(),
  };
  s.orders.unshift(order);
  save(s);
  return {
    ok: true,
    message: `Ordre ${input.type} ${immediateFill ? 'exécuté' : 'ouvert'} (${mode}) — frais ${fee.toFixed(4)} USDT`,
    order,
  };
}

export function createProject(input: {
  name: string;
  symbol: string;
  description: string;
  totalSupply: string;
  chain: string;
}): { ok: boolean; message: string; project?: TokenProject } {
  if (!input.name.trim() || !input.symbol.trim()) {
    return { ok: false, message: 'Nom et symbole obligatoires' };
  }
  const s = load();
  const project: TokenProject = {
    id: `tok_${Date.now()}`,
    name: input.name.trim(),
    symbol: input.symbol.trim().toUpperCase(),
    description: input.description.trim(),
    totalSupply: input.totalSupply || '1000000000',
    chain: input.chain,
    status: 'DRAFT',
    mode: 'TESTNET',
    createdAt: new Date().toISOString(),
  };
  s.projects.unshift(project);
  save(s);
  return { ok: true, message: 'Projet créé avec succès', project };
}

export function requestDeploy(
  projectId: string,
): { ok: boolean; message: string } {
  const s = load();
  const p = s.projects.find((x) => x.id === projectId);
  if (!p) return { ok: false, message: 'Projet introuvable' };
  if (p.status === 'DEPLOYED') {
    return { ok: false, message: 'Déjà déployé' };
  }
  const addr =
    '0x' +
    Array.from({ length: 40 }, () =>
      Math.floor(Math.random() * 16).toString(16),
    ).join('');
  p.status = 'DEPLOYED';
  p.contractAddress = addr;
  save(s);
  return {
    ok: true,
    message: 'Token lancé. Adresse du contrat : ' + addr.slice(0, 10) + '…',
  };
}

export function totalPortfolioUsd(balances: SimBalance[]): number {
  return balances.reduce((sum, b) => sum + b.amount * b.priceUsd, 0);
}

export function realizedPnL(orders: SimOrder[]): number {
  // Approximation simple pour la démo
  let pnl = 0;
  for (const o of orders) {
    if (o.status !== 'FILLED') continue;
    if (o.side === 'SELL') pnl += o.total - o.fee;
    if (o.side === 'BUY') pnl -= o.total + o.fee;
  }
  return pnl;
}

export { FEE_RATE };


/** Dépôt simulé USDT (mode SIMULATION uniquement — pas d'argent réel) */
export function depositSimulation(amountUsd: number): {
  ok: boolean;
  message: string;
  balances?: SimBalance[];
} {
  try { markStep('deposit'); } catch {}
  if (!Number.isFinite(amountUsd) || amountUsd <= 0 || amountUsd > 1_000_000) {
    return { ok: false, message: 'Montant invalide (1 – 1 000 000 USDT sim)' };
  }
  const s = load();
  if (s.preferredMode !== 'SIMULATION') {
    return {
      ok: false,
      message:
        'Dépôt simulé disponible uniquement en mode Simulation. Les dépôts réels sont désactivés.',
    };
  }
  const balances = [...s.balances];
  const usdt = balances.find((b) => b.symbol === 'USDT');
  if (usdt) {
    usdt.amount += amountUsd;
  } else {
    balances.push({
      symbol: 'USDT',
      name: 'Tether',
      amount: amountUsd,
      priceUsd: 1,
    });
  }
  s.balances = balances;
  save(s);
  try {
    addFunding({ type: 'DEPOSIT', asset: 'USDT', amount: amountUsd, note: 'Dépôt simulation' });
  } catch {}
  return {
    ok: true,
    message: `+${amountUsd} USDT crédités (simulation)`,
    balances,
  };
}

export function resetSimulationPortfolio(): {
  ok: boolean;
  message: string;
  balances?: SimBalance[];
} {
  const s = load();
  if (s.preferredMode !== 'SIMULATION') {
    return {
      ok: false,
      message: 'Réinitialisation réservée au mode Simulation.',
    };
  }
  s.balances = DEFAULT_BALANCES.map((b) => ({ ...b }));
  s.orders = [];
  save(s);
  return {
    ok: true,
    message: 'Portefeuille simulation réinitialisé',
    balances: s.balances,
  };
}


export function cancelOrder(orderId: string): { ok: boolean; message: string } {
  const s = load();
  const o = s.orders.find((x) => x.id === orderId);
  if (!o) return { ok: false, message: 'Ordre introuvable' };
  if (o.status !== 'OPEN') {
    return { ok: false, message: 'Seuls les ordres ouverts peuvent être annulés' };
  }
  o.status = 'CANCELLED';
  save(s);
  return { ok: true, message: 'Ordre annulé' };
}

/** Met à jour priceUsd des soldes à partir d'une map symbole → prix */
export function syncBalancePrices(
  prices: Record<string, number>,
): SimBalance[] {
  const s = load();
  s.balances = s.balances.map((b) => {
    const p = prices[b.symbol.toUpperCase()];
    if (typeof p === 'number' && p > 0) {
      return { ...b, priceUsd: p };
    }
    if (b.symbol === 'USDT') return { ...b, priceUsd: 1 };
    return b;
  });
  save(s);
  return s.balances;
}
