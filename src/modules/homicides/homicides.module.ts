import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { HomicidesController } from './homicides.controller';
import { HomicidesService } from './homicides.service';
import { DataStoreModule } from '../data-store/data-store.module';

@Module({
  imports: [HttpModule, DataStoreModule],
  controllers: [HomicidesController],
  providers: [HomicidesService],
  exports: [HomicidesService],
})
export class HomicidesModule {}
