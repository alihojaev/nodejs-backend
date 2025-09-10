import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { HAS_PERMISSION_KEY } from './has-permission.decorator';
import { HAS_ACCESS_KEY } from './has-access.decorator';
import { AccessType } from './access-type.enum';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permissionPrefix = this.reflector.getAllAndOverride<string>(HAS_PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const access = this.reflector.getAllAndOverride<AccessType>(HAS_ACCESS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!permissionPrefix) return true;
    const request = context.switchToHttp().getRequest();
    const perms: string[] = request.user?.permissions ?? [];
    const roles: string[] = request.user?.roles?.map((r: any) => r.name) ?? [];
    if (roles.includes('admin')) return true;
    if (!access) {
      return (
        perms.includes(`${permissionPrefix}_READ`) ||
        perms.includes(`${permissionPrefix}_CREATE`) ||
        perms.includes(`${permissionPrefix}_UPDATE`) ||
        perms.includes(`${permissionPrefix}_DELETE`)
      );
    }
    return perms.includes(`${permissionPrefix}_${access}`);
  }
}


