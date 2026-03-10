import { Module } from '@nestjs/common';
import { HomicidePointsController } from './homicide-points.controller';
import { HomicidePointsService } from './homicide-points.service';

@Module({
  controllers: [HomicidePointsController],
  providers: [HomicidePointsService],
  exports: [HomicidePointsService],
})
export class HomicidePointsModule {}
