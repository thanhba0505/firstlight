import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import express, { Express, Request, Response } from 'express';
import { AppModule } from './app.module';
import { APP_VERSION } from './common/version';

export function configureApp(app: INestApplication): void {
  app.use(cookieParser());
  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const defaultOrigins = [
    'http://localhost:7100',
    'http://127.0.0.1:7100',
    'https://firstlight-client.vercel.app',
    'https://firstlight-app.vercel.app',
    'https://central-gateway-client.vercel.app',
    'https://prism-firstlight.vercel.app',
    'https://prism-gateway-one.vercel.app',
  ];

  const rawOrigins = process.env.CORS_ORIGINS ?? process.env.CORS_ORIGIN ?? '';
  const configuredOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  const allowedOrigins = Array.from(new Set([...defaultOrigins, ...configuredOrigins]));

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  if (process.env.NODE_ENV !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Firstlight API')
      .setDescription('Ambient Zen personal startpage sync, SSO, and cached weather API')
      .setVersion(APP_VERSION)
      .addCookieAuth('firstlight_session')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    const swaggerUiCdn = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.18.2';
    SwaggerModule.setup('api/docs', app, document, {
      customSiteTitle: 'Firstlight API Docs',
      ...(process.env.VERCEL
        ? {
            customCssUrl: `${swaggerUiCdn}/swagger-ui.css`,
            customJs: [
              `${swaggerUiCdn}/swagger-ui-bundle.js`,
              `${swaggerUiCdn}/swagger-ui-standalone-preset.js`,
            ],
            customfavIcon: `${swaggerUiCdn}/favicon-32x32.png`,
          }
        : {}),
    });
  }
}

let cachedServer: Express | null = null;

async function bootstrapServerless(): Promise<Express> {
  if (!cachedServer) {
    const expressApp = express();
    const app = await NestFactory.create(AppModule, new ExpressAdapter(expressApp));
    configureApp(app);
    await app.init();
    cachedServer = expressApp;
  }
  return cachedServer;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const server = await bootstrapServerless();
  server(req, res);
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const port = Number.parseInt(process.env.PORT ?? '7101', 10);
  await app.listen(port);
  console.log(`Firstlight API v${APP_VERSION} running on http://localhost:${port}/api/v1`);
}

if (!process.env.VERCEL) {
  void bootstrap();
}
