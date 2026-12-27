'use client';

import { useEffect, useMemo, useRef } from 'react';
import { generateCandles, type Candle } from '@/lib/candles';

export function CandleChart({
  price,
  height = 220,
}: {
  price: number;
  height?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const candles = useMemo(
    () => generateCandles(price > 0 ? price : 100, 40),
    [price],
  );

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const highs = candles.map((c) => c.h);
    const lows = candles.map((c) => c.l);
    const max = Math.max(...highs);
    const min = Math.min(...lows);
    const range = max - min || 1;
    const pad = 8;
    const bodyW = Math.max(2, (w - pad * 2) / candles.length - 2);

    candles.forEach((c, i) => {
      const x = pad + i * ((w - pad * 2) / candles.length) + bodyW / 2;
      const yH = pad + ((max - c.h) / range) * (h - pad * 2);
      const yL = pad + ((max - c.l) / range) * (h - pad * 2);
      const yO = pad + ((max - c.o) / range) * (h - pad * 2);
      const yC = pad + ((max - c.c) / range) * (h - pad * 2);
      const up = c.c >= c.o;
      ctx.strokeStyle = up ? '#0ECB81' : '#F6465D';
      ctx.fillStyle = up ? '#0ECB81' : '#F6465D';
      ctx.beginPath();
      ctx.moveTo(x, yH);
      ctx.lineTo(x, yL);
      ctx.stroke();
      const top = Math.min(yO, yC);
      const bh = Math.max(1, Math.abs(yC - yO));
      ctx.fillRect(x - bodyW / 2, top, bodyW, bh);
    });
  }, [candles, height]);

  return (
    <div className="w-full rounded-xl border border-border bg-card p-2">
      <div className="mb-1 flex items-center justify-between px-1 text-xs text-muted-foreground">
        <span>Graphique (simulation locale)</span>
        <span>15m</span>
      </div>
      <canvas ref={ref} className="w-full" style={{ height }} />
    </div>
  );
}
