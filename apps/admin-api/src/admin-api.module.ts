import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AdminApiService } from './admin-api.service';
import { DatabaseModule } from '@core/config/database.module';
import { UsersModule } from '@core/users/users.module';
import { RolesModule } from '@core/users/roles.module';
import { AuthModule } from '@core/auth/auth.module';
import { ExampleModule } from '@core/example/example.module';
import { AuthController } from './modules/auth/auth.controller';
import { UsersController } from './modules/users/users.controller';
import { RolesAdminController } from './modules/roles/roles.controller';
import { PasswordController } from './modules/password/password.controller';
import { ExampleController } from './modules/example/example.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['apps/admin-api/.env', 'apps/admin-api/.env.local', '.env', '.env.local'],
    }),
    DatabaseModule,
    UsersModule,
    RolesModule,
    AuthModule,
    ExampleModule,
  ],
  controllers: [AuthController, UsersController, RolesAdminController, PasswordController, ExampleController],
  providers: [AdminApiService],
})
export class AdminApiModule {}
