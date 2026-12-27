import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { OrderType, OrderSide, EnvironmentMode } from '@prisma/client';

@Injectable()
export class TradingService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  /**
   * Place an order.
   * Real trading is disabled until ENABLE_REAL_TRADING=true and proper licenses.
   */
  async placeOrder(
    userId: string,
    data: {
      symbol: string; // BTCUSDT
      type: OrderType;
      side: OrderSide;
      quantity: number;
      price?: number;
      stopPrice?: number;
      mode?: EnvironmentMode;
    },
  ) {
    const mode = data.mode || (this.config.get('DEFAULT_TRADING_MODE') as EnvironmentMode) || 'SIMULATION';

    // Safety: block real trading unless explicitly enabled
    if (mode === 'MAINNET') {
      const realEnabled = this.config.get('ENABLE_REAL_TRADING') === 'true';
      if (!realEnabled) {
        throw new ForbiddenException(
          'Le trading réel n’est pas encore activé. Utilisez SIMULATION ou TESTNET.',
        );
      }
    }

    // Find or create market pair
    let pair = await this.prisma.marketPair.findUnique({
      where: { symbol: data.symbol.toUpperCase() },
    });

    if (!pair) {
      // Auto-create for simulation
      const base = data.symbol.replace('USDT', '').replace('USD', '');
      pair = await this.prisma.marketPair.create({
        data: {
          symbol: data.symbol.toUpperCase(),
          baseAsset: base,
          quoteAsset: 'USDT',
          minOrderSize: 0.0001,
          maxOrderSize: 1000000,
          isActive: true,
        },
      });
    }

    if (!pair.isActive) {
      throw new BadRequestException('Cette paire n’est pas active');
    }

    const order = await this.prisma.order.create({
      data: {
        userId,
        pairId: pair.id,
        type: data.type,
        side: data.side,
        quantity: data.quantity,
        price: data.price,
        stopPrice: data.stopPrice,
        mode,
        status: mode === 'SIMULATION' ? 'FILLED' : 'PENDING', // Instant fill in simulation
        filledQuantity: mode === 'SIMULATION' ? data.quantity : 0,
        avgFillPrice: mode === 'SIMULATION' ? data.price || 0 : null,
        filledAt: mode === 'SIMULATION' ? new Date() : null,
      },
      include: {
        pair: true,
      },
    });

    // In simulation mode, update balances immediately
    if (mode === 'SIMULATION' || mode === 'TESTNET') {
      const wallet = await this.prisma.wallet.findFirst({
        where: { userId, isPrimary: true },
      });
      if (wallet) {
        const baseAsset = pair.baseAsset;
        const quoteAsset = pair.quoteAsset;
        const qty = Number(data.quantity);
        const px = Number(data.price || 0);
        const total = qty * px;
        const fee = total * 0.001;

        if (data.side === 'BUY') {
          const usdt = await this.prisma.balance.findFirst({
            where: { walletId: wallet.id, assetSymbol: quoteAsset },
          });
          if (usdt) {
            await this.prisma.balance.update({
              where: { id: usdt.id },
              data: { available: Math.max(0, Number(usdt.available) - total - fee) },
            });
          }
          const base = await this.prisma.balance.findFirst({
            where: { walletId: wallet.id, assetSymbol: baseAsset },
          });
          if (base) {
            await this.prisma.balance.update({
              where: { id: base.id },
              data: { available: Number(base.available) + qty },
            });
          } else {
            await this.prisma.balance.create({
              data: {
                walletId: wallet.id,
                assetSymbol: baseAsset,
                chain: 'ETHEREUM',
                available: qty,
                locked: 0,
              },
            });
          }
        } else {
          const base = await this.prisma.balance.findFirst({
            where: { walletId: wallet.id, assetSymbol: baseAsset },
          });
          if (base) {
            await this.prisma.balance.update({
              where: { id: base.id },
              data: { available: Math.max(0, Number(base.available) - qty) },
            });
          }
          const usdt = await this.prisma.balance.findFirst({
            where: { walletId: wallet.id, assetSymbol: quoteAsset },
          });
          if (usdt) {
            await this.prisma.balance.update({
              where: { id: usdt.id },
              data: { available: Number(usdt.available) + total - fee },
            });
          }
        }
      }
    }

    await this.prisma.auditLog.create({
      data: {
        userId,
        action: 'ORDER_PLACED',
        resource: 'order',
        resourceId: order.id,
        metadata: { mode, symbol: data.symbol, side: data.side },
      },
    });

    return order;
  }

  async getUserOrders(userId: string, status?: string) {
    return this.prisma.order.findMany({
      where: {
        userId,
        ...(status ? { status: status as any } : {}),
      },
      include: { pair: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async cancelOrder(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
    });

    if (!order) {
      throw new BadRequestException('Ordre introuvable');
    }

    if (!['PENDING', 'OPEN', 'PARTIALLY_FILLED'].includes(order.status)) {
      throw new BadRequestException('Cet ordre ne peut plus être annulé');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' },
    });
  }
}
