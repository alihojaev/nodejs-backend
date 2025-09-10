import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AdminApiModule } from '../src/admin-api.module';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserEntity } from '@core/users/user.entity';
import { RoleEntity } from '@core/users/role.entity';

describe('Roles e2e', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let adminToken = '';

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AdminApiModule] }).compile();
    app = mod.createNestApplication();
    await app.init();
    dataSource = app.get(DataSource);
    const usersRepo = dataSource.getRepository(UserEntity);
    const rolesRepo = dataSource.getRepository(RoleEntity);
    let adminRole = await rolesRepo.findOne({ where: { name: 'admin' } });
    if (!adminRole) adminRole = await rolesRepo.save(rolesRepo.create({ name: 'admin' }));
    const username = 'rolesadmin';
    let admin = await usersRepo.findOne({ where: { username }, relations: ['roles'] });
    if (!admin) admin = await usersRepo.save(usersRepo.create({ username, passwordHash: await bcrypt.hash('123', 4), isActive: true, roles: [adminRole] }));
    const login = await request(app.getHttpServer()).post('/auth/login').send({ username, password: '123' }).expect(201);
    adminToken = login.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /roles should return 401 without token', async () => {
    await request(app.getHttpServer()).get('/roles').expect(401);
  });

  it('POST /roles should create role with permissions', async () => {
    const res = await request(app.getHttpServer())
      .post('/roles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'manager', permissions: ['EXAMPLE'] })
      .expect(201);
    expect(res.body.id).toBeDefined();
    const id = res.body.id;
    await request(app.getHttpServer())
      .put(`/roles/${id}/permissions`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ names: ['EXAMPLE'] })
      .expect(200);
    await request(app.getHttpServer())
      .delete(`/roles/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });
});


