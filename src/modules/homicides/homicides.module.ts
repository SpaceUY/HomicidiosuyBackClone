import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { HomicidesController } from './homicides.controller';
import { HomicidesService } from './homicides.service';
import { DataStoreModule } from '../data-store/data-store.module';
import { HomicidePointsModule } from '../homicide-points/homicide-points.module';

@Module({
  imports: [HttpModule, DataStoreModule, HomicidePointsModule],
  controllers: [HomicidesController],
  providers: [HomicidesService],
  exports: [HomicidesService],
})
export class HomicidesModule {}
