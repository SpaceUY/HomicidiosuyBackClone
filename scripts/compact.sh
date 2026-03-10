#!/usr/bin/env bash
# Stop Hook: Context Snapshot
# Saves a lightweight project state after each Claude response so context
# can be reconstructed quickly without re-exploring the codebase.
set -euo pipefail

MEMORY_DIR=".claude/memory"
MEMORY_FILE="$MEMORY_DIR/current_state.md"

mkdir -p "$MEMORY_DIR"

echo "# Project State Snapshot ($(date))" > "$MEMORY_FILE"
echo "Use this file to restore context without running 'ls -R' or re-exploring." >> "$MEMORY_FILE"

# 1. File structure (ignoring noise)
echo -e "\n## File Structure" >> "$MEMORY_FILE"
if command -v tree &> /dev/null; then
    tree src -L 4 -I 'node_modules|dist|*.js|*.d.ts' >> "$MEMORY_FILE"
else
    find src -maxdepth 4 -not -path '*/.*' >> "$MEMORY_FILE"
fi

# 2. Migrations (critical to know what's been applied)
echo -e "\n## Migrations" >> "$MEMORY_FILE"
if [ -d "src/migrations" ] && [ "$(ls -A src/migrations 2>/dev/null)" ]; then
    ls -1 src/migrations/ >> "$MEMORY_FILE"
else
    echo "No migrations yet." >> "$MEMORY_FILE"
fi

# 3. Git state
echo -e "\n## Git Status" >> "$MEMORY_FILE"
git status --short >> "$MEMORY_FILE"

echo -e "\n## Last 5 Commits" >> "$MEMORY_FILE"
git log -n 5 --oneline >> "$MEMORY_FILE"

echo "Context snapshot saved to $MEMORY_FILE"
exit 0
