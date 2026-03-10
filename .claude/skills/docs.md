# Documentation Generator Skill

Generate markdown documentation files for modules, features, or APIs.

## Usage

```
/docs <topic> [--type <type>] [--output <path>]
```

**Arguments:**
- `topic`: The module, feature, or API to document
- `--type`: Type of documentation (module | api | feature | plan). Default: `module`
- `--output`: Output path. Default: `docs/<topic>.md`

## Instructions

When this skill is invoked:

1. **Analyze the topic** - Read relevant source files to understand the implementation
2. **Generate documentation** following the templates below based on `--type`
3. **Write the file** to the specified output path or `docs/` directory

## Templates

### Module Documentation (`--type module`)

```markdown
# <Module Name>

## Overview
Brief description of what this module does and its purpose.

## Installation
Any setup or configuration required.

## Architecture
```
<ASCII diagram if applicable>
```

## API Reference

### `MethodName(params)`
- **Description**: What it does
- **Parameters**:
  - `param1` (type): Description
- **Returns**: Return type and description
- **Example**:
```typescript
// Usage example
```

## Configuration
Environment variables or config options.

## Dependencies
External packages or internal modules required.

## Examples

### Basic Usage
```typescript
// Code example
```

### Advanced Usage
```typescript
// Code example
```
```

### API Documentation (`--type api`)

```markdown
# <API Name> API

## Base URL
`/api/v1/<resource>`

## Authentication
Authentication method required.

## Endpoints

### `POST /<endpoint>`

**Description**: What this endpoint does.

**Request Body**:
```json
{
  "field": "type - description"
}
```

**Response**:
```json
{
  "field": "type - description"
}
```

**Status Codes**:
| Code | Description |
|------|-------------|
| 200  | Success |
| 400  | Bad Request |
| 401  | Unauthorized |

**Example**:
```bash
curl -X POST http://localhost:3000/api/v1/<endpoint> \
  -H "Content-Type: application/json" \
  -d '{"field": "value"}'
```

## Error Responses
Common error format and codes.

## Rate Limiting
Rate limit details if applicable.
```

### Feature Documentation (`--type feature`)

```markdown
# <Feature Name>

## Problem Statement
What problem does this feature solve?

## Solution
How does this feature solve the problem?

## User Stories
- As a [user], I want to [action] so that [benefit]

## Technical Design

### Components
List of components involved.

### Data Flow
```
Step-by-step flow or diagram
```

### Database Changes
Schema changes if any.

## Usage Guide

### Getting Started
How to use the feature.

### Configuration Options
Available options and their effects.

## Testing
How to test this feature.

## Known Limitations
Current limitations or constraints.
```

### Plan Documentation (`--type plan`)

```markdown
# Plan: <Title>

## Context
Why is this change being made? What problem does it solve?

## Goals
- Goal 1
- Goal 2

## Non-Goals
What is explicitly out of scope.

## Architecture Overview
```
<ASCII diagram>
```

## Implementation Steps

### Step 1: <Title>
Description of what to do.

### Step 2: <Title>
Description of what to do.

## Files to Create/Modify

| File | Action | Description |
|------|--------|-------------|
| path/to/file.ts | Create | What it contains |

## Testing Strategy
How to verify the implementation.

## Rollback Plan
How to revert if needed.

## Security Considerations
Security implications and mitigations.
```

## Best Practices

1. **Be Concise** - Keep descriptions short and actionable
2. **Use Examples** - Include code examples for all APIs
3. **Keep Updated** - Documentation should match the code
4. **Link Related Docs** - Cross-reference related documentation
5. **ASCII Diagrams** - Use simple ASCII art for architecture diagrams

## Output Location

Default structure:
```
docs/
├── modules/           # Module documentation
├── api/               # API documentation
├── features/          # Feature documentation
└── plans/             # Implementation plans
```
