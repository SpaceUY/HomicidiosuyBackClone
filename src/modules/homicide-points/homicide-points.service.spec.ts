import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { NotFoundException } from '@nestjs/common';
import { HomicidePointsService } from './homicide-points.service';
import { HomicidePoint } from './interfaces/homicide-point.interface';
import { CreateHomicidePointDto, Gender, Weapon } from './dto/create-homicide-point.dto';

jest.mock('fs/promises');
import * as fs from 'fs/promises';

const mockReadFile = fs.readFile as jest.Mock;
const mockWriteFile = fs.writeFile as jest.Mock;
const mockMkdir = fs.mkdir as jest.Mock;

const mockPoint: HomicidePoint = {
  id: 'test-uuid-1',
  department: 'Montevideo',
  address: 'Av. 18 de Julio 1234',
  date: '15/03/2026',
  gender: Gender.HOMBRE,
  age: 35,
  weapon: Weapon.ARMA_DE_FUEGO,
  lat: -34.9011,
  lng: -56.1645,
  createdAt: '2026-03-15T12:00:00.000Z',
};

const mockCreateDto: CreateHomicidePointDto = {
  department: 'Montevideo',
  address: 'Av. 18 de Julio 1234',
  date: '15/03/2026',
  gender: Gender.HOMBRE,
  age: 35,
  weapon: Weapon.ARMA_DE_FUEGO,
  lat: -34.9011,
  lng: -56.1645,
};

describe('HomicidePointsService', () => {
  let service: HomicidePointsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HomicidePointsService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('./data/homicide-points.json'),
          },
        },
      ],
    }).compile();

    service = module.get<HomicidePointsService>(HomicidePointsService);
    mockMkdir.mockResolvedValue(undefined);
    mockWriteFile.mockResolvedValue(undefined);
  });

  afterEach(() => jest.clearAllMocks());

  describe('findAll', () => {
    it('returns empty array when file is missing', async () => {
      mockReadFile.mockRejectedValue(new Error('ENOENT'));
      expect(await service.findAll()).toEqual([]);
    });

    it('returns stored data when file has content', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([mockPoint]));
      expect(await service.findAll()).toEqual([mockPoint]);
    });
  });

  describe('findOne', () => {
    it('returns the point when found', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([mockPoint]));
      expect(await service.findOne('test-uuid-1')).toEqual(mockPoint);
    });

    it('throws NotFoundException when id not found', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([mockPoint]));
      await expect(service.findOne('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('adds item with generated id and createdAt', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([]));
      const result = await service.create(mockCreateDto);
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
      expect(result.department).toBe(mockCreateDto.department);
      expect(mockWriteFile).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('modifies and returns the existing item', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([mockPoint]));
      const result = await service.update('test-uuid-1', { age: 40 });
      expect(result.age).toBe(40);
      expect(result.id).toBe('test-uuid-1');
      expect(mockWriteFile).toHaveBeenCalled();
    });

    it('throws NotFoundException when id not found', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([mockPoint]));
      await expect(service.update('non-existent', { age: 40 })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deletes the item and writes updated list', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([mockPoint]));
      await service.remove('test-uuid-1');
      const written = JSON.parse(mockWriteFile.mock.calls[0][1] as string) as HomicidePoint[];
      expect(written).toHaveLength(0);
    });

    it('throws NotFoundException when id not found', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([mockPoint]));
      await expect(service.remove('non-existent')).rejects.toThrow(NotFoundException);
    });
  });
});
