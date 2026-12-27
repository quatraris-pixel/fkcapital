'use client';

import { useEffect, useState } from 'react';
import { buildOrderBook, type BookLevel } from '@/lib/orderbook';
import { fetchLiveMarkets } from '@/lib/markets-data';

export function OrderBookPanel({ symbol = 'BTC' }: { symbol?: string }) {
  const [bids, setBids] = useState<BookLevel[]>([]);
  const [asks, setAsks] = useState<BookLevel[]>([]);

  useEffect(() => {
    fetchLiveMarkets(50).then((list) => {
      const c = list.find(
        (x) => String(x.symbol ?? '').toUpperCase() === String(symbol ?? '').toUpperCase(),
      );
      const mid = c?.currentPrice || 50000;
      const book = buildOrderBook(mid, 8);
      setBids(book.bids);
      setAsks(book.asks);
    });
  }, [symbol]);

  return (
    <div className="grid grid-cols-2 gap-3 text-xs font-mono">
      <div>
        <div className="mb-1 text-success">Bids</div>
        {bids.map((l) => (
          <div key={'b' + l.price} className="flex justify-between py-0.5">
            <span className="text-success">{l.price}</span>
            <span>{l.amount}</span>
          </div>
        ))}
      </div>
      <div>
        <div className="mb-1 text-danger">Asks</div>
        {asks.map((l) => (
          <div key={'a' + l.price} className="flex justify-between py-0.5">
            <span className="text-danger">{l.price}</span>
            <span>{l.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
