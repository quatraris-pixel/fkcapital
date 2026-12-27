import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get('limit') || 50), 100);

  // CoinGecko
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false&price_change_percentage=24h`,
      { next: { revalidate: 20 } },
    );
    if (res.ok) {
      const data = await res.json();
      return NextResponse.json({ source: 'coingecko', data });
    }
  } catch {
    /* try binance */
  }

  // Binance
  try {
    const res = await fetch('https://api.binance.com/api/v3/ticker/24hr', {
      next: { revalidate: 15 },
    });
    if (res.ok) {
      const json = await res.json();
      const noise = new Set([
        'USDC', 'USDT', 'FDUSD', 'TUSD', 'USDE', 'DAI', 'BUSD', 'EUR',
      ]);
      const data = json
        .filter(
          (t: any) =>
            typeof t.symbol === 'string' &&
            t.symbol.endsWith('USDT') &&
            !t.symbol.includes('_') &&
            !noise.has(t.symbol.replace('USDT', '')),
        )
        .sort(
          (a: any, b: any) =>
            parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume),
        )
        .slice(0, limit)
        .map((t: any) => {
          const symbol = t.symbol.replace('USDT', '');
          return {
            id: symbol.toLowerCase(),
            symbol: symbol.toLowerCase(),
            name: symbol,
            current_price: parseFloat(t.lastPrice),
            price_change_percentage_24h: parseFloat(t.priceChangePercent),
            high_24h: parseFloat(t.highPrice),
            low_24h: parseFloat(t.lowPrice),
            total_volume: parseFloat(t.quoteVolume),
            market_cap: 0,
            image: `https://assets.coincap.io/assets/icons/${symbol.toLowerCase()}@2x.png`,
          };
        });
      return NextResponse.json({ source: 'binance', data });
    }
  } catch {
    /* empty */
  }

  return NextResponse.json(
    { source: 'none', data: [], error: 'markets unavailable' },
    { status: 503 },
  );
}
