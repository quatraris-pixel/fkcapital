'use client';

export type NewsItem = {
  id: string;
  title: string;
  url: string;
  source: string;
  at: string;
};

const FALLBACK: NewsItem[] = [
  {
    id: '1',
    title: 'Bitcoin reste le leader du marché crypto',
    url: 'https://www.coingecko.com/en/coins/bitcoin',
    source: 'Marchés',
    at: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Ethereum : suivi des mises à jour réseau',
    url: 'https://www.coingecko.com/en/coins/ethereum',
    source: 'Marchés',
    at: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Solana et altcoins : volatilité à surveiller',
    url: 'https://www.coingecko.com/en/coins/solana',
    source: 'Marchés',
    at: new Date().toISOString(),
  },
];

export async function fetchNews(): Promise<NewsItem[]> {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/search/trending',
      { next: { revalidate: 300 } } as RequestInit,
    );
    if (!res.ok) return FALLBACK;
    const data = await res.json();
    const coins = data?.coins || [];
    if (!coins.length) return FALLBACK;
    return coins.slice(0, 8).map((c: any, i: number) => ({
      id: String(c.item?.id || i),
      title: `Tendance : ${c.item?.name} (${(c.item?.symbol || '').toUpperCase()})`,
      url: `https://www.coingecko.com/en/coins/${c.item?.id}`,
      source: 'Tendances',
      at: new Date().toISOString(),
    }));
  } catch {
    return FALLBACK;
  }
}
