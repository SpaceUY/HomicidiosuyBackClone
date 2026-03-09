# Homicidios UY — Backend

NestJS backend that consumes public data from [homicidiosuy.com](https://homicidiosuy.com) and exposes it to the frontend. Includes an admin module to download, store, and edit the JSON datasets locally.

## Setup

```bash
npm install
```

Copy the environment file and adjust if needed:

```bash
cp .env.example .env
```

Key env vars:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | HTTP port |
| `HOMICIDIOS_API_URL` | `https://homicidiosuy.com` | External data source |
| `CACHE_TTL` | `300000` | Cache TTL in ms (5 min) |
| `DATA_DIR` | `./data` | Path where local JSON files are stored |

## Running

```bash
# development (watch mode)
npm run start:dev

# production
npm run start:prod
```

## API Docs

With the server running, open:

```
http://localhost:3000/api
```

This is the Swagger UI — all endpoints, request bodies, and response schemas are documented there.

A static reference is also available in [`docs/api-reference.md`](./docs/api-reference.md).

## Modules

### `homicides` — Public data endpoints

Serves homicide data from homicidiosuy.com. Once local files exist (see data-store below), those are served instead of hitting the external API.

| Endpoint | Description |
|----------|-------------|
| `GET /homicides/current` | Current year data |
| `GET /homicides/historical/:year` | Historical data by year |
| `GET /homicides/geo/departments` | GeoJSON department boundaries |
| `GET /homicides/geo/barrios` | GeoJSON Montevideo neighborhoods |
| `GET /homicides/counter` | Visit counter |

### `data-store` — Admin data management

Download and store the JSON datasets locally, then edit individual records via API. Edited data is immediately served by the homicides endpoints.

```bash
# Download all datasets
curl -X POST http://localhost:3000/data-store/sync
```

| Endpoint | Description |
|----------|-------------|
| `POST /data-store/sync` | Download all 4 datasets to disk |
| `POST /data-store/sync/:dataset` | Download a single dataset |
| `GET /data-store/:dataset` | Read a local dataset |
| `PATCH /data-store/:dataset/incidents/:id` | Edit an incident |
| `DELETE /data-store/:dataset/incidents/:id` | Delete an incident |
| `PATCH /data-store/:dataset/features/:index` | Edit a GeoJSON feature |

Dataset keys: `current`, `historical-2025`, `departments`, `barrios`

> Syncing overwrites local edits. Use `POST /data-store/sync/:dataset` to refresh a single file.

### `scraper` — AI-powered API extraction

Uses a Claude AI agent to analyze a webpage and extract API endpoints from its JavaScript.

| Endpoint | Description |
|----------|-------------|
| `POST /scraper/extract-apis` | Extract API endpoints from a URL |

## Tests

```bash
# unit tests
npm run test

# watch mode
npm run test:watch

# coverage
npm run test:cov
```

## Project Structure

```
src/
├── modules/
│   ├── homicides/        # Public data proxy (external API + local fallback)
│   ├── data-store/       # Admin: local JSON file management
│   └── scraper/          # AI-powered API extraction
├── core/                 # Global filters, guards, interceptors
└── shared/               # Shared utilities
data/                     # Local JSON files (created after first sync)
docs/
├── api-reference.yml     # Machine-readable API reference
└── api-reference.md      # Human-readable API reference
```
