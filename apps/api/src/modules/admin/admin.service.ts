import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  private assertAdmin(role: string) {
    if (!['ADMIN', 'SUPER_ADMIN', 'COMPLIANCE', 'SUPPORT'].includes(role)) {
      throw new ForbiddenException('Accès administrateur requis');
    }
  }

  async getDashboardStats(role: string) {
    this.assertAdmin(role);

    const [usersCount, ordersCount, projectsCount, pendingKyc] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.order.count(),
        this.prisma.tokenProject.count(),
        this.prisma.user.count({ where: { kycStatus: 'PENDING' } }),
      ]);

    return {
      usersCount,
      ordersCount,
      projectsCount,
      pendingKyc,
    };
  }

  async listUsers(role: string, page = 1, limit = 20) {
    this.assertAdmin(role);

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
          kycStatus: true,
          createdAt: true,
          lastLoginAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.user.count(),
    ]);

    return {
      data: users,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getAuditLogs(role: string, limit = 50) {
    this.assertAdmin(role);

    return this.prisma.auditLog.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, email: true },
        },
      },
    });
  }
}
