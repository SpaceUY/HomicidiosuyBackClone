import { Test, TestingModule } from '@nestjs/testing';
import { HomicidePointsController } from './homicide-points.controller';
import { HomicidePointsService } from './homicide-points.service';
import { HomicidePoint } from './interfaces/homicide-point.interface';
import { Gender, Weapon } from './dto/create-homicide-point.dto';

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

describe('HomicidePointsController', () => {
  let controller: HomicidePointsController;
  let service: jest.Mocked<HomicidePointsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HomicidePointsController],
      providers: [
        {
          provide: HomicidePointsService,
          useValue: {
            findAll: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<HomicidePointsController>(HomicidePointsController);
    service = module.get(HomicidePointsService);
  });

  it('findAll delegates to service', async () => {
    service.findAll.mockResolvedValue([mockPoint]);
    expect(await controller.findAll()).toEqual([mockPoint]);
  });

  it('findOne delegates to service', async () => {
    service.findOne.mockResolvedValue(mockPoint);
    expect(await controller.findOne('test-uuid-1')).toEqual(mockPoint);
    expect(service.findOne).toHaveBeenCalledWith('test-uuid-1');
  });

  it('create delegates to service', async () => {
    service.create.mockResolvedValue(mockPoint);
    const dto = { ...mockPoint };
    expect(await controller.create(dto)).toEqual(mockPoint);
  });

  it('update delegates to service', async () => {
    service.update.mockResolvedValue({ ...mockPoint, age: 40 });
    const result = await controller.update('test-uuid-1', { age: 40 });
    expect(result.age).toBe(40);
    expect(service.update).toHaveBeenCalledWith('test-uuid-1', { age: 40 });
  });

  it('remove delegates to service', async () => {
    service.remove.mockResolvedValue(undefined);
    await controller.remove('test-uuid-1');
    expect(service.remove).toHaveBeenCalledWith('test-uuid-1');
  });
});
