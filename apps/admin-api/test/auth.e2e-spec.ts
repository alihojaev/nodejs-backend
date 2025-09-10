import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AdminApiModule } from '../src/admin-api.module';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserEntity } from '@core/users/user.entity';
import { RoleEntity } from '@core/users/role.entity';

describe('Auth e2e', () => {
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
    // seed admin user
    let adminRole = await rolesRepo.findOne({ where: { name: 'admin' } });
    if (!adminRole) {
      adminRole = await rolesRepo.save(rolesRepo.create({ name: 'admin' }));
    }
    const username = 'testadmin';
    let admin = await usersRepo.findOne({ where: { username }, relations: ['roles'] });
    if (!admin) {
      admin = usersRepo.create({ username, passwordHash: await bcrypt.hash('123', 4), isActive: true, roles: [adminRole] });
      await usersRepo.save(admin);
    }
    const res = await request(app.getHttpServer()).post('/auth/login').send({ username, password: '123' }).expect(201);
    adminToken = res.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('login should fail with 401 for unknown user', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'unknown', password: '123' })
      .expect(401);
  });

  it('login should return access and refresh tokens', async () => {
    const res = await request(app.getHttpServer()).post('/auth/login').send({ username: 'testadmin', password: '123' }).expect(201);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
  });

  it('refresh should rotate refresh token', async () => {
    const login = await request(app.getHttpServer()).post('/auth/login').send({ username: 'testadmin', password: '123' }).expect(201);
    const refresh = login.body.refreshToken;
    await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ refreshToken: refresh })
      .expect(201);
  });
});


