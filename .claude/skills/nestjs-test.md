# NestJS Testing Guidelines

## Core Principles

- Test behavior, not implementation
- Follow AAA pattern: Arrange, Act, Assert
- Mock dependencies, NOT the unit under test
- Keep tests isolated and independent

## Unit Testing Services

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: Repository<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  describe('findById', () => {
    it('should return a user when found', async () => {
      // Arrange
      const mockUser = { id: 1, email: 'test@example.com', username: 'Test User' };
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser as User);

      // Act
      const result = await service.findById(1);

      // Assert
      expect(result).toEqual(mockUser);
      expect(userRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
    });

    it('should throw NotFoundException when user not found', async () => {
      // Arrange
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);

      // Act & Assert
      await expect(service.findById(999)).rejects.toThrow(NotFoundException);
    });
  });
});
```

## Unit Testing Controllers

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            findAll: jest.fn(),
            findById: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      // Arrange
      const mockUser = { id: 1, username: 'Test User' };
      jest.spyOn(service, 'findById').mockResolvedValue(mockUser as any);

      // Act
      const result = await controller.findOne(1);

      // Assert
      expect(result).toEqual(mockUser);
      expect(service.findById).toHaveBeenCalledWith(1);
    });
  });
});
```

## Testing Guards

```typescript
import { ExecutionContext } from '@nestjs/common';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
  let guard: AuthGuard;

  beforeEach(() => {
    guard = new AuthGuard();
  });

  it('should deny access when no token provided', async () => {
    // Arrange
    const mockContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue({
          headers: {},
        }),
      }),
    } as unknown as ExecutionContext;

    // Act
    const result = await guard.canActivate(mockContext);

    // Assert
    expect(result).toBe(false);
  });
});
```

## E2E Testing with Supertest

```typescript
import * as request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';

describe('Users (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      transform: true,
    }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/users (GET)', () => {
    it('should return array of users', () => {
      return request(app.getHttpServer())
        .get('/users')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('/users (POST)', () => {
    it('should create a user', () => {
      return request(app.getHttpServer())
        .post('/users')
        .send({ username: 'Test User', email: 'test@example.com' })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.username).toBe('Test User');
        });
    });

    it('should reject invalid data', () => {
      return request(app.getHttpServer())
        .post('/users')
        .send({ username: '' })
        .expect(400);
    });
  });
});
```

## Testing Authentication Flows

```typescript
describe('Authentication (e2e)', () => {
  it('should authenticate and access protected route', async () => {
    // Login
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'user@example.com', password: 'password123' })
      .expect(200);

    const token = loginResponse.body.token;
    expect(token).toBeDefined();

    // Access protected route
    await request(app.getHttpServer())
      .get('/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });

  it('should reject unauthorized access', async () => {
    await request(app.getHttpServer())
      .get('/profile')
      .expect(401);
  });
});
```

## Database Test Setup with TypeORM

```typescript
import { DataSource, Repository } from 'typeorm';
import { User } from '../src/modules/users/entities/user.entity';
import * as bcrypt from 'bcrypt';

describe('User endpoints with DB', () => {
  let dataSource: DataSource;
  let userRepository: Repository<User>;

  beforeAll(async () => {
    dataSource = app.get(DataSource);
    userRepository = dataSource.getRepository(User);
  });

  beforeEach(async () => {
    // Clean and seed test database
    await userRepository.delete({});
    await userRepository.save({
      email: 'test@example.com',
      username: 'Test User',
      password: await bcrypt.hash('password123', 10),
    });
  });

  afterAll(async () => {
    await dataSource.destroy();
  });
});
```

## Mocking Strategies

```typescript
// Mock entire service
const mockUsersService = {
  findAll: jest.fn().mockResolvedValue([
    { id: 1, username: 'User 1' },
    { id: 2, username: 'User 2' },
  ]),
  findById: jest.fn(),
  create: jest.fn(),
};

// Mock specific implementation
jest.spyOn(service, 'findById').mockImplementation(async (id: number) => {
  if (id === 1) return { id: 1, username: 'Found User' } as User;
  throw new NotFoundException();
});

// Mock TypeORM repository
const mockUserRepository = {
  find: jest.fn().mockResolvedValue([]),
  findOne: jest.fn().mockImplementation(({ where }) => {
    return where.id === 1
      ? Promise.resolve({ id: 1, username: 'User' })
      : Promise.resolve(null);
  }),
  create: jest.fn().mockImplementation((dto) => dto),
  save: jest.fn().mockImplementation((entity) => Promise.resolve({ id: 1, ...entity })),
  remove: jest.fn().mockResolvedValue(undefined),
};
```

## Common Pitfalls

### Circular Mocking (BAD)
```typescript
// DON'T DO THIS - mocking the same thing you're testing
it('should get user', async () => {
  jest.spyOn(controller, 'findOne').mockResolvedValue(mockUser);
  const result = await controller.findOne(1); // Always passes
});
```

### Correct Approach (GOOD)
```typescript
// DO THIS - mock dependencies, test the actual unit
it('should get user', async () => {
  jest.spyOn(service, 'findById').mockResolvedValue(mockUser);
  const result = await controller.findOne(1);
  expect(service.findById).toHaveBeenCalledWith(1);
});
```

## Variable Naming Convention

```typescript
const inputUserId = 1;
const mockUser = { id: 1, username: 'Test' };
const actualResult = await service.findById(inputUserId);
const expectedUser = { id: 1, username: 'Test' };

expect(actualResult).toEqual(expectedUser);
```

## Jest Configuration

```javascript
// jest.config.js
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: { '^.+\\.(t|j)s$': 'ts-jest' },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: './coverage',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/'],
  moduleNameMapper: { '^src/(.*)$': '<rootDir>/src/$1' },
};
```
