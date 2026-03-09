import { Injectable, Inject, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { firstValueFrom } from 'rxjs';
import {
  HomicideData,
  HistoricalData,
  GeoJsonData,
  CounterResponse,
} from './interfaces/homicide-data.interface';
import { DataStoreService } from '../data-store/data-store.service';

@Injectable()
export class HomicidesService {
  private readonly logger = new Logger(HomicidesService.name);
  private readonly baseUrl: string;
  private readonly cacheTtl: number;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly dataStoreService: DataStoreService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {
    this.baseUrl = this.configService.get<string>(
      'HOMICIDIOS_API_URL',
      'https://homicidiosuy.com',
    );
    this.cacheTtl = this.configService.get<number>('CACHE_TTL', 300000);
  }

  async getCurrentData(): Promise<HomicideData> {
    if (await this.dataStoreService.has('current')) {
      this.logger.debug('Serving current data from local file');
      return this.dataStoreService.read<HomicideData>('current');
    }

    const cacheKey = 'homicide-data-current';
    const cached = await this.cacheManager.get<HomicideData>(cacheKey);
    if (cached) {
      this.logger.debug('Returning cached current data');
      return cached;
    }

    this.logger.debug('Fetching current data from external API');
    const { data } = await firstValueFrom(
      this.httpService.get<HomicideData>(
        `${this.baseUrl}/data.json?t=${Date.now()}`,
      ),
    );

    await this.cacheManager.set(cacheKey, data, this.cacheTtl);
    return data;
  }

  async getHistoricalData(year: number): Promise<HistoricalData> {
    const dataset = `historical-${year}`;

    if (await this.dataStoreService.has(dataset)) {
      this.logger.debug(`Serving historical ${year} data from local file`);
      return this.dataStoreService.read<HistoricalData>(dataset);
    }

    const cacheKey = `homicide-data-${year}`;
    const cached = await this.cacheManager.get<HistoricalData>(cacheKey);
    if (cached) {
      this.logger.debug(`Returning cached data for year ${year}`);
      return cached;
    }

    this.logger.debug(`Fetching historical data for year ${year}`);
    const { data } = await firstValueFrom(
      this.httpService.get<HistoricalData>(
        `${this.baseUrl}/data_${year}.json?t=${Date.now()}`,
      ),
    );

    await this.cacheManager.set(cacheKey, data, this.cacheTtl);
    return data;
  }

  async getDepartmentBoundaries(): Promise<GeoJsonData> {
    if (await this.dataStoreService.has('departments')) {
      this.logger.debug('Serving departments data from local file');
      return this.dataStoreService.read<GeoJsonData>('departments');
    }

    const cacheKey = 'geo-departments';
    const cached = await this.cacheManager.get<GeoJsonData>(cacheKey);
    if (cached) return cached;

    const { data } = await firstValueFrom(
      this.httpService.get<GeoJsonData>(`${this.baseUrl}/uruguay.json`),
    );

    await this.cacheManager.set(cacheKey, data, this.cacheTtl * 12);
    return data;
  }

  async getMontevideoBarrios(): Promise<GeoJsonData> {
    if (await this.dataStoreService.has('barrios')) {
      this.logger.debug('Serving barrios data from local file');
      return this.dataStoreService.read<GeoJsonData>('barrios');
    }

    const cacheKey = 'geo-barrios';
    const cached = await this.cacheManager.get<GeoJsonData>(cacheKey);
    if (cached) return cached;

    const { data } = await firstValueFrom(
      this.httpService.get<GeoJsonData>(
        `${this.baseUrl}/montevideo_barrios.json`,
      ),
    );

    await this.cacheManager.set(cacheKey, data, this.cacheTtl * 12);
    return data;
  }

  async incrementCounter(): Promise<CounterResponse> {
    const { data } = await firstValueFrom(
      this.httpService.get<CounterResponse>(
        `${this.baseUrl}/counter.php?action=add`,
      ),
    );
    return data;
  }
}
