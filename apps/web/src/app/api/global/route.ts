import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await fetch('https://api.coingecko.com/api/v3/global', {
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      return NextResponse.json({ offline: true }, { status: 200 });
    }
    const json = await res.json();
    return NextResponse.json({
      offline: false,
      totalMarketCap: json.data?.total_market_cap?.usd ?? 0,
      totalVolume24h: json.data?.total_volume?.usd ?? 0,
      btcDominance: json.data?.market_cap_percentage?.btc ?? 0,
      marketCapChange24h:
        json.data?.market_cap_change_percentage_24h_usd ?? 0,
    });
  } catch {
    return NextResponse.json({ offline: true }, { status: 200 });
  }
}
