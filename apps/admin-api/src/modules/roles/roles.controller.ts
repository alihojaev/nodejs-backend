import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles, RolesGuard } from '@core/auth';
import { RolesService } from '@core/users/roles.service';
import { IsArray, IsString, MinLength } from 'class-validator';
 

export class CreateRoleDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsArray()
  @IsString({ each: true })
  permissions?: string[];
}

export class PermissionNamesDto {
  @IsArray()
  @IsString({ each: true })
  names!: string[];
}

@Controller('roles')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class RolesAdminController {
  constructor(private readonly roles: RolesService) {}

  @Get()
  @Roles('admin')
  list() {
    return this.roles.list();
  }

  @Post()
  @Roles('admin')
  create(@Body() dto: CreateRoleDto) {
    return this.roles.create(dto.name, dto.permissions ?? []);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.roles.remove(id);
  }

  @Put(':id/permissions')
  @Roles('admin')
  updatePermissions(@Param('id') id: string, @Body() dto: PermissionNamesDto) {
    return this.roles.setPermissions(id, dto.names);
  }
}


