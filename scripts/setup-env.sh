#!/bin/sh
# Create backend/.env and frontend/.env.local with one freshly generated shared key.
# Existing files are never overwritten.
set -eu
cd "$(dirname "$0")/.."

for file in backend/.env frontend/.env.local; do
  if [ -e "$file" ]; then
    echo "$file already exists. Delete it first to generate a new key." >&2
    exit 1
  fi
done

umask 077
key=$(openssl rand -hex 32)
sed "s/^API_KEY=.*/API_KEY=$key/" backend/.env.example > backend/.env
sed "s/^BACKEND_API_KEY=.*/BACKEND_API_KEY=$key/" frontend/.env.example > frontend/.env.local
echo "Created backend/.env and frontend/.env.local"
