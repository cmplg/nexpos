// file: apps/api/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // PENTING: Baris di bawah ini wajib ada agar Browser diizinkan memanggil API
  app.enableCors({
    origin: '*', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(3000);
  console.log('✅ Backend NexPOS ON: http://localhost:3000');
}
bootstrap();