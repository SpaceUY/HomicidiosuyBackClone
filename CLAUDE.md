# NestJS Backend Guidelines

## Project Overview

This backend consumes public APIs from **homicidiosuy.com** and exposes them to the frontend. It uses TypeORM for any persistent data needs.

### External APIs (homicidiosuy.com)

| Endpoint | Description |
|----------|-------------|
| `/data.json` | Current year homicide data (incidents, crimes, demographics) |
| `/data_2025.json` | 2025 historical homicide data |
| `/uruguay.json` | GeoJSON department boundaries |
| `/montevideo_barrios.json` | GeoJSON Montevideo neighborhoods |
| `/counter.php?action=add` | Visit counter |

## Code Quality

- **TypeScript**: Always use strict types, avoid `any`. If unavoidable, add `// ai-disable-next-line no-use-any` above.
- **Security**: Never hardcode secrets. Use `@nestjs/config` with `.env` files. Validate all env vars with Joi at startup.
- **Validation**: Use `class-validator` decorators on all DTOs. Every DTO field also needs `@ApiProperty` from `@nestjs/swagger`.
- **Error handling**: Always wrap external API calls in try/catch and map errors to `HttpException`. Never let Axios errors bubble up raw.

## Naming Conventions

- **Classes**: PascalCase (`UserService`, `CreateUserDto`)
- **Files**: kebab-case (`user.service.ts`, `create-user.dto.ts`)
- **Variables/Methods**: camelCase, verbs for methods (`findById`, `createUser`)
- **Booleans**: prefix with `is`, `has`, `can` (`isActive`, `hasPermission`)
- **DTOs**: suffix with `Dto` (`CreateUserDto`, `UpdateUserDto`)

## Module Structure

```
src/
├── modules/
│   └── <domain>/
│       ├── <domain>.controller.ts
│       ├── <domain>.service.ts
│       ├── <domain>.module.ts
│       ├── dto/
│       │   └── create-<domain>.dto.ts
│       ├── entities/           # Only if module uses TypeORM
│       │   └── <domain>.entity.ts
│       └── interfaces/
│           └── <domain>.interface.ts
├── core/
│   ├── filters/                # Global exception filters
│   └── guards/                 # Auth guards, interceptors, pipes
├── migrations/                 # TypeORM migrations
└── shared/                     # Shared utilities, HTTP client config
```

## Anti-Patterns to Avoid

- **Fat Controllers**: Move business logic to services
- **God Services**: Split by domain, one service per entity
- **Direct HTTP in Controllers**: Always use services for external API calls
- **Magic Numbers**: Use constants or enums
- **No Caching**: Always cache external API responses to reduce load
- **Raw Axios errors**: Always catch and rethrow as `HttpException`
- **`synchronize: true` in production**: Always use migrations instead

## Key Patterns

- Controllers: request/response handling only
- Services: business logic, external API calls via `HttpService`, DB access via TypeORM repositories
- Use Nest's DI system, never `new SomeService()`
- Use `@nestjs/axios` for HTTP requests with `firstValueFrom`
- Use `@nestjs/cache-manager` for caching external API responses
- Use TypeORM with migrations for persistent data
- Use `@nestjs/config` + Joi for environment variable validation
- Use `nestjs-pino` for logging, `@willsoto/nestjs-prometheus` for metrics

## HTTP Client Pattern

```typescript
import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class HomicidesService {
  private readonly logger = new Logger(HomicidesService.name);
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService.get<string>('HOMICIDIOS_API_URL');
  }

  async getData(): Promise<HomicideData> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get<HomicideData>(`${this.baseUrl}/data.json`),
      );
      return data;
    } catch (error) {
      const axiosError = error as AxiosError;
      this.logger.error('Failed to fetch data', axiosError.message);
      throw new HttpException('External API unavailable', HttpStatus.BAD_GATEWAY);
    }
  }
}
```

## Caching Pattern

```typescript
import { Injectable, Inject, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class HomicidesService {
  private readonly logger = new Logger(HomicidesService.name);
  private readonly cacheTtl: number;

  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly configService: ConfigService,
  ) {
    this.cacheTtl = this.configService.get<number>('CACHE_TTL', 300_000);
  }

  async getData(): Promise<HomicideData> {
    const cacheKey = 'homicide-data';
    const cached = await this.cacheManager.get<HomicideData>(cacheKey);
    if (cached) {
      this.logger.debug('Returning cached data');
      return cached;
    }

    const data = await this.fetchFromExternalApi(); // your HTTP call here
    await this.cacheManager.set(cacheKey, data, this.cacheTtl);
    return data;
  }
}
```

## Testing Requirements

- **Always write tests** when implementing or modifying a service — no exceptions
- Every service method requires at minimum three test cases:
  1. **Cache-hit**: returns cached value, does NOT call `httpService`
  2. **Cache-miss**: calls the external API and sets the cache
  3. **Error**: external API failure throws `HttpException`
- For TypeORM services, cover: `findAll`, `findOne` (found + not found), `create`, error cases
- Run `npm run test` before marking any task as done — all tests must pass
- Test files live alongside the source file: `<name>.service.spec.ts`, `<name>.controller.spec.ts`
- Use `/nestjs-test` skill when writing tests
- Run `/validate` after implementation to confirm everything meets standards

## Available Skills

- `/nestjs-service` - Creating services, controllers, DTOs
- `/nestjs-test` - Writing unit and E2E tests
- `/nestjs-swagger` - API documentation with Swagger decorators
- `/nestjs-guard` - Creating guards, interceptors, pipes, and filters in `src/core/`
- `/typeorm-migration` - Creating and running TypeORM migrations safely
- `/api-docs` - Generate/update API reference for frontend (`docs/api-reference.yml` + `docs/api-reference.md`)
- `/docs` - Generate markdown documentation files
- `/validate` - Validate implementation against plan acceptance criteria and code standards

## Available Agents

- `api-extractor` - Extract API endpoints from external webpages

## API Documentation Workflow

After creating or modifying controllers/endpoints:
1. Run `/api-docs` to update `docs/api-reference.yml` (machine-readable) and `docs/api-reference.md` (human-readable)
2. Commit both files with your API changes
3. Frontend team references `docs/api-reference.yml` for type generation and API contracts
