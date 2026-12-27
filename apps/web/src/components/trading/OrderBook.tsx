'use client';

import { useEffect, useState } from 'react';
import { formatPrice } from '@/lib/utils';

interface Level {
  price: number;
  qty: number;
}

export function OrderBook({ symbol = 'BTCUSDT' }: { symbol?: string }) {
  const [bids, setBids] = useState<Level[]>([]);
  const [asks, setAsks] = useState<Level[]>([]);
  const [mid, setMid] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 6000);
        const res = await fetch(
          `/api/depth?symbol=${symbol}`,
          { signal: ctrl.signal },
        );
        clearTimeout(t);
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const b = (data.bids || []).map((x: string[]) => ({
          price: parseFloat(x[0]),
          qty: parseFloat(x[1]),
        }));
        const a = (data.asks || []).map((x: string[]) => ({
          price: parseFloat(x[0]),
          qty: parseFloat(x[1]),
        }));
        if (!cancelled) {
          setBids(b);
          setAsks(a);
          if (b[0] && a[0]) setMid((b[0].price + a[0].price) / 2);
        }
      } catch {
        /* silent */
      }
    }

    load();
    const id = setInterval(load, 5000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [symbol]);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h3 className="mb-3 text-sm font-semibold">Carnet d’ordres · {symbol}</h3>
      <div className="grid grid-cols-2 gap-4 text-xs font-mono">
        <div>
          <div className="mb-1 text-muted-foreground">Achats (bids)</div>
          {bids.map((l) => (
            <div key={`b-${l.price}`} className="flex justify-between text-success">
              <span>{formatPrice(l.price)}</span>
              <span className="text-muted-foreground">{l.qty.toFixed(4)}</span>
            </div>
          ))}
          {bids.length === 0 && (
            <div className="text-muted-foreground">—</div>
          )}
        </div>
        <div>
          <div className="mb-1 text-muted-foreground">Ventes (asks)</div>
          {asks.map((l) => (
            <div key={`a-${l.price}`} className="flex justify-between text-danger">
              <span>{formatPrice(l.price)}</span>
              <span className="text-muted-foreground">{l.qty.toFixed(4)}</span>
            </div>
          ))}
          {asks.length === 0 && (
            <div className="text-muted-foreground">—</div>
          )}
        </div>
      </div>
      {mid != null && (
        <div className="mt-2 border-t border-border pt-2 text-center text-sm font-semibold">
          {formatPrice(mid)}
        </div>
      )}
    </div>
  );
}
