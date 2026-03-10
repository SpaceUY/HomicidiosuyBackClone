# API Reference

> Auto-generated — do not edit manually. Last updated: 2026-03-09.

## Table of Contents

- [Homicides](#homicides)
- [Data Store (Admin)](#data-store-admin)
- [Homicide Points (Admin)](#homicide-points-admin)
- [Scraper](#scraper)
- [Types](#types)

---

## Homicides

Serves homicide data. **When local files exist** (i.e. after a sync via the data-store endpoints), they are served directly from disk. Otherwise falls back to the external API at `homicidiosuy.com` with in-memory caching.

| Method | Path | Description |
|--------|------|-------------|
| **GET** | **`/homicides/incidents`** | **Merged incidents from all sources — use this for the map** |
| GET | `/homicides/current` | Current year raw data (incidents + crimes + demographics) |
| GET | `/homicides/historical/:year` | Historical data by year |
| GET | `/homicides/geo/departments` | GeoJSON department boundaries |
| GET | `/homicides/geo/barrios` | GeoJSON Montevideo neighborhoods |
| GET | `/homicides/counter` | Visit counter |

### `GET /homicides/incidents`
Returns all incidents merged from the external dataset and admin-created homicide-points, normalized into a unified shape. **This is the primary endpoint for the frontend map.**

**Response:** [`UnifiedIncident[]`](#unifiedincident)

### `GET /homicides/current`
Returns current year homicide data including incidents, crimes by department, and demographics.

**Response:** [`HomicideData`](#homicidedata)

### `GET /homicides/historical/:year`
**Params:** `year` (number) — e.g. `2025`

**Response:** [`HistoricalData`](#historicaldata)

### `GET /homicides/geo/departments`
**Response:** [`GeoJsonData`](#geojsondata)

### `GET /homicides/geo/barrios`
**Response:** [`GeoJsonData`](#geojsondata)

### `GET /homicides/counter`
**Response:** [`CounterResponse`](#counterresponse)

---

## Data Store (Admin)

Admin endpoints for downloading, storing, and editing JSON datasets on disk. Once a local file exists for a dataset, the corresponding homicide endpoint will serve it instead of calling the external API.

> No authentication required (out of scope for now).

**Dataset keys:** `current`, `historical-{year}` (e.g. `historical-2025`), `departments`, `barrios`

**Files location:** `data/` at project root

| Method | Path | Description |
|--------|------|-------------|
| POST | `/data-store/sync` | Download all datasets from external API |
| POST | `/data-store/sync/:dataset` | Download a single dataset |
| GET | `/data-store/:dataset` | Read a locally stored dataset |
| PATCH | `/data-store/:dataset/incidents/:id` | Update a specific incident |
| DELETE | `/data-store/:dataset/incidents/:id` | Delete a specific incident |
| PATCH | `/data-store/:dataset/features/:index` | Update a GeoJSON feature |

### `POST /data-store/sync`
Downloads all known datasets (`current`, `historical-2025`, `departments`, `barrios`) from the external API and saves them to disk. **Overwrites any existing local edits.**

**Response:** [`SyncAllResult`](#syncallresult)
```json
{
  "current": "ok",
  "historical-2025": "ok",
  "departments": "ok",
  "barrios": "ok"
}
```

### `POST /data-store/sync/:dataset`
Downloads a single dataset. Also supports any historical year following the `historical-{year}` pattern (e.g. `historical-2024`).

**Params:** `dataset` (string)

**Response:** `204 No Content`

### `GET /data-store/:dataset`
Returns the full content of a locally stored dataset.

**Params:** `dataset` (string)

**Response:** `HomicideData | HistoricalData | GeoJsonData` depending on dataset

### `PATCH /data-store/:dataset/incidents/:id`
Updates specific fields of a single incident. Only provided fields are changed — all others remain untouched.

**Params:**
- `dataset` — `current` or `historical-{year}`
- `id` (number) — the `id` field of the incident

**Body:** [`UpdateIncidentDto`](#updateincidentdto) (all fields optional)

```json
{ "dept": "Canelones", "lat": -34.52 }
```

**Response:** `200 OK`

### `DELETE /data-store/:dataset/incidents/:id`
Removes an incident from the dataset permanently.

**Params:**
- `dataset` — `current` or `historical-{year}`
- `id` (number)

**Response:** `204 No Content`

### `PATCH /data-store/:dataset/features/:index`
Updates a GeoJSON feature by its array index. `properties` are **merged** into existing properties. `geometry` is **replaced** entirely if provided.

Use `GET /data-store/departments` (or `barrios`) first to find the index of the feature you want.

**Params:**
- `dataset` — `departments` or `barrios`
- `index` (number) — zero-based position in the `features` array

**Body:** [`UpdateGeoFeatureDto`](#updategeojsonfeature)
```json
{ "properties": { "name": "Montevideo", "code": "MVD" } }
```

**Response:** `200 OK`

---

## Homicide Points (Admin)

CRUD for manually created homicide points, stored independently from the synced external data.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/homicide-points` | List all homicide points |
| GET | `/homicide-points/:id` | Get a single point by UUID |
| POST | `/homicide-points` | Create a new point |
| PATCH | `/homicide-points/:id` | Update a point |
| DELETE | `/homicide-points/:id` | Delete a point |

### `POST /homicide-points`
**Body:** [`CreateHomicidePointDto`](#createhomicidepointdto)

**Response:** [`HomicidePoint`](#homicidepoint) — `201 Created`

### `PATCH /homicide-points/:id`
All fields optional. Only provided fields are updated.

**Response:** [`HomicidePoint`](#homicidepoint)

### `DELETE /homicide-points/:id`
**Response:** `204 No Content`

---

## Scraper

AI-powered web scraper that analyzes a webpage and its JavaScript files to discover API endpoints.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/scraper/extract-apis` | Extract API endpoints from a URL |

### `POST /scraper/extract-apis`
Fetches the page HTML, follows JavaScript file references, and uses a Claude AI agent to identify `fetch()`, `axios`, and `XMLHttpRequest` calls.

**Body:**
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `url` | string | yes | — | URL of the webpage to analyze |
| `maxDepth` | number | no | `2` | Max depth for following JS imports (1–5) |

**Response:** [`ExtractionResult`](#extractionresult)

---

## Types

### UnifiedIncident
Normalized shape returned by `GET /homicides/incidents`. Merges external and admin records into a single consistent structure.

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Numeric string for external incidents, UUID for admin points |
| `lat` | number | Latitude |
| `lng` | number | Longitude |
| `department` | string | Department name |
| `address` | string | Street address |
| `date` | string | Date of incident |
| `description` | string | Description |
| `source` | string? | News source URL |
| `gender` | string | Victim gender |
| `age` | string \| number | Victim age |
| `weapon` | string | Weapon used |
| `origin` | `"external" \| "admin"` | Where the record came from |

### HomicideData
| Field | Type | Description |
|-------|------|-------------|
| `crimes` | `Record<string, DepartmentCrimes>` | Crimes grouped by department name |
| `demographics` | `Demographics` | Demographic breakdown of victims |
| `incidents` | `Incident[]` | List of individual incidents |
| `lastUpdate` | `string` | ISO date string of last data update |

### HistoricalData
| Field | Type |
|-------|------|
| `incidents` | `Incident[]` |

### Incident
| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Unique identifier |
| `lat` | number | Latitude |
| `lon` | number | Longitude |
| `dept` | string | Department name |
| `address` | string | Street address |
| `date` | string | Date of incident |
| `desc` | string | Description |
| `source` | string? | News source |
| `gender` | string | Victim gender |
| `age` | string \| number | Victim age |
| `weapon` | string | Weapon used |

### Demographics
| Field | Type |
|-------|------|
| `men` | number |
| `women` | number |
| `minors` | number |

### DepartmentCrimes
| Field | Type |
|-------|------|
| `total` | number |
| `barrios` | `BarrioData[]` |

### BarrioData
| Field | Type |
|-------|------|
| `name` | string |
| `count` | number |

### GeoJsonData
| Field | Type |
|-------|------|
| `type` | `"FeatureCollection"` |
| `features` | `GeoJsonFeature[]` |

### GeoJsonFeature
| Field | Type |
|-------|------|
| `type` | `"Feature"` |
| `properties` | `Record<string, unknown>` |
| `geometry` | object (type + coordinates) |

### CounterResponse
| Field | Type |
|-------|------|
| `status` | string |
| `count` | number |

### HomicidePoint
| Field | Type | Description |
|-------|------|-------------|
| `id` | string (UUID) | Auto-generated |
| `department` | string | Department name |
| `address` | string | Street address |
| `date` | string | `dd/mm/yyyy` |
| `gender` | `"Hombre" \| "Mujer" \| "Otro"` | |
| `age` | number | 0–120 |
| `weapon` | `"Arma de Fuego" \| "Arma Blanca" \| "Objeto" \| "Otras" \| "Desconocido"` | |
| `sourceUrl` | string? | News source URL |
| `description` | string? | Additional notes |
| `lat` | number | Latitude |
| `lng` | number | Longitude |
| `createdAt` | string (ISO) | Creation timestamp |

### CreateHomicidePointDto
| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `department` | string | yes | non-empty |
| `address` | string | yes | non-empty |
| `date` | string | yes | `dd/mm/yyyy` |
| `gender` | string | yes | `Hombre \| Mujer \| Otro` |
| `age` | number | yes | integer, 0–120 |
| `weapon` | string | yes | enum (see above) |
| `sourceUrl` | string | no | valid URL |
| `description` | string | no | |
| `lat` | number | yes | -90 to 90 |
| `lng` | number | yes | -180 to 180 |

### UpdateHomicidePointDto
Same fields as `CreateHomicidePointDto`, all optional.

### SyncAllResult
| Field | Type |
|-------|------|
| `current` | `"ok" \| "error"` |
| `historical-2025` | `"ok" \| "error"` |
| `departments` | `"ok" \| "error"` |
| `barrios` | `"ok" \| "error"` |

### UpdateIncidentDto
All fields optional. Only provided fields are applied.

| Field | Type |
|-------|------|
| `lat` | number? |
| `lon` | number? |
| `dept` | string? |
| `address` | string? |
| `date` | string? |
| `desc` | string? |
| `source` | string? |
| `gender` | string? |
| `age` | string \| number? |
| `weapon` | string? |

### UpdateGeoFeatureDto
| Field | Type | Description |
|-------|------|-------------|
| `properties` | `Record<string, unknown>`? | Merged into existing properties |
| `geometry` | object? | Replaces existing geometry entirely |

### ExtractionResult
| Field | Type | Description |
|-------|------|-------------|
| `sourceUrl` | string | The URL that was analyzed |
| `endpoints` | `ApiEndpoint[]` | Discovered API endpoints |
| `extractedAt` | string (ISO) | Timestamp of extraction |
| `javascriptFilesAnalyzed` | number | Number of JS files analyzed |
| `metadata` | object? | baseUrl, apiVersion if detected |

### ApiEndpoint
| Field | Type |
|-------|------|
| `method` | `GET \| POST \| PUT \| PATCH \| DELETE \| OPTIONS \| HEAD` |
| `url` | string |
| `headers` | `Record<string, string>`? |
| `bodySchema` | `Record<string, unknown>`? |
| `queryParams` | `Record<string, string>`? |
| `description` | string? |
