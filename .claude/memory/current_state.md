# Project State Snapshot (Mon Mar  9 15:32:03 -03 2026)
Use this file to restore context without running 'ls -R' or re-exploring.

## File Structure
src
src/core
src/core/filters
src/core/interceptors
src/core/guards
src/main.ts
src/app.service.ts
src/shared
src/app.module.ts
src/app.controller.spec.ts
src/app.controller.ts
src/modules
src/modules/scraper
src/modules/scraper/dto
src/modules/scraper/dto/extract-apis.dto.ts
src/modules/scraper/scraper.controller.ts
src/modules/scraper/scraper.module.ts
src/modules/scraper/scraper.service.ts
src/modules/scraper/interfaces
src/modules/scraper/interfaces/api-endpoint.interface.ts
src/modules/homicides
src/modules/homicides/dto
src/modules/homicides/homicides.service.ts
src/modules/homicides/homicides.module.ts
src/modules/homicides/homicides.controller.ts
src/modules/homicides/interfaces
src/modules/homicides/interfaces/homicide-data.interface.ts
src/modules/homicides/interfaces/unified-incident.interface.ts
src/modules/homicide-points
src/modules/homicide-points/dto
src/modules/homicide-points/dto/create-homicide-point.dto.ts
src/modules/homicide-points/dto/update-homicide-point.dto.ts
src/modules/homicide-points/homicide-points.controller.spec.ts
src/modules/homicide-points/homicide-points.service.spec.ts
src/modules/homicide-points/homicide-points.module.ts
src/modules/homicide-points/homicide-points.service.ts
src/modules/homicide-points/homicide-points.controller.ts
src/modules/homicide-points/interfaces
src/modules/homicide-points/interfaces/homicide-point.interface.ts
src/modules/data-store
src/modules/data-store/dto
src/modules/data-store/dto/update-geojson-feature.dto.ts
src/modules/data-store/dto/update-incident.dto.ts
src/modules/data-store/data-store.module.ts
src/modules/data-store/data-store.service.spec.ts
src/modules/data-store/data-store.controller.ts
src/modules/data-store/data-store.service.ts

## Migrations
No migrations yet.

## Git Status
 M .claude/memory/current_state.md
 M docs/api-reference.md
 M docs/api-reference.yml
 M src/modules/homicide-points/homicide-points.module.ts
 M src/modules/homicides/homicides.controller.ts
 M src/modules/homicides/homicides.module.ts
 M src/modules/homicides/homicides.service.ts
?? src/modules/homicides/interfaces/unified-incident.interface.ts

## Last 5 Commits
ff9954a Update docs
46e5511 Add data-store module for local JSON management and update docs
cbfc635 Add claude and cursor rules
e942c3e Add NestJS backend with homicides and scraper modules
819f460 Initial commit
