import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface MarketTicker {
  symbol: string;
  name: string;
  currentPrice: number;
  priceChange24h: number;
  priceChangePercentage24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap: number;
  image?: string;
  lastUpdated: string;
}

@Injectable()
export class MarketsService {
  private readonly logger = new Logger(MarketsService.name);
  private cache: Map<string, { data: any; expiry: number }> = new Map();
  private readonly CACHE_TTL = 30_000; // 30 seconds

  constructor(private config: ConfigService) {}

  private getCache<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (entry && entry.expiry > Date.now()) {
      return entry.data as T;
    }
    return null;
  }

  private setCache(key: string, data: any) {
    this.cache.set(key, { data, expiry: Date.now() + this.CACHE_TTL });
  }

  /**
   * Fetch top markets from CoinGecko (free tier compatible)
   * In production, use CoinGecko Pro or multiple providers with fallback.
   */
  async getTopMarkets(limit = 50): Promise<MarketTicker[]> {
    const cacheKey = `top_markets_${limit}`;
    const cached = this.getCache<MarketTicker[]>(cacheKey);
    if (cached) return cached;

    try {
      const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false&price_change_percentage=24h`;

      const response = await fetch(url, {
        headers: {
          Accept: 'application/json',
          ...(this.config.get('COINGECKO_API_KEY')
            ? { 'x-cg-pro-api-key': this.config.get('COINGECKO_API_KEY')! }
            : {}),
        },
      });

      if (!response.ok) {
        throw new Error(`CoinGecko error: ${response.status}`);
      }

      const data = await response.json();

      const tickers: MarketTicker[] = data.map((coin: any) => ({
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        currentPrice: coin.current_price,
        priceChange24h: coin.price_change_24h,
        priceChangePercentage24h: coin.price_change_percentage_24h,
        high24h: coin.high_24h,
        low24h: coin.low_24h,
        volume24h: coin.total_volume,
        marketCap: coin.market_cap,
        image: coin.image,
        lastUpdated: coin.last_updated,
      }));

      this.setCache(cacheKey, tickers);
      return tickers;
    } catch (error) {
      this.logger.error('Failed to fetch markets', error);
      // Return empty on failure rather than crashing
      return [];
    }
  }

  async getTicker(symbol: string): Promise<MarketTicker | null> {
    const markets = await this.getTopMarkets(250);
    return (
      markets.find((m) => m.symbol.toLowerCase() === symbol.toLowerCase()) ||
      null
    );
  }

  async getGlobalStats() {
    const cacheKey = 'global_stats';
    const cached = this.getCache<any>(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(
        'https://api.coingecko.com/api/v3/global',
      );
      if (!response.ok) throw new Error('Failed to fetch global stats');

      const json = await response.json();
      const data = {
        totalMarketCap: json.data.total_market_cap.usd,
        totalVolume24h: json.data.total_volume.usd,
        btcDominance: json.data.market_cap_percentage.btc,
        ethDominance: json.data.market_cap_percentage.eth,
        activeCryptocurrencies: json.data.active_cryptocurrencies,
        markets: json.data.markets,
        marketCapChange24h: json.data.market_cap_change_percentage_24h_usd,
      };

      this.setCache(cacheKey, data);
      return data;
    } catch (error) {
      this.logger.error('Failed to fetch global stats', error);
      return null;
    }
  }
}
