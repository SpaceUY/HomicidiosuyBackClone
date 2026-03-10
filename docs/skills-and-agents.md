# Skills & Agents

This project uses Claude Code **skills** and **agents** to automate repetitive development workflows. This document explains what they are, how they work, and how to use them.

## What Are Skills?

Skills are reusable prompt templates that teach Claude Code how to perform specific tasks following project conventions. They live in `.claude/skills/` and are invoked with slash commands (e.g., `/nestjs-service`).

When you invoke a skill, Claude loads the skill's markdown file as context and follows its instructions — using the correct patterns, file locations, and naming conventions for this project.

### How Skills Are Configured

Skills are registered in `.claude/settings.json` under the `skills` key:

```json
{
  "skills": {
    "nestjs-service": {
      "description": "Guidelines for creating NestJS services, controllers, DTOs",
      "path": "./skills/nestjs-service.md",
      "triggers": ["create service", "create controller", "new feature"]
    }
  }
}
```

- **`path`**: Points to the skill's markdown file relative to `.claude/`
- **`triggers`**: Keywords that automatically activate the skill when mentioned in a prompt
- **`description`**: Shown when listing available skills

### Available Skills

| Skill | Command | What It Does |
|-------|---------|-------------|
| **NestJS Service** | `/nestjs-service` | Scaffolds services, controllers, DTOs, modules, and entities following project patterns (caching, error handling, DI) |
| **NestJS Test** | `/nestjs-test` | Generates unit and E2E tests with Jest. Enforces the AAA pattern and requires cache-hit, cache-miss, and error test cases |
| **NestJS Swagger** | `/nestjs-swagger` | Adds Swagger decorators (`@ApiTags`, `@ApiOperation`, `@ApiResponse`, `@ApiProperty`) to controllers and DTOs |
| **NestJS Guard** | `/nestjs-guard` | Creates guards, interceptors, pipes, and exception filters in `src/core/` with registration guidance |
| **TypeORM Migration** | `/typeorm-migration` | Generates, creates, runs, reverts, and checks status of TypeORM migrations with safety checks |
| **API Docs** | `/api-docs` | Scans controllers and DTOs, then generates `docs/api-reference.yml` (machine-readable) and `docs/api-reference.md` (human-readable) |
| **Docs** | `/docs` | Generates markdown documentation for modules, APIs, features, or implementation plans |
| **Validate** | `/validate` | Runs tests, checks TypeScript compilation, and verifies code standards (decorators, caching, DTOs, etc.) |

### Skill Triggers

Skills can activate automatically when your prompt contains certain keywords. For example, saying _"create a service for departments"_ triggers `/nestjs-service` because `"create service"` is in its trigger list.

You can also invoke them explicitly:

```
/nestjs-service
/validate homicides
/api-docs
/typeorm-migration generate add-department-column
```

### Creating a New Skill

1. Create a markdown file in `.claude/skills/`:
   ```
   .claude/skills/my-skill.md
   ```

2. Write instructions using markdown — include templates, rules, and examples

3. Register it in `.claude/settings.json`:
   ```json
   {
     "my-skill": {
       "description": "What this skill does",
       "path": "./skills/my-skill.md",
       "triggers": ["keyword1", "keyword2"]
     }
   }
   ```

4. Invoke it with `/my-skill` or use a trigger keyword

---

## What Are Agents?

Agents are autonomous sub-processes that Claude Code can spawn to handle specific tasks. Unlike skills (which are prompt templates loaded into the main conversation), agents run independently with their own context, tools, and optionally a different model.

Agent definitions live in `.claude/agents/`.

### How Agents Are Configured

Each agent is a markdown file with YAML frontmatter:

```markdown
---
name: api-extractor
description: Extracts API endpoints from webpages
tools: WebFetch, Read, Write, Bash
model: sonnet
---

Instructions for the agent...
```

- **`tools`**: Which tools the agent can use (scoped for safety)
- **`model`**: The Claude model to use (`sonnet` for speed, `opus` for complexity)
- **`description`**: Helps Claude decide when to use this agent

### Available Agents

| Agent | Model | What It Does |
|-------|-------|-------------|
| **api-extractor** | Sonnet | Fetches a webpage and analyzes its HTML/JavaScript to discover API endpoints, request schemas, and authentication patterns. Returns structured JSON |

### How Agents Are Invoked

Agents are not called with slash commands. Instead, Claude Code decides to use them when the task matches the agent's description. You can also reference them explicitly:

```
Use the api-extractor agent to analyze https://example.com
```

The agent runs as a separate process, does its work, and returns results to the main conversation.

### Creating a New Agent

1. Create a markdown file in `.claude/agents/`:
   ```
   .claude/agents/my-agent.md
   ```

2. Add YAML frontmatter with configuration:
   ```yaml
   ---
   name: my-agent
   description: Short description of what this agent does
   tools: Read, Grep, Glob, Write
   model: sonnet
   ---
   ```

3. Write the agent's instructions below the frontmatter — include its workflow, output format, and best practices

No registration in `settings.json` is needed. Agents are discovered automatically from the `.claude/agents/` directory.

---

## Skills vs Agents

| | Skills | Agents |
|---|--------|--------|
| **Location** | `.claude/skills/` | `.claude/agents/` |
| **Invocation** | Slash commands (`/skill-name`) or triggers | Spawned automatically or by request |
| **Execution** | Runs in the main conversation context | Runs as an independent sub-process |
| **Context** | Shares the full conversation history | Has its own isolated context |
| **Use case** | Repeatable patterns with project conventions | Autonomous tasks that need isolation |
| **Registration** | Required in `settings.json` | Auto-discovered from directory |
| **Model** | Uses the current session model | Can specify a different model |

### When to Use Which

- **Use a skill** when you want Claude to follow a specific pattern within your conversation (e.g., "create a service with caching and tests")
- **Use an agent** when the task is self-contained and can run independently (e.g., "analyze this website and extract all API endpoints")

---

## File Structure

```
.claude/
├── settings.json          # Skill registration, permissions, hooks
├── agents/
│   └── api-extractor.md   # Agent definitions (auto-discovered)
└── skills/
    ├── nestjs-service.md   # NestJS service/controller/DTO patterns
    ├── nestjs-test.md      # Unit and E2E testing guidelines
    ├── nestjs-swagger.md   # Swagger documentation patterns
    ├── nestjs-guard.md     # Guards, interceptors, pipes, filters
    ├── typeorm-migration.md # Database migration workflows
    ├── api-docs.md         # API reference generation
    ├── docs.md             # General documentation generation
    └── validate.md         # Implementation validation checklist
```
