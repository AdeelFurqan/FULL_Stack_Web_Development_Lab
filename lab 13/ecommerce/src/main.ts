import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/http-exception.filter';
import { RequestTimingInterceptor } from './common/request-timing.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.enableShutdownHooks(); // close the database pool when Docker stops the container
  app.useGlobalFilters(new HttpExceptionFilter()); // 7. Exception filter
  app.useGlobalInterceptors(new RequestTimingInterceptor()); // 3. Interceptor
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`API running at http://localhost:${port}`);
}
bootstrap();
