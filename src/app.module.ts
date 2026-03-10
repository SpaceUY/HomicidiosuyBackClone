import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HomicidesModule } from './modules/homicides/homicides.module';
import { ScraperModule } from './modules/scraper/scraper.module';
import { HomicidePointsModule } from './modules/homicide-points/homicide-points.module';
import { DataStoreModule } from './modules/data-store/data-store.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CacheModule.register({
      isGlobal: true,
      ttl: 300000, // 5 minutes default
    }),
    HomicidesModule,
    ScraperModule,
    HomicidePointsModule,
    DataStoreModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
