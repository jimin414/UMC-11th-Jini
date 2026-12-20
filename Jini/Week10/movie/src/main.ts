
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

import { HttpExceptionFilter } from './filter/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = new DocumentBuilder()
  .setTitle('영화 평점 서비스 API')
  .setDescription(
    'UMC 11기 백엔드 워크북에서 만든 회원/평점/즐겨찾기 API 문서입니다.',
  )
  .setVersion('v1')
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    },
    'bearerAuth',
  )
  .build();

const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('swagger-ui', app, document);

  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://localhost:3001',
      'https://umc-11th-jini.vercel.app',
    ],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
