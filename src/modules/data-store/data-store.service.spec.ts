import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, BadRequestException, HttpException } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { AxiosResponse } from 'axios';
import { DataStoreService } from './data-store.service';

jest.mock('fs/promises');
import * as fs from 'fs/promises';

const mockFs = fs as jest.Mocked<typeof fs>;

const mockHttpService = { get: jest.fn() };
const mockConfigService = {
  get: jest.fn((key: string, defaultVal?: unknown) => {
    if (key === 'DATA_DIR') return '/mock/data';
    if (key === 'HOMICIDIOS_API_URL') return 'https://homicidiosuy.com';
    return defaultVal;
  }),
};

const mockIncident = {
  id: 1,
  lat: -34.9,
  lon: -56.1,
  dept: 'Montevideo',
  address: 'Test 123',
  date: '2025-01-01',
  desc: 'Test',
  gender: 'M',
  age: 30,
  weapon: 'Arma de fuego',
};

const mockHomicideData = {
  crimes: {},
  demographics: { men: 1, women: 0, minors: 0 },
  incidents: [mockIncident],
  lastUpdate: '2025-01-01',
};

const mockGeoData = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Montevideo' },
      geometry: { type: 'Polygon', coordinates: [[[0, 0]]] },
    },
  ],
};

describe('DataStoreService', () => {
  let service: DataStoreService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DataStoreService,
        { provide: HttpService, useValue: mockHttpService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<DataStoreService>(DataStoreService);
  });

  describe('has()', () => {
    it('returns true when the file exists', async () => {
      mockFs.access.mockResolvedValueOnce(undefined);
      expect(await service.has('current')).toBe(true);
    });

    it('returns false when the file does not exist', async () => {
      mockFs.access.mockRejectedValueOnce(new Error('ENOENT'));
      expect(await service.has('current')).toBe(false);
    });
  });

  describe('read()', () => {
    it('returns parsed JSON from disk', async () => {
      mockFs.readFile.mockResolvedValueOnce(
        JSON.stringify(mockHomicideData),
      );
      const result = await service.read('current');
      expect(result).toEqual(mockHomicideData);
    });

    it('throws NotFoundException when file is missing', async () => {
      mockFs.readFile.mockRejectedValueOnce(new Error('ENOENT'));
      await expect(service.read('current')).rejects.toThrow(NotFoundException);
    });
  });

  describe('syncAll()', () => {
    it('syncs all known datasets and returns results', async () => {
      mockFs.mkdir.mockResolvedValue(undefined);
      mockFs.writeFile.mockResolvedValue(undefined);
      mockHttpService.get.mockReturnValue(
        of({ data: mockHomicideData } as AxiosResponse),
      );

      const result = await service.syncAll();

      expect(result).toEqual({
        current: 'ok',
        'historical-2025': 'ok',
        departments: 'ok',
        barrios: 'ok',
      });
    });

    it('marks a dataset as error when external API fails', async () => {
      mockHttpService.get
        .mockReturnValueOnce(of({ data: mockHomicideData } as AxiosResponse))
        .mockReturnValueOnce(throwError(() => new Error('Network error')))
        .mockReturnValue(of({ data: mockGeoData } as AxiosResponse));
      mockFs.mkdir.mockResolvedValue(undefined);
      mockFs.writeFile.mockResolvedValue(undefined);

      const result = await service.syncAll();

      expect(result['current']).toBe('ok');
      expect(result['historical-2025']).toBe('error');
    });
  });

  describe('syncOne()', () => {
    it('fetches from external API and writes to disk', async () => {
      mockHttpService.get.mockReturnValue(
        of({ data: mockHomicideData } as AxiosResponse),
      );
      mockFs.mkdir.mockResolvedValue(undefined);
      mockFs.writeFile.mockResolvedValue(undefined);

      await service.syncOne('current');

      expect(mockFs.writeFile).toHaveBeenCalledWith(
        '/mock/data/data.json',
        JSON.stringify(mockHomicideData, null, 2),
        'utf-8',
      );
    });

    it('throws HttpException when external API fails', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => new Error('Network error')),
      );

      await expect(service.syncOne('current')).rejects.toThrow(HttpException);
    });

    it('throws BadRequestException for unknown dataset', async () => {
      await expect(service.syncOne('unknown')).rejects.toThrow(BadRequestException);
    });
  });

  describe('updateIncident()', () => {
    it('updates the matching incident and writes to disk', async () => {
      mockFs.readFile.mockResolvedValueOnce(
        JSON.stringify(mockHomicideData),
      );
      mockFs.mkdir.mockResolvedValue(undefined);
      mockFs.writeFile.mockResolvedValue(undefined);

      await service.updateIncident('current', 1, { dept: 'Canelones' });

      const written = JSON.parse(
        (mockFs.writeFile.mock.calls[0][1] as string),
      ) as typeof mockHomicideData;
      expect(written.incidents[0].dept).toBe('Canelones');
    });

    it('throws NotFoundException when incident id does not exist', async () => {
      mockFs.readFile.mockResolvedValueOnce(
        JSON.stringify(mockHomicideData),
      );

      await expect(
        service.updateIncident('current', 999, { dept: 'Canelones' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteIncident()', () => {
    it('removes the incident and writes to disk', async () => {
      mockFs.readFile.mockResolvedValueOnce(
        JSON.stringify(mockHomicideData),
      );
      mockFs.mkdir.mockResolvedValue(undefined);
      mockFs.writeFile.mockResolvedValue(undefined);

      await service.deleteIncident('current', 1);

      const written = JSON.parse(
        (mockFs.writeFile.mock.calls[0][1] as string),
      ) as typeof mockHomicideData;
      expect(written.incidents).toHaveLength(0);
    });

    it('throws NotFoundException when incident id does not exist', async () => {
      mockFs.readFile.mockResolvedValueOnce(
        JSON.stringify(mockHomicideData),
      );

      await expect(service.deleteIncident('current', 999)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateFeature()', () => {
    it('merges properties and writes to disk', async () => {
      mockFs.readFile.mockResolvedValueOnce(
        JSON.stringify(mockGeoData),
      );
      mockFs.mkdir.mockResolvedValue(undefined);
      mockFs.writeFile.mockResolvedValue(undefined);

      await service.updateFeature('departments', 0, {
        properties: { code: 'MVD' },
      });

      const written = JSON.parse(
        (mockFs.writeFile.mock.calls[0][1] as string),
      ) as typeof mockGeoData;
      expect(written.features[0].properties).toEqual({
        name: 'Montevideo',
        code: 'MVD',
      });
    });

    it('throws NotFoundException for out-of-range index', async () => {
      mockFs.readFile.mockResolvedValueOnce(
        JSON.stringify(mockGeoData),
      );

      await expect(
        service.updateFeature('departments', 99, { properties: {} }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
