import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  /* Allow the Next.js dev server to POST JSON */
  app.enableCors({
    origin: configService.get<string>('FRONTEND_ORIGIN', 'http://localhost:3000'),
    credentials: false,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  });

  /* Versionless REST grouping */
  app.setGlobalPrefix('api');

  /*
   * DTO validation: strip extras, coerce JSON primitives, expose readable 400 responses.
   */
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = Number(configService.get<string>('PORT', '3333')) || 3333;
  await app.listen(port);

  console.log(`API listening on http://localhost:${port}/api`);
}

bootstrap();
