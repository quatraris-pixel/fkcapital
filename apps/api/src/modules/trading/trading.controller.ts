import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { TradingService } from './trading.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('trading')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('trading')
export class TradingController {
  constructor(private tradingService: TradingService) {}

  @Post('orders')
  @ApiOperation({ summary: 'Passer un ordre' })
  async placeOrder(
    @CurrentUser() user: { id: string },
    @Body()
    body: {
      symbol: string;
      type: 'MARKET' | 'LIMIT' | 'STOP_LOSS' | 'TAKE_PROFIT' | 'STOP_LIMIT';
      side: 'BUY' | 'SELL';
      quantity: number;
      price?: number;
      stopPrice?: number;
      mode?: 'SIMULATION' | 'TESTNET' | 'MAINNET';
    },
  ) {
    return this.tradingService.placeOrder(user.id, body);
  }

  @Get('orders')
  @ApiOperation({ summary: 'Historique des ordres' })
  async getOrders(
    @CurrentUser() user: { id: string },
    @Query('status') status?: string,
  ) {
    return this.tradingService.getUserOrders(user.id, status);
  }

  @Delete('orders/:id')
  @ApiOperation({ summary: 'Annuler un ordre' })
  async cancelOrder(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
  ) {
    return this.tradingService.cancelOrder(user.id, id);
  }
}
