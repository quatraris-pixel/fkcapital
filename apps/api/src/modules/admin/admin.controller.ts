import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Statistiques administrateur' })
  async dashboard(@CurrentUser() user: { role: string }) {
    return this.adminService.getDashboardStats(user.role);
  }

  @Get('users')
  @ApiOperation({ summary: 'Liste des utilisateurs' })
  async users(
    @CurrentUser() user: { role: string },
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listUsers(
      user.role,
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
    );
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Journaux d’audit' })
  async auditLogs(
    @CurrentUser() user: { role: string },
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getAuditLogs(
      user.role,
      limit ? Number(limit) : 50,
    );
  }
}
