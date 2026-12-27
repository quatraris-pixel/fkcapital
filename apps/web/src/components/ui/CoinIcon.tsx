'use client';

import { useState } from 'react';
import { coinIconUrl } from '@/lib/markets-data';

export function CoinIcon({
  symbol,
  image,
  size = 28,
}: {
  symbol?: string | number | null;
  image?: string;
  size?: number;
}) {
  const label = String(symbol ?? '').toUpperCase() || '?';
  const [src, setSrc] = useState(image || coinIconUrl(label));
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-foreground"
        style={{ width: size, height: size }}
      >
        {label.slice(0, 2)}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={label}
      width={size}
      height={size}
      className="shrink-0 rounded-full bg-secondary object-cover"
      style={{ width: size, height: size }}
      loading="lazy"
      onError={() => {
        const fallback = coinIconUrl(label);
        if (src !== fallback) {
          setSrc(fallback);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}
