import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UserEntity } from './user.entity';
import { RoleEntity } from './role.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
    @InjectRepository(RoleEntity)
    private readonly rolesRepository: Repository<RoleEntity>,
  ) {}

  async findByUsername(username: string): Promise<UserEntity | null> {
    return this.usersRepository.findOne({ where: { username }, relations: ['roles'] });
  }

  async createUser(params: { username: string; passwordHash: string; roleNames?: string[] }) {
    const roles = params.roleNames?.length
      ? await this.rolesRepository.find({ where: { name: In(params.roleNames) } })
      : [];
    const user = this.usersRepository.create({
      username: params.username,
      passwordHash: params.passwordHash,
      roles,
      isActive: true,
    });
    return this.usersRepository.save(user);
  }

  async setUserRoles(userId: string, roleNames: string[]) {
    const user = await this.usersRepository.findOne({ where: { id: userId } as any, relations: ['roles'] });
    if (!user) return null;
    const roles = roleNames.length ? await this.rolesRepository.find({ where: { name: In(roleNames) } }) : [];
    user.roles = roles;
    return this.usersRepository.save(user);
  }

  async addUserRoles(userId: string, roleNames: string[]) {
    const user = await this.usersRepository.findOne({ where: { id: userId } as any, relations: ['roles'] });
    if (!user) return null;
    const roles = roleNames.length ? await this.rolesRepository.find({ where: { name: In(roleNames) } }) : [];
    const map = new Map((user.roles || []).map((r) => [r.id, r]));
    roles.forEach((r) => map.set(r.id, r));
    user.roles = Array.from(map.values());
    return this.usersRepository.save(user);
  }

  async removeUserRoles(userId: string, roleNames: string[]) {
    const user = await this.usersRepository.findOne({ where: { id: userId } as any, relations: ['roles'] });
    if (!user) return null;
    const rolesToRemove = roleNames.length ? await this.rolesRepository.find({ where: { name: In(roleNames) } }) : [];
    const removeIds = new Set(rolesToRemove.map((r) => r.id));
    user.roles = (user.roles || []).filter((r) => !removeIds.has(r.id));
    return this.usersRepository.save(user);
  }
}


