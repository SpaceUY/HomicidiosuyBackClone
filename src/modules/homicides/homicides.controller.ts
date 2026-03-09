import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { HomicidesService } from './homicides.service';
import {
  HomicideData,
  HistoricalData,
  GeoJsonData,
  CounterResponse,
} from './interfaces/homicide-data.interface';
import { UnifiedIncident } from './interfaces/unified-incident.interface';

@Controller('homicides')
export class HomicidesController {
  constructor(private readonly homicidesService: HomicidesService) {}

  @Get('incidents')
  async getMergedIncidents(): Promise<UnifiedIncident[]> {
    return this.homicidesService.getMergedIncidents();
  }

  @Get('current')
  async getCurrentData(): Promise<HomicideData> {
    return this.homicidesService.getCurrentData();
  }

  @Get('historical/:year')
  async getHistoricalData(
    @Param('year', ParseIntPipe) year: number,
  ): Promise<HistoricalData> {
    return this.homicidesService.getHistoricalData(year);
  }

  @Get('geo/departments')
  async getDepartmentBoundaries(): Promise<GeoJsonData> {
    return this.homicidesService.getDepartmentBoundaries();
  }

  @Get('geo/barrios')
  async getMontevideoBarrios(): Promise<GeoJsonData> {
    return this.homicidesService.getMontevideoBarrios();
  }

  @Get('counter')
  async incrementCounter(): Promise<CounterResponse> {
    return this.homicidesService.incrementCounter();
  }
}
