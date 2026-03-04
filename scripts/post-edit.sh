#!/usr/bin/env bash
# Post-Hook: Linting and scoped tests after file edits
set -euo pipefail

input=$(cat -)
file_path=$(echo "$input" | grep -oP '"file_path"\s*:\s*"\K[^"]+' 2>/dev/null || true)

# Only run on TypeScript files
if [[ "$file_path" != *.ts ]]; then
    exit 0
fi

echo "Checking generated code quality..."

# Run linter — blocks Claude if code doesn't pass
if ! npm run lint 2>/dev/null; then
    echo "Linting error detected. Fix the style." 1>&2
    exit 2
fi

# Run scoped tests if a spec file exists for the edited file
if [[ -n "$file_path" ]]; then
    # Derive module name from path (e.g. src/modules/homicides/... → homicides)
    module=$(echo "$file_path" | grep -oP 'modules/\K[^/]+' || true)

    if [[ -n "$module" ]]; then
        spec_file="src/modules/${module}/${module}.service.spec.ts"
        if [[ -f "$spec_file" ]]; then
            echo "Running tests for module: $module"
            if ! npm run test -- --testPathPattern="$module" --passWithNoTests=false 2>/dev/null; then
                echo "Tests failed for module: $module. Fix the logic." 1>&2
                exit 2
            fi
        fi
    fi
fi

exit 0
