import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { Chain, EnvironmentMode, TokenStatus } from '@prisma/client';

@Injectable()
export class LaunchpadService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  async createProject(
    userId: string,
    data: {
      name: string;
      symbol: string;
      description?: string;
      logoUrl?: string;
      totalSupply: string;
      decimals?: number;
      chain: Chain;
      website?: string;
      twitter?: string;
      telegram?: string;
    },
  ) {
    // Check symbol uniqueness on chain
    const existing = await this.prisma.tokenProject.findFirst({
      where: {
        symbol: data.symbol.toUpperCase(),
        chain: data.chain,
        status: { notIn: ['REJECTED', 'DRAFT'] },
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Le symbole ${data.symbol} existe déjà sur ${data.chain}`,
      );
    }

    const project = await this.prisma.tokenProject.create({
      data: {
        creatorId: userId,
        name: data.name,
        symbol: data.symbol.toUpperCase(),
        description: data.description,
        logoUrl: data.logoUrl,
        totalSupply: data.totalSupply,
        decimals: data.decimals || 18,
        chain: data.chain,
        website: data.website,
        twitter: data.twitter,
        telegram: data.telegram,
        status: 'DRAFT',
        mode: 'TESTNET', // Always start on testnet
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId,
        action: 'TOKEN_PROJECT_CREATED',
        resource: 'token_project',
        resourceId: project.id,
      },
    });

    return project;
  }

  async getUserProjects(userId: string) {
    return this.prisma.tokenProject.findMany({
      where: { creatorId: userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getProject(id: string) {
    return this.prisma.tokenProject.findUnique({
      where: { id },
      include: {
        creator: {
          select: { id: true, email: true, firstName: true },
        },
      },
    });
  }

  /**
   * Deploy token — currently only prepares the deployment.
   * Real on-chain deployment will be implemented with Foundry scripts
   * and will only work on TESTNET until ENABLE_LAUNCHPAD_MAINNET=true.
   */
  async requestDeployment(userId: string, projectId: string) {
    const project = await this.prisma.tokenProject.findFirst({
      where: { id: projectId, creatorId: userId },
    });

    if (!project) {
      throw new BadRequestException('Projet introuvable');
    }

    if (project.status !== 'DRAFT' && project.status !== 'APPROVED') {
      throw new BadRequestException(
        `Impossible de déployer un projet en statut ${project.status}`,
      );
    }

    if (project.mode === 'MAINNET') {
      const mainnetEnabled =
        this.config.get('ENABLE_LAUNCHPAD_MAINNET') === 'true';
      if (!mainnetEnabled) {
        throw new ForbiddenException(
          'Le déploiement mainnet n’est pas encore autorisé',
        );
      }
    }

    // Mark as pending review / ready for deployment
    const updated = await this.prisma.tokenProject.update({
      where: { id: projectId },
      data: {
        status: 'PENDING_REVIEW',
      },
    });

    // In a full implementation:
    // 1. Generate contract with Foundry
    // 2. Run tests
    // 3. Deploy to the selected chain (testnet first)
    // 4. Verify contract
    // 5. Update status to DEPLOYED + store address + txHash

    return {
      project: updated,
      message:
        'Demande de déploiement enregistrée. Le contrat sera généré et déployé sur testnet après validation.',
      nextSteps: [
        'Vérification des paramètres du token',
        'Génération du smart contract',
        'Tests automatisés',
        'Déploiement sur testnet',
        'Vérification du contrat',
      ],
    };
  }
}
