import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class WalletsService {
  constructor(private prisma: PrismaService) {}

  async getUserWallets(userId: string) {
    return this.prisma.wallet.findMany({
      where: { userId },
      include: {
        balances: true,
        addresses: {
          select: {
            id: true,
            chain: true,
            address: true,
            isActive: true,
            // encryptedKey is NEVER returned
          },
        },
      },
      orderBy: { isPrimary: 'desc' },
    });
  }

  async getPrimaryWallet(userId: string) {
    const wallet = await this.prisma.wallet.findFirst({
      where: { userId, isPrimary: true },
      include: {
        balances: true,
        addresses: {
          select: {
            id: true,
            chain: true,
            address: true,
            isActive: true,
          },
        },
      },
    });

    if (!wallet) {
      throw new NotFoundException('Aucun portefeuille principal trouvé');
    }

    return wallet;
  }

  async getBalances(userId: string) {
    const wallets = await this.prisma.wallet.findMany({
      where: { userId },
      include: { balances: true },
    });

    // Aggregate balances across wallets
    const aggregated: Record<
      string,
      { available: string; locked: string; chains: string[] }
    > = {};

    for (const wallet of wallets) {
      for (const balance of wallet.balances) {
        const key = balance.assetSymbol;
        if (!aggregated[key]) {
          aggregated[key] = {
            available: '0',
            locked: '0',
            chains: [],
          };
        }
        aggregated[key].available = (
          parseFloat(aggregated[key].available) +
          parseFloat(balance.available.toString())
        ).toString();
        aggregated[key].locked = (
          parseFloat(aggregated[key].locked) +
          parseFloat(balance.locked.toString())
        ).toString();
        if (!aggregated[key].chains.includes(balance.chain)) {
          aggregated[key].chains.push(balance.chain);
        }
      }
    }

    return aggregated;
  }
}
