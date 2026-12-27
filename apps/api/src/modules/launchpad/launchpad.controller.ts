import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { LaunchpadService } from './launchpad.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('launchpad')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('launchpad')
export class LaunchpadController {
  constructor(private launchpadService: LaunchpadService) {}

  @Post('projects')
  @ApiOperation({ summary: 'Créer un projet de token (meme coin)' })
  async createProject(
    @CurrentUser() user: { id: string },
    @Body()
    body: {
      name: string;
      symbol: string;
      description?: string;
      logoUrl?: string;
      totalSupply: string;
      decimals?: number;
      chain: 'ETHEREUM' | 'SOLANA' | 'BASE' | 'ARBITRUM' | 'POLYGON' | 'BSC';
      website?: string;
      twitter?: string;
      telegram?: string;
    },
  ) {
    return this.launchpadService.createProject(user.id, body);
  }

  @Get('projects')
  @ApiOperation({ summary: 'Mes projets de tokens' })
  async getMyProjects(@CurrentUser() user: { id: string }) {
    return this.launchpadService.getUserProjects(user.id);
  }

  @Get('projects/:id')
  @ApiOperation({ summary: 'Détail d’un projet' })
  async getProject(@Param('id') id: string) {
    return this.launchpadService.getProject(id);
  }

  @Post('projects/:id/deploy')
  @ApiOperation({ summary: 'Demander le déploiement du token' })
  async deploy(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
  ) {
    return this.launchpadService.requestDeployment(user.id, id);
  }
}
