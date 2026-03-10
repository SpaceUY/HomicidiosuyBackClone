import {
  Injectable,
  Logger,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';
import { HomicidePoint } from './interfaces/homicide-point.interface';
import { CreateHomicidePointDto } from './dto/create-homicide-point.dto';
import { UpdateHomicidePointDto } from './dto/update-homicide-point.dto';

@Injectable()
export class HomicidePointsService {
  private readonly logger = new Logger(HomicidePointsService.name);
  private readonly dataPath: string;

  constructor(private readonly configService: ConfigService) {
    this.dataPath = this.configService.get<string>(
      'HOMICIDE_POINTS_DATA_PATH',
      './data/homicide-points.json',
    );
  }

  async readFile(): Promise<HomicidePoint[]> {
    try {
      const content = await fs.readFile(this.dataPath, 'utf-8');
      return JSON.parse(content) as HomicidePoint[];
    } catch {
      return [];
    }
  }

  async writeFile(data: HomicidePoint[]): Promise<void> {
    try {
      await fs.mkdir(path.dirname(this.dataPath), { recursive: true });
      await fs.writeFile(this.dataPath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      this.logger.error('Failed to write data file', (error as Error).message);
      throw new HttpException('Failed to persist data', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async findAll(): Promise<HomicidePoint[]> {
    this.logger.debug('Fetching all homicide points');
    return this.readFile();
  }

  async findOne(id: string): Promise<HomicidePoint> {
    const points = await this.readFile();
    const point = points.find((p) => p.id === id);
    if (!point) {
      throw new NotFoundException(`Homicide point with id ${id} not found`);
    }
    return point;
  }

  async create(dto: CreateHomicidePointDto): Promise<HomicidePoint> {
    const points = await this.readFile();
    const newPoint: HomicidePoint = {
      ...dto,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    points.push(newPoint);
    await this.writeFile(points);
    this.logger.debug(`Created homicide point ${newPoint.id}`);
    return newPoint;
  }

  async update(id: string, dto: UpdateHomicidePointDto): Promise<HomicidePoint> {
    const points = await this.readFile();
    const index = points.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new NotFoundException(`Homicide point with id ${id} not found`);
    }
    points[index] = { ...points[index], ...dto };
    await this.writeFile(points);
    this.logger.debug(`Updated homicide point ${id}`);
    return points[index];
  }

  async remove(id: string): Promise<void> {
    const points = await this.readFile();
    const index = points.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new NotFoundException(`Homicide point with id ${id} not found`);
    }
    points.splice(index, 1);
    await this.writeFile(points);
    this.logger.debug(`Removed homicide point ${id}`);
  }
}
