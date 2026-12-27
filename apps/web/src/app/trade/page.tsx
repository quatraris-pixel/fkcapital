'use client';

import { OrderBookPanel } from '@/components/trade/OrderBookPanel';
import { CandleChart } from '@/components/charts/CandleChart';
import { QuickTrade } from '@/components/trade/QuickTrade';
import { DepthBars } from '@/components/trade/DepthBars';
import { playSuccessBeep } from '@/lib/sound';
import { pushToast } from '@/lib/toast';
import { pushRecentPair, getRecentPairs } from '@/lib/recent-pairs';

import { useEffect, useMemo, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { TradingChart } from '@/components/trading/TradingChart';
import { OrderBook } from '@/components/trading/OrderBook';
import { cn, formatPrice, formatPercent } from '@/lib/utils';
import {
  getState,
  type OrderSide,
  type OrderType,
} from '@/lib/store';
import { submitOrder } from '@/lib/trading-client';
import {
  type ExecutionMode,
  MODE_LABELS,
  FEE_RATE,
  isModeAllowed,
} from '@/lib/trading-modes';
import {
  fetchLiveMarkets,
  type LiveCoin,
} from '@/lib/markets-data';
import { CoinIcon } from '@/components/ui/CoinIcon';
import { useSearchParams } from 'next/navigation';

const ORDER_TYPES: OrderType[] = ['MARKET', 'LIMIT', 'STOP_LOSS', 'TAKE_PROFIT'];
const INTERVALS = ['15m', '1h', '4h', '1d'];

export default function TradePage() {
  const searchParams = useSearchParams();
  const [coins, setCoins] = useState<LiveCoin[]>([]);
  const [selected, setSelected] = useState<LiveCoin | null>(null);
  const [search, setSearch] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [chartInterval, setChartInterval] = useState('1h');
  const [side, setSide] = useState<OrderSide>('BUY');
  const [orderType, setOrderType] = useState<OrderType>('LIMIT');
  const [mode, setMode] = useState<ExecutionMode>('SIMULATION');
  const [price, setPrice] = useState('');
  const [stopPrice, setStopPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [recentPairs, setRecentPairs] = useState<string[]>([]);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [quoteBal, setQuoteBal] = useState(0);
  const [baseBal, setBaseBal] = useState(0);
  const [loadingMarkets, setLoadingMarkets] = useState(true);

  const refreshBalances = (sym?: string) => {
    const s = getState();
    setQuoteBal(s.balances.find((b) => b.symbol === 'USDT')?.amount ?? 0);
    const base = (sym || selected?.symbol || 'BTC').toUpperCase();
    setBaseBal(s.balances.find((b) => b.symbol === base)?.amount ?? 0);
  };

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const list = await fetchLiveMarkets(80);
        if (cancelled) return;
        setCoins(list);
        const pref = (searchParams.get('symbol') || 'BTC').toUpperCase();
        const pick = list.find((c) => c.symbol === pref) || list.find((c) => c.symbol === 'BTC') || list[0];
        setSelected(pick);
        if (pick) {
          setPrice(String(pick.currentPrice));
          setStopPrice(String((pick.currentPrice * 0.97).toFixed(6)));
        }
        setRecentPairs(getRecentPairs());
        setLoadingMarkets(false);
      } catch {
        if (!cancelled) setLoadingMarkets(false);
      }
    }
    load();
    const t = window.setInterval(load, 30_000);
    setMode(getState().preferredMode || 'SIMULATION');
    return () => {
      cancelled = true;
      window.clearInterval(t);
    };
  }, []);

  useEffect(() => {
    if (selected) {
      setPrice(String(selected.currentPrice));
      setStopPrice(String((selected.currentPrice * 0.97).toFixed(6)));
      refreshBalances(selected.symbol);
    }
  }, [selected?.symbol]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return coins;
    return coins.filter(
      (c) =>
        c.symbol.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q),
    );
  }, [coins, search]);

  const livePrice = selected?.currentPrice ?? 0;
  const px = orderType === 'MARKET' ? livePrice : parseFloat(price) || 0;
  const qty = parseFloat(amount) || 0;
  const gross = px * qty;
  const fee = gross * FEE_RATE.taker;
  const total =
    side === 'BUY' ? (gross + fee).toFixed(4) : Math.max(0, gross - fee).toFixed(4);

  const onSubmit = async () => {
    setMessage(null);
    if (!selected) {
      setMessage({ type: 'err', text: 'Choisissez une cryptomonnaie' });
      return;
    }
    const check = isModeAllowed(mode);
    if (!check.allowed) {
      setMessage({ type: 'err', text: check.reason || 'Mode bloqué' });
      return;
    }
    if (!qty || qty <= 0) {
      setMessage({ type: 'err', text: 'Quantité invalide' });
      return;
    }
    if (orderType !== 'MARKET' && (!px || px <= 0)) {
      setMessage({ type: 'err', text: 'Prix invalide' });
      return;
    }
    if (!window.confirm(`Confirmer l'ordre ${side} ${qty} ${selected.symbol} ?`)) return;
    const result = await submitOrder({
      symbol: selected.symbol,
      side,
      type: orderType,
      price: px,
      quantity: qty,
      stopPrice:
        orderType === 'STOP_LOSS' || orderType === 'TAKE_PROFIT'
          ? parseFloat(stopPrice) || undefined
          : undefined,
      mode,
    });
    if (result.ok) {
      const s = getState();
      const b = s.balances.find((x) => x.symbol === selected.symbol);
      if (b) b.priceUsd = livePrice;
      playSuccessBeep();
      pushToast('Ordre traité', 'ok');
      if (selected) pushRecentPair(selected.symbol);
      setMessage({ type: 'ok', text: `${result.message} [${result.source}]` });
      setAmount('');
      refreshBalances(selected.symbol);
    } else {
      setMessage({ type: 'err', text: result.message });
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          {/* Pair header + picker */}
          <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowPicker(!showPicker)}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 hover:bg-secondary/40"
              >
                {selected && (
                  <CoinIcon symbol={selected.symbol} image={selected.image} size={28} />
                )}
                <div className="text-left">
                  <div className="text-lg font-bold">
                    {selected ? `${selected.symbol}/USDT` : 'Choisir…'}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {selected?.name || 'Chargement des marchés'}
                  </div>
                </div>
                <span className="text-muted-foreground">▼</span>
              </button>

              {showPicker && (
                <div className="absolute left-0 top-full z-50 mt-2 w-80 rounded-xl border border-border bg-card shadow-xl">
                  <div className="border-b border-border p-2">
                    <input
                      autoFocus
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Rechercher BTC, ETH, SOL…"
                      className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {loadingMarkets && (
                      <div className="p-4 text-sm text-muted-foreground">
                        Chargement…
                      </div>
                    )}
                    {filtered.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelected(c);
                          setShowPicker(false);
                          setSearch('');
                        }}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-secondary/50"
                      >
                        <CoinIcon symbol={c.symbol} image={c.image} size={24} />
                        <div className="flex-1">
                          <div className="text-sm font-medium">{c.symbol}</div>
                          <div className="text-xs text-muted-foreground">
                            {c.name}
                          </div>
                        </div>
                        <div className="text-right text-sm">
                          <div>{formatPrice(c.currentPrice)}</div>
                          <div
                            className={
                              c.priceChangePercentage24h >= 0
                                ? 'text-success'
                                : 'text-danger'
                            }
                          >
                            {formatPercent(c.priceChangePercentage24h)}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="text-right">
              <div
                className={cn(
                  'text-2xl font-semibold',
                  (selected?.priceChangePercentage24h ?? 0) >= 0
                    ? 'text-success'
                    : 'text-danger',
                )}
              >
                {formatPrice(livePrice)}
              </div>
              <div
                className={cn(
                  'text-sm',
                  (selected?.priceChangePercentage24h ?? 0) >= 0
                    ? 'text-success'
                    : 'text-danger',
                )}
              >
                {formatPercent(selected?.priceChangePercentage24h)} · 24h
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                Prix réel · maj. auto 30s
              </div>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span>
              USDT : <strong className="text-foreground">{quoteBal.toFixed(2)}</strong>
            </span>
            <span>
              {selected?.symbol || '—'} :{' '}
              <strong className="text-foreground">
                {baseBal < 1 ? baseBal.toFixed(6) : baseBal.toFixed(4)}
              </strong>
            </span>
            <span>Frais : {(FEE_RATE.taker * 100).toFixed(2)}%</span>
            <span className="text-warning">{MODE_LABELS[mode]}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-8">
              <div className="flex gap-1">
                {INTERVALS.map((iv) => (
                  <button
                    key={iv}
                    type="button"
                    onClick={() => setChartInterval(iv)}
                    className={cn(
                      'rounded px-2 py-1 text-xs',
                      chartInterval === iv
                        ? 'bg-secondary text-foreground'
                        : 'text-muted-foreground',
                    )}
                  >
                    {iv}
                  </button>
                ))}
              </div>
              {selected && (
                <TradingChart
                  symbol={selected.binanceSymbol}
                  interval={chartInterval}
                />
              )}
              {selected && <OrderBook symbol={selected.binanceSymbol} />}
            </div>

            <div className="rounded-xl border border-border bg-card p-5 lg:col-span-4">
              <div className="mb-3">
                <label className="mb-1 block text-xs text-muted-foreground">
                  Mode
                </label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as ExecutionMode)}
                  className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none"
                >
                  <option value="SIMULATION">Simulation</option>
                  <option value="TESTNET">Testnet</option>
                  <option value="MAINNET">Mainnet (bloqué)</option>
                </select>
              </div>

              <div className="mb-4 flex rounded-lg bg-secondary p-1">
                <button
                  type="button"
                  onClick={() => setSide('BUY')}
                  className={cn(
                    'flex-1 rounded-md py-2 text-sm font-semibold',
                    side === 'BUY' ? 'bg-success text-white' : 'text-muted-foreground',
                  )}
                >
                  Acheter
                </button>
                <button
                  type="button"
                  onClick={() => setSide('SELL')}
                  className={cn(
                    'flex-1 rounded-md py-2 text-sm font-semibold',
                    side === 'SELL' ? 'bg-danger text-white' : 'text-muted-foreground',
                  )}
                >
                  Vendre
                </button>
              </div>

              <div className="mb-4 flex flex-wrap gap-1 text-xs">
                {ORDER_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOrderType(t)}
                    className={cn(
                      'rounded px-2 py-1',
                      orderType === t
                        ? 'bg-secondary text-foreground'
                        : 'text-muted-foreground',
                    )}
                  >
                    {t.replace('_', '-')}
                  </button>
                ))}
              </div>

              {orderType !== 'MARKET' && (
                <div className="mb-3">
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Prix (USDT)
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    className="mt-1 text-xs text-primary"
                    onClick={() => setPrice(String(livePrice))}
                  >
                    Prix marché : {formatPrice(livePrice)}
                  </button>
                </div>
              )}

              {(orderType === 'STOP_LOSS' || orderType === 'TAKE_PROFIT') && (
                // SL/TP liés au prix déclencheur
                
                <div className="mb-3">
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Déclencheur
                  </label>
                  <input
                    type="number"
                    value={stopPrice}
                    onChange={(e) => setStopPrice(e.target.value)}
                    className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="mb-1 block text-xs text-muted-foreground">
                  Quantité ({selected?.symbol || '—'})
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>


              {(orderType === 'STOP_LOSS' || orderType === 'TAKE_PROFIT') && (
                <p className="mb-3 text-xs text-muted-foreground">
                  {orderType === 'STOP_LOSS'
                    ? 'Stop-loss : se déclenche si le prix franchit le seuil (limite les pertes).'
                    : 'Take-profit : sécurise les gains quand le seuil est atteint.'}
                </p>
              )}
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-muted-foreground">Frais</span>
                <span>{fee.toFixed(4)} USDT</span>
              </div>
              <div className="mb-4 flex justify-between text-sm">
                <span className="text-muted-foreground">Total</span>
                <span className="font-medium">{total} USDT</span>
              </div>

              {message && (
                <div
                  className={cn(
                    'mb-3 rounded-lg px-3 py-2 text-xs',
                    message.type === 'ok'
                      ? 'bg-success/15 text-success'
                      : 'bg-danger/15 text-danger',
                  )}
                >
                  {message.text}
                </div>
              )}

              <button
                type="button"
                onClick={onSubmit}
                className={cn(
                  'w-full rounded-lg py-3 text-sm font-semibold text-white hover:opacity-90',
                  side === 'BUY' ? 'bg-success' : 'bg-danger',
                )}
              >
                {side === 'BUY' ? 'Acheter' : 'Vendre'}{' '}
                {selected?.symbol || ''} — {MODE_LABELS[mode]}
              </button>
            </div>
          </div>
        
          <div className="mt-6">
            {recentPairs.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground self-center">Récent :</span>
              {recentPairs.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="rounded-md border border-border px-2 py-1 text-xs hover:bg-secondary"
                  onClick={() => {
                    const c = coins.find(x => String(x.symbol).toUpperCase() === s);
                    if (c) setSelected(c);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <CandleChart price={livePrice || selected?.currentPrice || 0} />
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4 lg:col-span-1">
              <h3 className="mb-2 text-sm font-semibold">Profondeur</h3>
              <DepthBars mid={livePrice || selected?.currentPrice || 0} />
            </div>
            <div className="rounded-xl border border-border bg-card p-4 lg:col-span-1">
              <h3 className="mb-2 text-sm font-semibold">Carnet d&apos;ordres</h3>
              <OrderBookPanel symbol={selected?.symbol || 'BTC'} />
            </div>
            <div className="lg:col-span-1">
              {selected && (
                <QuickTrade symbol={selected.symbol} price={livePrice || selected.currentPrice} />
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
