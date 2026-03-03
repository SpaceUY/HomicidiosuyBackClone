# NestJS Backend Guidelines

## Project Overview

This backend consumes public APIs from **homicidiosuy.com** and exposes them to the frontend. It does NOT have its own database.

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
- **Security**: Never hardcode secrets. Use `@nestjs/config` with `.env` files.
- **Validation**: Use `class-validator` decorators on all DTOs.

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
│   └── homicides/
│       ├── homicides.controller.ts
│       ├── homicides.service.ts
│       ├── homicides.module.ts
│       ├── dto/
│       │   └── incident.dto.ts
│       └── interfaces/
│           └── homicide-data.interface.ts
├── core/                 # Guards, filters, interceptors
└── shared/               # Shared utilities, HTTP client config
```

## Anti-Patterns to Avoid

- **Fat Controllers**: Move business logic to services
- **God Services**: Split by domain, one service per entity
- **Direct HTTP in Controllers**: Always use services for external API calls
- **Magic Numbers**: Use constants or enums
- **No Caching**: Always cache external API responses to reduce load

## Key Patterns

- Controllers: request/response handling only
- Services: business logic and external API interactions via HttpService
- Use Nest's DI system, never `new SomeService()`
- Use `@nestjs/axios` for HTTP requests
- Use `@nestjs/cache-manager` for caching external API responses
- Use `nestjs-pino` for logging, `@willsoto/nestjs-prometheus` for metrics

## HTTP Client Pattern

```typescript
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class HomicidesService {
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService.get('HOMICIDIOS_API_URL');
  }

  async getData(): Promise<HomicideData> {
    const { data } = await firstValueFrom(
      this.httpService.get(`${this.baseUrl}/data.json`),
    );
    return data;
  }
}
```

## Caching Pattern

```typescript
import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class HomicidesService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async getData(): Promise<HomicideData> {
    const cached = await this.cacheManager.get<HomicideData>('homicide-data');
    if (cached) return cached;

    const data = await this.fetchFromApi();
    await this.cacheManager.set('homicide-data', data, 300000); // 5 min TTL
    return data;
  }
}
```

## Available Skills

- `/nestjs-service` - Creating services, controllers, DTOs
- `/nestjs-test` - Writing unit and E2E tests
- `/nestjs-swagger` - API documentation with Swagger decorators
- `/api-docs` - Generate/update API reference for frontend (`docs/api-reference.yml`)
- `/docs` - Generate markdown documentation files

## Available Agents

- `api-extractor` - Extract API endpoints from external webpages

## API Documentation Workflow

After creating or modifying controllers/endpoints:
1. Run `/api-docs` to update `docs/api-reference.yml`
2. Commit the updated file with your API changes
3. Frontend team references this file for type generation and API contracts
