#!/bin/bash
# Check if edited file is a controller and remind to update API docs

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // .tool_input.filePath // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

# Check if it's a controller file
if [[ "$FILE_PATH" == *".controller.ts" ]]; then
  echo "API Change Detected: $FILE_PATH"
  echo "Remember to run /api-docs to update docs/api-reference.yml"
fi

exit 0
