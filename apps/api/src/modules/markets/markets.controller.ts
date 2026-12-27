import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { MarketsService } from './markets.service';

@ApiTags('markets')
@Controller('markets')
export class MarketsController {
  constructor(private marketsService: MarketsService) {}

  @Get()
  @ApiOperation({ summary: 'Top cryptomonnaies par capitalisation' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getTopMarkets(@Query('limit') limit?: number) {
    return this.marketsService.getTopMarkets(limit ? Number(limit) : 50);
  }

  @Get('global')
  @ApiOperation({ summary: 'Statistiques globales du marché' })
  async getGlobal() {
    return this.marketsService.getGlobalStats();
  }

  @Get(':symbol')
  @ApiOperation({ summary: 'Ticker d’une cryptomonnaie' })
  async getTicker(@Param('symbol') symbol: string) {
    return this.marketsService.getTicker(symbol);
  }
}
