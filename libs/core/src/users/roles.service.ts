import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { RoleEntity } from './role.entity';
import { PermissionEntity } from '../permissions/permission.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly rolesRepo: Repository<RoleEntity>,
    @InjectRepository(PermissionEntity)
    private readonly permsRepo: Repository<PermissionEntity>,
  ) {}

  list() {
    return this.rolesRepo.find({ relations: ['permissions'] });
  }

  async create(name: string, permissionNames: string[] = []) {
    const role = this.rolesRepo.create({ name });
    if (permissionNames.length) {
      const perms = await this.permsRepo.find({ where: { name: In(permissionNames) } });
      (role as any).permissions = perms;
    }
    return this.rolesRepo.save(role);
  }

  async remove(roleId: string) {
    await this.rolesRepo.delete({ id: roleId } as any);
    return true;
  }

  async setPermissions(roleId: string, permissionNames: string[]) {
    const role = await this.rolesRepo.findOne({ where: { id: roleId } as any, relations: ['permissions'] });
    if (!role) return null;
    const perms = permissionNames.length ? await this.permsRepo.find({ where: { name: In(permissionNames) } }) : [];
    role.permissions = perms;
    return this.rolesRepo.save(role);
  }

  async addPermissions(roleId: string, permissionNames: string[]) {
    const role = await this.rolesRepo.findOne({ where: { id: roleId } as any, relations: ['permissions'] });
    if (!role) return null;
    const add = permissionNames.length ? await this.permsRepo.find({ where: { name: In(permissionNames) } }) : [];
    const map = new Map((role.permissions || []).map((p) => [p.id, p]));
    add.forEach((p) => map.set(p.id, p));
    role.permissions = Array.from(map.values());
    return this.rolesRepo.save(role);
  }

  async removePermissions(roleId: string, permissionNames: string[]) {
    const role = await this.rolesRepo.findOne({ where: { id: roleId } as any, relations: ['permissions'] });
    if (!role) return null;
    const toRemove = permissionNames.length ? await this.permsRepo.find({ where: { name: In(permissionNames) } }) : [];
    const removeIds = new Set(toRemove.map((p) => p.id));
    role.permissions = (role.permissions || []).filter((p) => !removeIds.has(p.id));
    return this.rolesRepo.save(role);
  }
}


