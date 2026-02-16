#!/usr/bin/env bash
# Build para release (macOS/Linux). Gera backend + frontend e prepara pasta para copiar para Windows.
# No Windows, use essa pasta como origem do instalador Inno Setup (installer/app).

set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "=== Build Backend ==="
cd backend
npm ci
npm run build
mkdir -p public
cd ..

echo "=== Build Frontend ==="
cd frontend
npm ci
npm run build
cd ..

echo "=== Copiar frontend para backend/public ==="
rm -rf backend/public/*
cp -r frontend/dist/* backend/public/

echo "=== Pasta de release ==="
RELEASE_DIR="$ROOT/installer/app"
mkdir -p "$RELEASE_DIR"
rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR/backend"
cp -r backend/dist "$RELEASE_DIR/backend/"
cp -r backend/public "$RELEASE_DIR/backend/"
cp backend/package.json "$RELEASE_DIR/backend/"
cp backend/package-lock.json "$RELEASE_DIR/backend/" 2>/dev/null || true
cp scripts/iniciar.bat "$RELEASE_DIR/"

echo "Pronto. Pasta installer/app contem o que deve ser instalado no Windows."
echo "No Windows: instale as dependencias do backend em installer/app/backend com 'npm ci --omit=dev'"
echo "e depois compile o instalador Inno Setup (NFBellas.iss)."
