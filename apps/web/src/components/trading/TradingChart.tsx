'use client';

import { useEffect, useRef, useState } from 'react';

export function TradingChart({
  symbol = 'BTCUSDT',
  interval = '1h',
}: {
  symbol?: string;
  interval?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let chart: any = null;
    let cancelled = false;
    let resizeObs: ResizeObserver | null = null;

    async function init() {
      if (!containerRef.current) return;
      setLoading(true);
      setError(null);
      try {
        const lc = await import('lightweight-charts');
        if (cancelled || !containerRef.current) return;

        chart = lc.createChart(containerRef.current, {
          layout: {
            background: { color: '#12161c' },
            textColor: '#848e9c',
          },
          grid: {
            vertLines: { color: '#1e2329' },
            horzLines: { color: '#1e2329' },
          },
          width: containerRef.current.clientWidth,
          height: 420,
          crosshair: { mode: 1 },
          rightPriceScale: { borderColor: '#1e2329' },
          timeScale: { borderColor: '#1e2329', timeVisible: true },
        });

        const series = chart.addCandlestickSeries({
          upColor: '#0ECB81',
          downColor: '#F6465D',
          borderUpColor: '#0ECB81',
          borderDownColor: '#F6465D',
          wickUpColor: '#0ECB81',
          wickDownColor: '#F6465D',
        });

        let candles: any[] = [];
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 8000);
          const res = await fetch(
            `/api/klines?symbol=${symbol}&interval=${interval}&limit=150`,
            { signal: ctrl.signal },
          );
          clearTimeout(timer);
          if (res.ok) {
            const raw = await res.json();
            candles = raw.map((k: any[]) => ({
              time: Math.floor(k[0] / 1000) as any,
              open: parseFloat(k[1]),
              high: parseFloat(k[2]),
              low: parseFloat(k[3]),
              close: parseFloat(k[4]),
            }));
          }
        } catch {
          candles = [];
        }

        if (!candles.length) {
          // generate demo candles so UI still works offline
          const now = Math.floor(Date.now() / 1000);
          let price = 100;
          for (let i = 120; i >= 0; i--) {
            const open = price;
            const close = price * (1 + (Math.random() - 0.5) * 0.02);
            const high = Math.max(open, close) * (1 + Math.random() * 0.01);
            const low = Math.min(open, close) * (1 - Math.random() * 0.01);
            candles.push({
              time: (now - i * 3600) as any,
              open,
              high,
              low,
              close,
            });
            price = close;
          }
          setError('Données live indisponibles — graphique de démonstration');
        }

        series.setData(candles);
        chart.timeScale().fitContent();
        setLoading(false);

        resizeObs = new ResizeObserver(() => {
          if (containerRef.current && chart) {
            chart.applyOptions({ width: containerRef.current.clientWidth });
          }
        });
        resizeObs.observe(containerRef.current);
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || 'Erreur graphique');
          setLoading(false);
        }
      }
    }

    init();
    return () => {
      cancelled = true;
      resizeObs?.disconnect();
      if (chart) chart.remove();
    };
  }, [symbol, interval]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-3 py-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{symbol}</span>
        <span>{interval}</span>
      </div>
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center pt-8 text-sm text-muted-foreground">
          Chargement du graphique…
        </div>
      )}
      {error && !loading && (
        <div className="absolute left-0 right-0 top-10 z-10 text-center text-[11px] text-warning">
          {error}
        </div>
      )}
      <div ref={containerRef} className="w-full" style={{ height: 420 }} />
    </div>
  );
}
