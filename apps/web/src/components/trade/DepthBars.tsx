'use client';

import { useEffect, useState } from 'react';
import { buildOrderBook, type BookLevel } from '@/lib/orderbook';

export function DepthBars({ mid }: { mid: number }) {
  const [bids, setBids] = useState<BookLevel[]>([]);
  const [asks, setAsks] = useState<BookLevel[]>([]);

  useEffect(() => {
    const book = buildOrderBook(mid > 0 ? mid : 100, 10);
    setBids(book.bids);
    setAsks(book.asks);
  }, [mid]);

  const max = Math.max(
    ...bids.map((b) => b.total),
    ...asks.map((a) => a.total),
    1,
  );

  return (
    <div className="grid grid-cols-2 gap-3 text-[11px] font-mono">
      <div className="space-y-1">
        {bids.map((l) => (
          <div key={'b' + l.price} className="relative flex justify-between px-1 py-0.5">
            <div
              className="absolute inset-y-0 right-0 bg-success/15"
              style={{ width: `${(l.total / max) * 100}%` }}
            />
            <span className="relative text-success">{l.price}</span>
            <span className="relative">{l.amount}</span>
          </div>
        ))}
      </div>
      <div className="space-y-1">
        {asks.map((l) => (
          <div key={'a' + l.price} className="relative flex justify-between px-1 py-0.5">
            <div
              className="absolute inset-y-0 left-0 bg-danger/15"
              style={{ width: `${(l.total / max) * 100}%` }}
            />
            <span className="relative text-danger">{l.price}</span>
            <span className="relative">{l.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
