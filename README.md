# NodeJS Backend (NestJS Monorepo)

Admin API (NestJS + TypeORM/PostgreSQL) 

## Демо
- https://node.code-lab.pro/docs#/

## Стек
- NestJS (monorepo, app: `admin-api`, lib: `core`)
- TypeORM + PostgreSQL 
- Auth: JWT + refresh-токены, роли/permissions, guards
- RSQL-фильтрация (QueryBuilder adapter)
- E2E tests (Jest + Supertest)

## Быстрый старт 
1) Требуется Node 20/22 и npm >= 10.
2) Установить зависимости:
```bash
npm ci
```
3) Настроить переменные окружения в `apps/admin-api/.env` (пример):
```env
PORT=3005
DB_HOST=localhost
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=postgres
DB_SSL=false
DB_SYNC=true
JWT_SECRET=secret
```
4) Запуск dev:
```bash
npm run start:admin:dev
```

## Скрипты
- `npm run start:admin` — старт `admin-api`
- `npm run start:admin:dev` — старт с watch
- `npm run build:admin` — сборка `admin-api`
- `npm run test:e2e` — e2e тесты

## Модули
- `auth`: `POST /auth/login`, `POST /auth/refresh`
- `users`: `GET /users/current`, `POST /users`, `POST /users/{id}/roles`
- `roles`: `GET /roles`, `POST /roles`, `PUT /roles/{id}/permissions`, `DELETE /roles/{id}`
- `example`: CRUD `/api/example` + RSQL `?query=...`
- `password`: `POST /password/request`, `POST /password/reset`

## Тесты
```bash
npm run test:e2e
```
