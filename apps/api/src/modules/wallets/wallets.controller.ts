import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { WalletsService } from './wallets.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('wallets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('wallets')
export class WalletsController {
  constructor(private walletsService: WalletsService) {}

  @Get()
  @ApiOperation({ summary: 'Liste des portefeuilles de l’utilisateur' })
  async getWallets(@CurrentUser() user: { id: string }) {
    return this.walletsService.getUserWallets(user.id);
  }

  @Get('primary')
  @ApiOperation({ summary: 'Portefeuille principal' })
  async getPrimary(@CurrentUser() user: { id: string }) {
    return this.walletsService.getPrimaryWallet(user.id);
  }

  @Get('balances')
  @ApiOperation({ summary: 'Soldes agrégés' })
  async getBalances(@CurrentUser() user: { id: string }) {
    return this.walletsService.getBalances(user.id);
  }
}
