import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AdminApiModule } from '../src/admin-api.module';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserEntity } from '@core/users/user.entity';
import { RoleEntity } from '@core/users/role.entity';
import { ExampleDictEntity } from '@core/example/example.entity';

describe('Example e2e', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let usersRepo: Repository<UserEntity>;
  let rolesRepo: Repository<RoleEntity>;
  let exampleRepo: Repository<ExampleDictEntity>;
  let adminToken = '';

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AdminApiModule] }).compile();
    app = mod.createNestApplication();
    await app.init();
    dataSource = app.get(DataSource);
    usersRepo = dataSource.getRepository(UserEntity);
    rolesRepo = dataSource.getRepository(RoleEntity);
    exampleRepo = dataSource.getRepository(ExampleDictEntity);
    // seed admin
    let adminRole = await rolesRepo.findOne({ where: { name: 'admin' } });
    if (!adminRole) adminRole = await rolesRepo.save(rolesRepo.create({ name: 'admin' }));
    const username = 'exampleadmin';
    let admin = await usersRepo.findOne({ where: { username }, relations: ['roles'] });
    if (!admin) admin = await usersRepo.save(usersRepo.create({ username, passwordHash: await bcrypt.hash('123', 4), isActive: true, roles: [adminRole] }));
    const login = await request(app.getHttpServer()).post('/auth/login').send({ username, password: '123' }).expect(201);
    adminToken = login.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/example should return 401 without token', async () => {
    await request(app.getHttpServer()).get('/api/example').expect(401);
  });

  it('CRUD example flow', async () => {
    // create
    const created = await request(app.getHttpServer())
      .post('/api/example')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Sample', description: 'text', amount: 10 })
      .expect(201);
    const id = created.body.id;
    // get
    await request(app.getHttpServer())
      .get(`/api/example/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    // update
    await request(app.getHttpServer())
      .put(`/api/example/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated', amount: 20 })
      .expect(200);
    // list with RSQL
    await request(app.getHttpServer())
      .get('/api/example?query=amount>=10&page=0&size=10')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    // delete
    await request(app.getHttpServer())
      .delete(`/api/example/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });
});


