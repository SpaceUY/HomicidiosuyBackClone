# NestJS Guards, Interceptors & Pipes

Create guards, interceptors, and pipes for the `src/core/` module.

## Usage

```
/nestjs-guard [type] [name]
```

**Arguments:**
- `type`: `guard` | `interceptor` | `pipe` | `filter`
- `name`: Name of the class to create (e.g., `auth`, `logging`, `transform`)

## Instructions

When this skill is invoked:

1. Determine the type and name from arguments or ask if not provided
2. Create the file in the correct `src/core/` subdirectory
3. Register it globally in `main.ts` or as a provider in `AppModule` depending on type
4. Report where it was registered

## File Locations

| Type | Directory | File pattern |
|------|-----------|-------------|
| Guard | `src/core/guards/` | `<name>.guard.ts` |
| Interceptor | `src/core/interceptors/` | `<name>.interceptor.ts` |
| Pipe | `src/core/pipes/` | `<name>.pipe.ts` |
| Filter | `src/core/filters/` | `<name>.filter.ts` |

---

## Guard Template

```typescript
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Missing authorization token');
    }

    // Validate token here
    return true;
  }
}
```

**Register globally in `main.ts`:**
```typescript
app.useGlobalGuards(new AuthGuard());
```

**Or per-controller:**
```typescript
@UseGuards(AuthGuard)
@Controller('protected')
export class ProtectedController {}
```

---

## Interceptor Template

```typescript
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  Logger,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url } = request;
    const start = Date.now();

    return next.handle().pipe(
      tap(() => {
        this.logger.log(`${method} ${url} → ${Date.now() - start}ms`);
      }),
    );
  }
}
```

**Register globally in `main.ts`:**
```typescript
app.useGlobalInterceptors(new LoggingInterceptor());
```

---

## Pipe Template

```typescript
import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';

@Injectable()
export class ParsePositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string, metadata: ArgumentMetadata): number {
    const parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed <= 0) {
      throw new BadRequestException(
        `${metadata.data} must be a positive integer`,
      );
    }
    return parsed;
  }
}
```

**Usage:**
```typescript
@Get(':id')
findOne(@Param('id', ParsePositiveIntPipe) id: number) {}
```

---

## Exception Filter Template

```typescript
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    this.logger.error(
      `${request.method} ${request.url} → ${status}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }
}
```

**Register globally in `main.ts`:**
```typescript
app.useGlobalFilters(new AllExceptionsFilter());
```

---

## Registration Summary

| Type | Scope | Where to register |
|------|-------|-------------------|
| Guard | Global | `app.useGlobalGuards()` in `main.ts` |
| Guard | Per route | `@UseGuards()` on controller/method |
| Interceptor | Global | `app.useGlobalInterceptors()` in `main.ts` |
| Pipe | Global | `app.useGlobalPipes()` in `main.ts` |
| Filter | Global | `app.useGlobalFilters()` in `main.ts` |
| Any | Module-scoped | Add to `providers` in the module with `APP_GUARD` / `APP_INTERCEPTOR` tokens |
