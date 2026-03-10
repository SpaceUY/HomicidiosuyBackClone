---
name: Admin Homicide Points API
overview: Create a new `homicide-points` module that provides a JSON-backed CRUD API for admin-managed homicide map points. The API supports listing, creating, updating, and deleting homicides — matching the "Gestión de Puntos (Mapa 2026)" form from the dashboard — with no authentication.
todos: []
isProject: false
---

# Admin Homicide Points API (JSON-backed)

## Context

The existing [homicides module](src/modules/homicides/) proxies external APIs from homicidiosuy.com (read-only). This new module serves **admin-created** homicide points from the dashboard form ("Gestión de Puntos (Mapa 2026)"), stored in a JSON file as requested.

```mermaid
flowchart LR
    subgraph dashboard [Admin Dashboard]
        Form[Form: departamento, direccion, fecha, sexo, edad, arma, fuente, descripcion, lat/lng]
    end
    subgraph backend [homicidios-back]
        Controller[HomicidePointsController]
        Service[HomicidePointsService]
        JSON[JSON File]
    end
    Form -->|POST /homicide-points| Controller
    Controller --> Service
    Service -->|read/write| JSON
```



## Data Model (from dashboard form)


| Form Field        | API Field   | Type   | Validation                                                         |
| ----------------- | ----------- | ------ | ------------------------------------------------------------------ |
| Departamento      | department  | string | IsString, IsNotEmpty                                               |
| Dirección / Calle | address     | string | IsString, IsNotEmpty                                               |
| Fecha             | date        | string | IsString, IsNotEmpty (dd/mm/yyyy)                                  |
| Sexo              | gender      | string | IsString, IsIn(Hombre,Mujer,Otro)                                  |
| Edad              | age         | number | IsInt, Min(0), Max(120)                                            |
| Arma              | weapon      | string | IsString, IsIn(Arma de Fuego,Arma Blanca,Objeto,Otras,Desconocido) |
| Fuente (URL)      | sourceUrl   | string | IsOptional, IsUrl                                                  |
| Descripción       | description | string | IsOptional, IsString                                               |
| Ubicación         | lat, lng    | number | IsNumber, Min/Max for lat (-90..90), lng (-180..180)               |


Response adds: `id` (UUID), `createdAt` (ISO string).

## Architecture

- **Module**: `homicide-points` — new, standalone
- **Route prefix**: `/homicide-points` (distinct from `/homicides` proxy)
- **Persistence**: JSON file via `fs/promises` — no TypeORM, no DB
- **ID generation**: `crypto.randomUUID()` for URL-safe IDs

### Endpoints


| Method | Path                 | Description              |
| ------ | -------------------- | ------------------------ |
| GET    | /homicide-points     | List all homicide points |
| GET    | /homicide-points/:id | Get one by ID            |
| POST   | /homicide-points     | Create new               |
| PATCH  | /homicide-points/:id | Update existing          |
| DELETE | /homicide-points/:id | Remove                   |


## Files to Create

```
src/modules/homicide-points/
├── dto/
│   ├── create-homicide-point.dto.ts
│   └── update-homicide-point.dto.ts   # PartialType(CreateHomicidePointDto)
├── interfaces/
│   └── homicide-point.interface.ts
├── homicide-points.controller.ts
├── homicide-points.service.ts
├── homicide-points.module.ts
├── homicide-points.service.spec.ts
└── homicide-points.controller.spec.ts
```

Additional:

- `data/homicide-points.json` — created automatically if missing (or path from env)
- `.env.example` — document `HOMICIDE_POINTS_DATA_PATH` (default: `./data/homicide-points.json`)

## Service Pattern: JSON File Storage

Because the user explicitly requested JSON (no DB), we use a **custom JSON file pattern** instead of TypeORM:

```typescript
// Core logic:
async readFile(): Promise<HomicidePoint[]>
async writeFile(data: HomicidePoint[]): Promise<void>
async findAll(): Promise<HomicidePoint[]>
async findOne(id: string): Promise<HomicidePoint>  // 404 if not found
async create(dto): Promise<HomicidePoint>
async update(id: string, dto): Promise<HomicidePoint>
async remove(id: string): Promise<void>
```

- Use `ConfigService.get('HOMICIDE_POINTS_DATA_PATH', './data/homicide-points.json')`
- Ensure `data/` directory and file exist on first write
- Use `Logger` from `@nestjs/common` for debug/error logs

## Integration

1. Register `HomicidePointsModule` in [app.module.ts](src/app.module.ts)
2. Run `/api-docs` after implementation to regenerate [docs/api-reference.yml](docs/api-reference.yml) and `docs/api-reference.md`

## Assumptions

- Full CRUD (list, get, create, update, delete) — matches the dashboard pattern from Alerts (edit/delete) and the homicide form ("Publicar Homicidio")
- Only the Homicides section of the dashboard — no Alertas, Usuarios, or Staff APIs in this scope
- No authentication (as specified)
- JSON path configurable via env; app creates file/dir if missing

## Open Questions

1. Should we support optional query params on `GET /homicide-points` (e.g. `?year=2026`, `?department=Montevideo`) for filtering, or keep it as a simple list-all for now?

---

### Acceptance Criteria

> For Claude Code to validate after implementation.

#### Files

- `src/modules/homicide-points/homicide-points.controller.ts` exists
- `src/modules/homicide-points/homicide-points.service.ts` exists
- `src/modules/homicide-points/homicide-points.module.ts` exists
- `src/modules/homicide-points/dto/create-homicide-point.dto.ts` exists
- `src/modules/homicide-points/dto/update-homicide-point.dto.ts` exists
- `src/modules/homicide-points/interfaces/homicide-point.interface.ts` exists
- `src/modules/homicide-points/homicide-points.service.spec.ts` exists
- `src/modules/homicide-points/homicide-points.controller.spec.ts` exists

#### Endpoints

- `GET /homicide-points` returns `200` with `HomicidePoint[]`
- `GET /homicide-points/:id` returns `200` with `HomicidePoint` or `404` when not found
- `POST /homicide-points` accepts body matching `CreateHomicidePointDto` and returns `201` with created `HomicidePoint`
- `PATCH /homicide-points/:id` accepts body and returns `200` with updated `HomicidePoint` or `404`
- `DELETE /homicide-points/:id` returns `200` or `204` on success, `404` when not found

#### Code Standards

- Every controller endpoint has `@ApiTags`, `@ApiOperation`, `@ApiResponse`
- Every DTO field has `@ApiProperty` and a `class-validator` decorator
- Service uses `Logger` from `@nestjs/common`
- No `any` types
- File read/write errors are caught and mapped to `HttpException`

#### Tests

- Service spec: `findAll` returns empty array when file is empty or missing
- Service spec: `findAll` returns stored data when file has content
- Service spec: `findOne` returns 404 when id not found
- Service spec: `create` adds item with generated id and createdAt
- Service spec: `update` modifies existing item; throws 404 when not found
- Service spec: `remove` deletes item; throws 404 when not found
- Controller spec: delegates to service for each endpoint

#### Config

- `HOMICIDE_POINTS_DATA_PATH` documented in `.env.example` (with default path)

#### Docs

- `docs/api-reference.yml` updated with `homicide-points` module endpoints (run `/api-docs`)
- `docs/api-reference.md` regenerated
