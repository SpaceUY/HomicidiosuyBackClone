# TypeORM Migration Skill

Create, review, and run TypeORM migrations safely.

## Usage

```
/typeorm-migration [action] [description]
```

**Arguments:**
- `action`: `generate` | `create` | `run` | `revert` | `status`
- `description`: Short description of the migration (e.g., `add-status-to-incident`)

## Instructions

When this skill is invoked:

1. Identify the action from arguments or ask if not provided
2. Follow the workflow for the requested action below
3. For `generate` — always show the entity diff and ask for confirmation before running the CLI command
4. For `run` — always show the pending migrations list first and ask for confirmation
5. Never run `migration:run` without user confirmation

---

## Action: `generate`

Use when an entity was modified and you need a migration to reflect the DB change.

**Steps:**
1. Read the changed entity file(s) and summarize what changed
2. Confirm the `src/data-source.ts` file exists — if not, create it first (see template below)
3. Show the user what SQL the migration will likely generate
4. Ask for confirmation, then run:

```bash
npm run migration:generate -- src/migrations/<PascalCaseDescription>
```

5. Open the generated file and review it with the user — flag any `DROP COLUMN` or `DROP TABLE`

---

## Action: `create`

Use for blank migrations (data migrations, manual SQL changes).

```bash
npm run migration:create -- src/migrations/<PascalCaseDescription>
```

Then scaffold the `up()` and `down()` methods based on the description.

---

## Action: `run`

**Steps:**
1. List pending migrations:
```bash
npm run migration:status
```
2. Show the list to the user and confirm before running
3. Run:
```bash
npm run migration:run
```

---

## Action: `revert`

Reverts the last applied migration.

```bash
npm run migration:revert
```

Warn the user: this runs the last migration's `down()` method. Confirm before running.

---

## Action: `status`

Shows which migrations have been applied and which are pending:

```bash
npm run migration:status
```

---

## DataSource Template

If `src/data-source.ts` doesn't exist, create it:

```typescript
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [__dirname + '/modules/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
});
```

Also verify `package.json` has the migration scripts:

```json
{
  "scripts": {
    "migration:generate": "typeorm-ts-node-commonjs migration:generate -d src/data-source.ts",
    "migration:run": "typeorm-ts-node-commonjs migration:run -d src/data-source.ts",
    "migration:revert": "typeorm-ts-node-commonjs migration:revert -d src/data-source.ts",
    "migration:create": "typeorm-ts-node-commonjs migration:create",
    "migration:status": "typeorm-ts-node-commonjs migration:show -d src/data-source.ts"
  }
}
```

---

## Safety Rules

- **Never** run `migration:run` without showing the user the pending migrations first
- **Always** review generated migrations for `DROP COLUMN` or `DROP TABLE` before running
- **Never** delete a migration file that has already been applied to production
- New columns must have a `DEFAULT` value or be `nullable` to avoid breaking existing rows
- Renaming columns must be done manually — auto-generate will drop + add, losing data
