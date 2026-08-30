#!/usr/bin/env bash
set -e

echo "🚀 Building frontend..."
cd frontend
npm install
npm run build

echo "🚀 Installing backend dependencies..."
cd ../backend
npm install

echo "✅ Build complete!"
