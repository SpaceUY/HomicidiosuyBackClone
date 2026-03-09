import {
  Injectable,
  Logger,
  HttpException,
  HttpStatus,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import * as fs from 'fs/promises';
import * as path from 'path';
import {
  HomicideData,
  HistoricalData,
  GeoJsonData,
} from '../homicides/interfaces/homicide-data.interface';
import { UpdateIncidentDto } from './dto/update-incident.dto';
import { UpdateGeoFeatureDto } from './dto/update-geojson-feature.dto';

export const KNOWN_DATASETS = [
  'current',
  'historical-2025',
  'departments',
  'barrios',
] as const;

export type DatasetKey = (typeof KNOWN_DATASETS)[number];

@Injectable()
export class DataStoreService {
  private readonly logger = new Logger(DataStoreService.name);
  private readonly dataDir: string;
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.dataDir = this.configService.get<string>(
      'DATA_DIR',
      path.join(process.cwd(), 'data'),
    );
    this.baseUrl = this.configService.get<string>(
      'HOMICIDIOS_API_URL',
      'https://homicidiosuy.com',
    );
  }

  private resolveFilename(dataset: string): string {
    if (dataset === 'current') return 'data.json';
    if (dataset === 'departments') return 'uruguay.json';
    if (dataset === 'barrios') return 'montevideo_barrios.json';
    const yearMatch = /^historical-(\d{4})$/.exec(dataset);
    if (yearMatch) return `data_${yearMatch[1]}.json`;
    throw new BadRequestException(`Unknown dataset: "${dataset}"`);
  }

  private resolveExternalPath(dataset: string): string {
    if (dataset === 'current') return '/data.json';
    if (dataset === 'departments') return '/uruguay.json';
    if (dataset === 'barrios') return '/montevideo_barrios.json';
    const yearMatch = /^historical-(\d{4})$/.exec(dataset);
    if (yearMatch) return `/data_${yearMatch[1]}.json`;
    throw new BadRequestException(`Unknown dataset: "${dataset}"`);
  }

  private filePath(dataset: string): string {
    return path.join(this.dataDir, this.resolveFilename(dataset));
  }

  async has(dataset: string): Promise<boolean> {
    try {
      await fs.access(this.filePath(dataset));
      return true;
    } catch {
      return false;
    }
  }

  async read<T>(dataset: string): Promise<T> {
    try {
      const content = await fs.readFile(this.filePath(dataset), 'utf-8');
      return JSON.parse(content) as T;
    } catch {
      throw new NotFoundException(
        `Local file for dataset "${dataset}" not found. Run POST /data-store/sync first.`,
      );
    }
  }

  private async write(dataset: string, data: unknown): Promise<void> {
    await fs.mkdir(this.dataDir, { recursive: true });
    await fs.writeFile(
      this.filePath(dataset),
      JSON.stringify(data, null, 2),
      'utf-8',
    );
  }

  async syncAll(): Promise<Record<string, 'ok' | 'error'>> {
    const results: Record<string, 'ok' | 'error'> = {};
    for (const dataset of KNOWN_DATASETS) {
      try {
        await this.syncOne(dataset);
        results[dataset] = 'ok';
      } catch {
        results[dataset] = 'error';
      }
    }
    return results;
  }

  async syncOne(dataset: string): Promise<void> {
    const externalPath = this.resolveExternalPath(dataset);
    try {
      const { data } = await firstValueFrom(
        this.httpService.get<unknown>(`${this.baseUrl}${externalPath}`),
      );
      await this.write(dataset, data);
      this.logger.log(`Synced dataset "${dataset}"`);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      const axiosError = error as AxiosError;
      this.logger.error(`Failed to sync "${dataset}"`, axiosError.message);
      throw new HttpException(
        `Failed to sync dataset "${dataset}" from external API`,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async updateIncident(
    dataset: string,
    id: number,
    patch: UpdateIncidentDto,
  ): Promise<void> {
    const data = await this.read<HomicideData | HistoricalData>(dataset);
    const index = data.incidents.findIndex((i) => i.id === id);
    if (index === -1) {
      throw new NotFoundException(`Incident with id ${id} not found in "${dataset}"`);
    }
    data.incidents[index] = { ...data.incidents[index], ...patch };
    await this.write(dataset, data);
  }

  async deleteIncident(dataset: string, id: number): Promise<void> {
    const data = await this.read<HomicideData | HistoricalData>(dataset);
    const index = data.incidents.findIndex((i) => i.id === id);
    if (index === -1) {
      throw new NotFoundException(`Incident with id ${id} not found in "${dataset}"`);
    }
    data.incidents.splice(index, 1);
    await this.write(dataset, data);
  }

  async updateFeature(
    dataset: string,
    index: number,
    patch: UpdateGeoFeatureDto,
  ): Promise<void> {
    const data = await this.read<GeoJsonData>(dataset);
    if (index < 0 || index >= data.features.length) {
      throw new NotFoundException(
        `Feature at index ${index} not found in "${dataset}"`,
      );
    }
    const feature = data.features[index];
    if (patch.properties !== undefined) {
      feature.properties = { ...feature.properties, ...patch.properties };
    }
    if (patch.geometry !== undefined) {
      feature.geometry = patch.geometry;
    }
    await this.write(dataset, data);
  }
}
