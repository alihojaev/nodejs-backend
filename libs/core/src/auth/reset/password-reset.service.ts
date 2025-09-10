import { ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PasswordResetTokenEntity } from './password-reset-token.entity';
import { UsersService } from '../../users/users.service';
import { randomBytes, createHash } from 'crypto';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PasswordResetService {
  constructor(
    @InjectRepository(PasswordResetTokenEntity)
    private readonly resetRepo: Repository<PasswordResetTokenEntity>,
    private readonly users: UsersService,
    private readonly config: ConfigService,
  ) {}

  private hash(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  async createResetToken(username: string) {
    if (username === 'admin') {
      throw new ForbiddenException('Password change is not allowed for this user');
    }
    const user = await this.users.findByUsername(username);
    if (!user) throw new NotFoundException('User not found');
    const plain = randomBytes(32).toString('hex');
    const expiresHours = Number(this.config.get('RESET_EXPIRES_HOURS', '2'));
    const expiresAt = new Date(Date.now() + expiresHours * 60 * 60 * 1000);
    const entity = this.resetRepo.create({ user: { id: user.id } as any, tokenHash: this.hash(plain), expiresAt });
    await this.resetRepo.save(entity);
    return { token: plain };
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = this.hash(token);
    const entity = await this.resetRepo.findOne({ where: { tokenHash }, relations: ['user'] });
    if (!entity || entity.usedAt || entity.expiresAt < new Date()) throw new UnauthorizedException('Invalid token');
    if ((entity.user as any).username === 'admin') {
      throw new ForbiddenException('Password change is not allowed for this user');
    }
    entity.usedAt = new Date();
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.resetRepo.manager.transaction(async (em) => {
      await em.save(entity);
      await em.update('users', { id: entity.user.id } as any, { passwordHash });
    });
    return true;
  }
}


