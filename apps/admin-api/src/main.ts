import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AdminApiModule } from './admin-api.module';
import { TypeOrmExceptionFilter } from '@core/exceptions/typeorm-exception.filter';
import { correlationMiddleware } from '@core/common/logging/correlation.middleware';
import { LoggingInterceptor } from '@core/common/logging/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AdminApiModule);
  app.use(correlationMiddleware);
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new TypeOrmExceptionFilter());
  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port);
}
bootstrap();
