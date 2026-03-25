#!/usr/bin/env bash
set -euo pipefail

if ! command -v turso >/dev/null 2>&1; then
  echo "Error: turso CLI not found in PATH. Install it from https://docs.turso.tech/cli/installation" >&2
  exit 1
fi

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <turso-database-name>" >&2
  echo "Example: $0 deckbuilder-prod" >&2
  exit 1
fi

db_name="$1"

if ! turso auth whoami >/dev/null 2>&1; then
  echo "No active Turso session detected. Launching 'turso auth login'..." >&2
  turso auth login
fi

create_migrations_table() {
  turso db shell "$db_name" <<'SQL'
CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "checksum" TEXT NOT NULL,
  "finished_at" DATETIME,
  "migration_name" TEXT NOT NULL,
  "logs" TEXT,
  "rolled_back_at" DATETIME,
  "started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "applied_steps_count" INTEGER NOT NULL DEFAULT 0
);
SQL
}

create_migrations_table

declare -A applied_set=()
while IFS= read -r migration_name; do
  [[ -z "$migration_name" ]] && continue
  applied_set["$migration_name"]=1
done < <(turso db shell "$db_name" $'.mode list\n.headers off\nSELECT migration_name FROM "_prisma_migrations";' 2>/dev/null || true)

escape_sql() {
  local s="$1"
  s=${s//"'"/"''"}
  printf '%s' "$s"
}

record_migration() {
  local migration_name="$1"
  local file="$2"
  local log_message="$3"
  local steps="$4"

  local checksum
  checksum=$(shasum -a 256 "$file" | awk '{print $1}')
  local uuid
  uuid=$(uuidgen | tr '[:upper:]' '[:lower:]')
  local escaped_log
  escaped_log=$(escape_sql "$log_message")
  local escaped_name
  escaped_name=$(escape_sql "$migration_name")

  turso db shell "$db_name" <<SQL
INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "logs", "rolled_back_at", "started_at", "applied_steps_count")
VALUES ('$uuid', '$checksum', datetime('now'), '$escaped_name', '$escaped_log', NULL, datetime('now'), $steps);
SQL
  applied_set["$migration_name"]=1
}

apply_migration() {
  local file="$1"
  local migration_name="$2"

  echo "• Applying $migration_name" >&2

  set +e
  local output
  output=$(turso db shell "$db_name" ".read $file" 2>&1)
  local status=$?
  set -e

  if [[ $status -eq 0 ]]; then
    record_migration "$migration_name" "$file" "Applied via scripts/turso-replay-migrations.sh" 1
    return 0
  fi

  if [[ "$output" == *"already exists"* || "$output" == *"duplicate column name"* || "$output" == *"duplicate key"* ]]; then
    echo "  ↳ Detected existing schema while applying $migration_name; marking as completed." >&2
    record_migration "$migration_name" "$file" "Skipped: schema already present when replaying" 0
    return 0
  fi

  echo "$output" >&2
  echo "Migration $migration_name failed." >&2
  exit $status
}

echo "Applying Prisma migrations to Turso database: ${db_name}" >&2

while IFS= read -r file; do
  [[ -z "$file" ]] && continue
  migration_dir=$(dirname "$file")
  migration_name=$(basename "$migration_dir")

  if [[ -n "${applied_set[$migration_name]+x}" ]]; then
    echo "• Skipping ${migration_name} (already recorded)" >&2
    continue
  fi

  apply_migration "$file" "$migration_name"
done < <(find prisma/migrations -maxdepth 2 -name migration.sql | sort)

echo "All pending migrations applied." >&2
