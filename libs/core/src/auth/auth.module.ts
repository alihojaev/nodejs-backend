import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshTokenEntity } from './tokens/refresh-token.entity';
import { AuthTokensService } from './tokens/auth-tokens.service';
import { PasswordResetTokenEntity } from './reset/password-reset-token.entity';
import { PasswordResetService } from './reset/password-reset.service';

@Module({
  imports: [
    ConfigModule,
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET', 'secret'),
        signOptions: {
          expiresIn: config.get<string>('JWT_EXPIRES_IN', '1d'),
        },
      }),
    }),
    TypeOrmModule.forFeature([RefreshTokenEntity, PasswordResetTokenEntity]),
  ],
  providers: [AuthService, JwtStrategy, AuthTokensService, PasswordResetService],
  exports: [AuthService, AuthTokensService, PasswordResetService, PassportModule, JwtModule, TypeOrmModule],
})
export class AuthModule {}


