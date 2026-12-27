'use client';

export interface LiveCoin {
  id: string;
  symbol: string;
  name: string;
  currentPrice: number;
  priceChangePercentage24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap: number;
  image?: string;
  binanceSymbol: string;
}

/** Priorité d'affichage des grandes cryptos */
const PRIORITY = [
  'BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'ADA', 'DOGE', 'TON', 'TRX', 'AVAX',
  'LINK', 'DOT', 'SHIB', 'SUI', 'NEAR', 'LTC', 'APT', 'ARB', 'OP', 'UNI',
  'AAVE', 'PEPE', 'ATOM', 'FIL', 'INJ', 'RENDER', 'FET', 'WIF', 'BONK',
];

const STABLE_OR_NOISE = new Set([
  'USDC', 'USDT', 'FDUSD', 'TUSD', 'USDE', 'DAI', 'USD1', 'USDP', 'BUSD',
  'EUR', 'EURI', 'AEUR', 'U', 'USD', 'BFUSD',
]);

const BINANCE_MAP: Record<string, string> = {};
PRIORITY.forEach((s) => {
  BINANCE_MAP[s] = `${s}USDT`;
});


let _marketsCache: { at: number; data: LiveCoin[] } | null = null;
const CACHE_MS = 30_000;

export function toBinanceSymbol(symbol: string | number | null | undefined): string {
  const s = String(symbol ?? '').toUpperCase().replace('/USDT', '').replace('USDT', '');
  return BINANCE_MAP[s] || `${s}USDT`;
}

/** Icônes stables (ne dépendent pas de CoinGecko) */
export function coinIconUrl(symbol: string | number | null | undefined): string {
  const s = String(symbol ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  // CoinCap icons CDN — largement utilisé, OK pour hotlink
  return `https://assets.coincap.io/assets/icons/${s}@2x.png`;
}

export function normalizeCoin(coin: any): LiveCoin {
  const symbol = String(coin.symbol || '').toUpperCase();
  const image =
    coin.image ||
    coin.Image ||
    coinIconUrl(symbol);
  return {
    id: coin.id || symbol.toLowerCase(),
    symbol,
    name: String(coin.name || symbol),
    currentPrice: Number(coin.current_price ?? coin.currentPrice ?? 0) || 0,
    priceChangePercentage24h:
      Number(
        coin.price_change_percentage_24h ?? coin.priceChangePercentage24h ?? 0,
      ) || 0,
    high24h: Number(coin.high_24h ?? 0) || 0,
    low24h: Number(coin.low_24h ?? 0) || 0,
    volume24h: Number(coin.total_volume ?? coin.volume24h ?? 0) || 0,
    marketCap: Number(coin.market_cap ?? coin.marketCap ?? 0) || 0,
    image,
    binanceSymbol: toBinanceSymbol(symbol),
  };
}

const FALLBACK_COINS: LiveCoin[] = PRIORITY.slice(0, 15).map((symbol, i) => {
  const prices: Record<string, number> = {
    BTC: 95000, ETH: 3400, BNB: 700, SOL: 200, XRP: 2.2,
    ADA: 0.9, DOGE: 0.35, TON: 5.5, TRX: 0.25, AVAX: 40,
    LINK: 18, DOT: 7, SHIB: 0.00002, SUI: 4, NEAR: 5,
  };
  return {
    id: symbol.toLowerCase(),
    symbol,
    name: symbol,
    currentPrice: prices[symbol] ?? 1,
    priceChangePercentage24h: 0,
    high24h: 0,
    low24h: 0,
    volume24h: 1e9 - i * 1e7,
    marketCap: 0,
    image: coinIconUrl(symbol),
    binanceSymbol: `${symbol}USDT`,
  };
});

async function safeFetch(url: string, timeoutMs = 8000): Promise<Response | null> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(url, {
      signal: ctrl.signal,
      cache: 'no-store',
    });
    clearTimeout(t);
    return res;
  } catch {
    return null;
  }
}

function sortCoins(list: LiveCoin[]): LiveCoin[] {
  return [...list].sort((a, b) => {
    const ia = PRIORITY.indexOf(a.symbol);
    const ib = PRIORITY.indexOf(b.symbol);
    if (ia !== -1 || ib !== -1) {
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    }
    return (b.volume24h || 0) - (a.volume24h || 0);
  });
}

export async function fetchLiveMarkets(limit = 100): Promise<LiveCoin[]> {
  if (_marketsCache && Date.now() - _marketsCache.at < CACHE_MS) {
    return _marketsCache.data;
  }

  // 0) Proxy Next.js (évite CORS / blocages navigateur)
  try {
    const proxy = await safeFetch(`/api/markets?limit=${limit}`);
    if (proxy?.ok) {
      const body = await proxy.json();
      if (Array.isArray(body.data) && body.data.length > 0) {
        { const _data = sortCoins(body.data.map(normalizeCoin)).slice(0, limit); _marketsCache = { at: Date.now(), data: _data }; return _data; }
      }
    }
  } catch {
    /* continue */
  }

  // 1) CoinGecko direct
  const cg = await safeFetch(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${Math.min(limit, 100)}&page=1&sparkline=false&price_change_percentage=24h`,
  );
  if (cg?.ok) {
    try {
      const json = await cg.json();
      if (Array.isArray(json) && json.length > 0) {
        { const _data = sortCoins(json.map(normalizeCoin)).slice(0, limit); _marketsCache = { at: Date.now(), data: _data }; return _data; }
      }
    } catch {
      /* fallback */
    }
  }

  // 2) Binance 24h
  const bn = await safeFetch('https://api.binance.com/api/v3/ticker/24hr');
  if (bn?.ok) {
    try {
      const json = await bn.json();
      if (Array.isArray(json)) {
        const usdt = json
          .filter((t: any) => {
            if (typeof t.symbol !== 'string' || !t.symbol.endsWith('USDT')) {
              return false;
            }
            if (t.symbol.includes('_') || t.symbol.includes('UP') || t.symbol.includes('DOWN')) {
              return false;
            }
            const base = t.symbol.replace('USDT', '');
            if (STABLE_OR_NOISE.has(base)) return false;
            if (base.length > 10) return false;
            return true;
          })
          .map((t: any) => {
            const symbol = t.symbol.replace('USDT', '');
            return {
              id: symbol.toLowerCase(),
              symbol,
              name: symbol,
              currentPrice: parseFloat(t.lastPrice) || 0,
              priceChangePercentage24h: parseFloat(t.priceChangePercent) || 0,
              high24h: parseFloat(t.highPrice) || 0,
              low24h: parseFloat(t.lowPrice) || 0,
              volume24h: parseFloat(t.quoteVolume) || 0,
              marketCap: 0,
              image: coinIconUrl(symbol),
              binanceSymbol: t.symbol,
            } as LiveCoin;
          });
        { const _data = sortCoins(usdt).slice(0, limit); _marketsCache = { at: Date.now(), data: _data }; return _data; }
      }
    } catch {
      /* fallback */
    }
  }

  _marketsCache = { at: Date.now(), data: FALLBACK_COINS };
  return FALLBACK_COINS;
}

export async function fetchGlobalStats() {
  const proxy = await safeFetch('/api/global');
  if (proxy?.ok) {
    try {
      const j = await proxy.json();
      if (j && j.offline === false) {
        return {
          totalMarketCap: j.totalMarketCap ?? 0,
          totalVolume24h: j.totalVolume24h ?? 0,
          btcDominance: j.btcDominance ?? 0,
          marketCapChange24h: j.marketCapChange24h ?? 0,
          offline: false,
        };
      }
    } catch { /* */ }
  }
  const res = await safeFetch('https://api.coingecko.com/api/v3/global');
  if (!res?.ok) {
    // Approx from nothing — try binance BTC for at least something
    return {
      totalMarketCap: 0,
      totalVolume24h: 0,
      btcDominance: 0,
      marketCapChange24h: 0,
      offline: true,
    };
  }
  try {
    const json = await res.json();
    return {
      totalMarketCap: json.data?.total_market_cap?.usd ?? 0,
      totalVolume24h: json.data?.total_volume?.usd ?? 0,
      btcDominance: json.data?.market_cap_percentage?.btc ?? 0,
      marketCapChange24h:
        json.data?.market_cap_change_percentage_24h_usd ?? 0,
      offline: false,
    };
  } catch {
    return {
      totalMarketCap: 0,
      totalVolume24h: 0,
      btcDominance: 0,
      marketCapChange24h: 0,
      offline: true,
    };
  }
}
