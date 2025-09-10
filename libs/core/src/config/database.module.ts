import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UserEntity } from '../users/user.entity';
import { RoleEntity } from '../users/role.entity';
import { PermissionEntity } from '../permissions/permission.entity';
import { RefreshTokenEntity } from '../auth/tokens/refresh-token.entity';
import { PasswordResetTokenEntity } from '../auth/reset/password-reset-token.entity';
import { ExampleDictEntity } from '../example/example.entity';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: Number(config.get('DB_PORT', 5432)),
        username: config.get('DB_USER', 'postgres'),
        password: config.get('DB_PASSWORD', ''),
        database: config.get('DB_NAME', 'app'),
        entities: [
          UserEntity,
          RoleEntity,
          PermissionEntity,
          RefreshTokenEntity,
          PasswordResetTokenEntity,
          ExampleDictEntity,
        ],
        synchronize: (config.get('DB_SYNC', 'false') === 'true'),
        logging: ['error', 'warn'],
        ssl: config.get('DB_SSL', 'false') === 'true' ? { rejectUnauthorized: false } : undefined,
      }),
    }),
  ],
})
export class DatabaseModule {}


