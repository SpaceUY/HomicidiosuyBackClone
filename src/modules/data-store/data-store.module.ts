import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { DataStoreController } from './data-store.controller';
import { DataStoreService } from './data-store.service';

@Module({
  imports: [HttpModule],
  controllers: [DataStoreController],
  providers: [DataStoreService],
  exports: [DataStoreService],
})
export class DataStoreModule {}
