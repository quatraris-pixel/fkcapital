'use client';

import { useEffect, useState } from 'react';
import { getSnapshots } from '@/lib/pnl';

export function Sparkline() {
  const [points, setPoints] = useState<number[]>([]);

  useEffect(() => {
    const snaps = getSnapshots()
      .slice(0, 20)
      .reverse()
      .map((s) => s.totalUsd);
    setPoints(snaps);
  }, []);

  if (points.length < 2) {
    return (
      <div className="text-xs text-muted-foreground">
        Historique portefeuille en construction…
      </div>
    );
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const w = 160;
  const h = 40;
  const range = max - min || 1;
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((p - min) / range) * h;
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');
  const up = points[points.length - 1] >= points[0];

  return (
    <svg width={w} height={h} className="overflow-visible">
      <path
        d={d}
        fill="none"
        stroke={up ? '#0ECB81' : '#F6465D'}
        strokeWidth="2"
      />
    </svg>
  );
}
