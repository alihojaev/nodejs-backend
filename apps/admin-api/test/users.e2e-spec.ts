import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AdminApiModule } from '../src/admin-api.module';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserEntity } from '@core/users/user.entity';
import { RoleEntity } from '@core/users/role.entity';

describe('Users e2e', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let usersRepo: Repository<UserEntity>;
  let rolesRepo: Repository<RoleEntity>;
  let adminToken = '';

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AdminApiModule] }).compile();
    app = mod.createNestApplication();
    await app.init();
    dataSource = app.get(DataSource);
    usersRepo = dataSource.getRepository(UserEntity);
    rolesRepo = dataSource.getRepository(RoleEntity);
    // seed admin
    let adminRole = await rolesRepo.findOne({ where: { name: 'admin' } });
    if (!adminRole) adminRole = await rolesRepo.save(rolesRepo.create({ name: 'admin' }));
    const username = 'seedadmin';
    let admin = await usersRepo.findOne({ where: { username }, relations: ['roles'] });
    if (!admin) admin = await usersRepo.save(usersRepo.create({ username, passwordHash: await bcrypt.hash('123', 4), isActive: true, roles: [adminRole] }));
    const login = await request(app.getHttpServer()).post('/auth/login').send({ username, password: '123' }).expect(201);
    adminToken = login.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /users/current should return 401 without token', async () => {
    await request(app.getHttpServer()).get('/users/current').expect(401);
  });

  it('POST /users should create user', async () => {
    const res = await request(app.getHttpServer())
      .post('/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ username: 'newuser', password: '123', roles: ['admin'] })
      .expect(201);
    expect(res.body.id).toBeDefined();
  });

  it('POST /users/:id/roles should update roles', async () => {
    const user = await usersRepo.findOne({ where: { username: 'newuser' } });
    await request(app.getHttpServer())
      .post(`/users/${user!.id}/roles`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ roles: [] })
      .expect(201);
  });
});


