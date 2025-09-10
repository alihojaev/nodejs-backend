import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshTokenEntity } from './refresh-token.entity';
import { randomBytes, createHash } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthTokensService {
  constructor(
    @InjectRepository(RefreshTokenEntity)
    private readonly refreshRepo: Repository<RefreshTokenEntity>,
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  private hash(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  generateRefreshTokenString() {
    return randomBytes(48).toString('hex');
  }

  async issueTokens(payload: { sub: string; username: string }, meta?: { ip?: string; userAgent?: string }) {
    const accessToken = await this.jwt.signAsync(payload);
    const refreshPlain = this.generateRefreshTokenString();
    const refreshExpiresIn = this.config.get('REFRESH_EXPIRES_DAYS', '7');
    const expiresAt = new Date(Date.now() + Number(refreshExpiresIn) * 24 * 60 * 60 * 1000);
    const token = this.refreshRepo.create({
      user: { id: payload.sub } as any,
      tokenHash: this.hash(refreshPlain),
      expiresAt,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });
    await this.refreshRepo.save(token);
    return { accessToken, refreshToken: refreshPlain };
  }

  async rotateRefreshToken(userId: string, oldToken: string, meta?: { ip?: string; userAgent?: string }) {
    const tokenHash = this.hash(oldToken);
    const existing = await this.refreshRepo.findOne({ where: { tokenHash }, relations: ['user'] });
    if (!existing || existing.user.id !== userId || existing.revokedAt || existing.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    existing.revokedAt = new Date();
    const refreshPlain = this.generateRefreshTokenString();
    const refreshExpiresIn = this.config.get('REFRESH_EXPIRES_DAYS', '7');
    const expiresAt = new Date(Date.now() + Number(refreshExpiresIn) * 24 * 60 * 60 * 1000);
    const newToken = this.refreshRepo.create({
      user: existing.user,
      tokenHash: this.hash(refreshPlain),
      expiresAt,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });
    await this.refreshRepo.manager.transaction(async (em) => {
      await em.save(existing);
      const saved = await em.save(newToken);
      existing.replacedBy = saved.id;
      await em.save(existing);
    });
    const accessToken = await this.jwt.signAsync({ sub: userId, username: (existing.user as any).username });
    return { accessToken, refreshToken: refreshPlain };
  }

  async revokeAll(userId: string) {
    await this.refreshRepo
      .createQueryBuilder()
      .update()
      .set({ revokedAt: new Date() })
      .where('user_id = :userId AND revoked_at IS NULL', { userId })
      .execute();
  }
}


