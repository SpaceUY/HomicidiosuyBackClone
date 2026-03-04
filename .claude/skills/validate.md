# Implementation Validator

Validate that a completed implementation meets both the plan's acceptance criteria and the project's code standards.

## Usage

```
/validate [module-name]
```

**Arguments:**
- `module-name` (optional): Specific module to validate. If omitted, validates all recently modified modules.

## Instructions

When this skill is invoked, run these steps **in order**. Do not skip steps.

### Step 1 — Find the acceptance criteria
- Look for a `docs/plans/` directory or recent plan files
- If no plan file found, ask the user to paste the Acceptance Criteria section from the Cursor plan
- Use those criteria as the primary checklist for Step 4

### Step 2 — Locate implementation files
- Scan `src/modules/<module-name>/` for all relevant files
- If no module name given, run `git diff --name-only HEAD` to find recently changed files

### Step 3 — Execute checks (MUST RUN, not just read)

**3a. Run the test suite**
```bash
npm run test -- --testPathPattern=<module-name> --passWithNoTests=false
```
- If tests fail → the validation fails immediately, report which tests failed
- If the spec file doesn't exist → the validation fails immediately

**3b. Check TypeScript compilation**
```bash
npx tsc --noEmit
```
- Any type errors → report them as ❌ FAIL

### Step 4 — Static analysis (read files and check for patterns)

Read each file and verify the following:

#### Controller (`*.controller.ts`)
- [ ] `@ApiTags` present on the controller class
- [ ] Every endpoint has `@ApiOperation({ summary })`
- [ ] Every endpoint has `@ApiResponse` for all expected status codes (200/201, 400, 404, 502 if external API)
- [ ] No business logic — only calls to service methods
- [ ] Path params use `ParseIntPipe` or `ParseUUIDPipe`
- [ ] Returns typed promises, no `any`

#### Service (`*.service.ts`)
- [ ] Uses `Logger` from `@nestjs/common`, named `new Logger(ServiceName.name)`
- [ ] External API calls use `firstValueFrom` (not `.toPromise()`)
- [ ] External API calls are typed: `httpService.get<ReturnType>(...)`
- [ ] Every external call is wrapped in try/catch and throws `HttpException`
- [ ] Every external call checks cache before fetching
- [ ] Every external call sets cache after fetching with explicit TTL
- [ ] Cache keys are descriptive kebab-case strings
- [ ] `ConfigService.get<T>()` is always typed
- [ ] No `any` types

#### DTOs (`*.dto.ts`)
- [ ] Every field has `@ApiProperty` or `@ApiPropertyOptional` with `description` and `example`
- [ ] Every field has at least one `class-validator` decorator
- [ ] Optional fields use both `@IsOptional()` and `?` in the TypeScript type
- [ ] Update DTOs use `PartialType` from `@nestjs/swagger` (not `@nestjs/mapped-types`)
- [ ] No `any` types

#### Module (`*.module.ts`)
- [ ] Registered in `AppModule`
- [ ] `HttpModule` imported if service makes external calls
- [ ] `TypeOrmModule.forFeature([Entity])` imported if service uses TypeORM
- [ ] `exports` only includes services needed by other modules

#### Entities (`*.entity.ts`) — if present
- [ ] `@Entity('explicit_table_name')` with explicit table name
- [ ] Has `@PrimaryGeneratedColumn()`
- [ ] Has `@CreateDateColumn()`
- [ ] Migration file exists for this entity change
- [ ] `synchronize` is `false` in the TypeORM config

#### Test files (`*.spec.ts`) — static structure check
- [ ] Spec file exists alongside the source file
- [ ] Has a describe block per method
- [ ] Has a cache-hit test (asserts `httpService` was NOT called)
- [ ] Has a cache-miss test (asserts API was called AND cache was set)
- [ ] Has an error test (asserts `HttpException` is thrown)
- [ ] No `any` casts on mock values (or justified with a comment)

#### Config — if new env vars added
- [ ] New vars present in Joi validation schema in `AppModule`
- [ ] New vars documented in `.env.example`

---

## What Each Check Actually Does

| Check | How it works |
|-------|-------------|
| Tests pass | **Executed** — `npm run test` runs and must exit 0 |
| TypeScript compiles | **Executed** — `tsc --noEmit` must exit 0 |
| Decorators present | **Static** — reads the file, looks for `@ApiTags`, `@ApiOperation`, etc. |
| Cache pattern | **Static** — looks for `cacheManager.get`, `cacheManager.set`, `try/catch` |
| Test cases exist | **Static** — looks for `cache-hit`, `cache-miss`, error describe blocks |
| Module registered | **Static** — reads `app.module.ts` and checks imports array |
| Env vars documented | **Static** — reads `.env.example` and Joi schema |

> Static checks verify structure and patterns in source code.
> Executed checks verify actual runtime correctness.
> Runtime behavior (does GET /endpoint return 200?) is NOT verified — that requires a running server.

---

## Report Format

```
## Validation Report — <ModuleName>

### Executed Checks
✅ PASS  npm run test — 12 passed, 0 failed
✅ PASS  tsc --noEmit — no type errors

### Plan Acceptance Criteria
✅ PASS  GET /homicides/current endpoint exists
✅ PASS  Service caches response with key `homicide-data-current`
❌ FAIL  Service spec missing cache-miss test

### Code Standards
✅ PASS  Controller — all endpoints have @ApiOperation and @ApiResponse
✅ PASS  Service — external calls wrapped in try/catch
❌ FAIL  DTO — CreateIncidentDto.status missing @ApiProperty
✅ PASS  Module — registered in AppModule

---
Result: ❌ 2 issues found

Fix before marking task as done:
1. src/modules/homicides/homicides.service.spec.ts — add cache-miss test
2. src/modules/homicides/dto/create-incident.dto.ts — add @ApiProperty to `status` field
```

## After Validation

- If all checks pass → confirm to the user the implementation is complete
- If checks fail → list each failing file and line, fix them, then re-run `/validate`
- **Never mark a task as done while there are ❌ failures**
- ⚠️ warnings should be acknowledged but don't block completion
