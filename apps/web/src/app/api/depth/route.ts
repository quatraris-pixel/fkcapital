import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get('symbol') || 'BTCUSDT';
  try {
    const res = await fetch(
      `https://api.binance.com/api/v3/depth?symbol=${symbol}&limit=10`,
      { next: { revalidate: 5 } },
    );
    if (!res.ok) {
      return NextResponse.json({ bids: [], asks: [] });
    }
    return NextResponse.json(await res.json());
  } catch {
    return NextResponse.json({ bids: [], asks: [] });
  }
}
