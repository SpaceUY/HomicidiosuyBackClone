import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { HomicidesController } from './homicides.controller';
import { HomicidesService } from './homicides.service';

@Module({
  imports: [HttpModule],
  controllers: [HomicidesController],
  providers: [HomicidesService],
  exports: [HomicidesService],
})
export class HomicidesModule {}
