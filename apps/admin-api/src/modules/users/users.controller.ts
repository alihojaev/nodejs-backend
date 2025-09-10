import { Body, Controller, Get, Post, Req, UseGuards, Param } from '@nestjs/common';
import { UsersService } from '@core/users/users.service';
import { AuthGuard } from '@nestjs/passport';
import { Roles, RolesGuard } from '@core/auth';
import { IsOptional, IsString, MinLength } from 'class-validator';
import * as bcrypt from 'bcrypt';
 

export class CreateUserDto {
  @IsString()
  username!: string;

  @IsString()
  @MinLength(3)
  password!: string;

  @IsOptional()
  roles?: string[];
}

@Controller('users')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('current')
  current(@Req() req: any) {
    return req.user;
  }

  @Post()
  @Roles('admin')
  async create(@Body() dto: CreateUserDto) {
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.usersService.createUser({ username: dto.username, passwordHash, roleNames: dto.roles });
    return { id: created.id } as any;
  }

  @Post(':id/roles')
  @Roles('admin')
  updateRoles(@Param('id') id: string, @Body('roles') roles: string[]) {
    return this.usersService.setUserRoles(id, roles ?? []);
  }
}


