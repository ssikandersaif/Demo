#!/bin/bash

# API Testing Script
# Run with: bash test-api.sh

set -e

echo "🚀 Starting Kisan First-Alert API Tests"
echo "========================================"

# Start the dev server in background
echo "Starting development server..."
npm run dev &
DEV_PID=$!

# Wait for server to start
sleep 5

echo ""
echo "✅ Server started (PID: $DEV_PID)"
echo ""

# Test health endpoint
echo "Testing /api/v1/health..."
curl -s http://localhost:3000/api/v1/health | jq . || true

echo ""
echo "Testing /api/v1/chat endpoint..."
curl -s -X POST http://localhost:3000/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "What is the best fertilizer for rice crops?",
    "language": "en"
  }' | jq . || true

echo ""
echo "Testing /api/v1/transcribe endpoint (with minimal audio)..."
curl -s -X POST http://localhost:3000/api/v1/transcribe \
  -H "Content-Type: application/json" \
  -d '{
    "audio": "data:audio/webm;base64,GkXfo59ChoEBQveWAE2btP4D1AAAAAAAAFd1omEEf0ebZSLeWAEqTgQJHoECB1AAAAAAAA==",
    "language": "en"
  }' | jq . || true

echo ""
echo "Testing /api/v1/triage endpoint (with minimal image)..."
curl -s -X POST http://localhost:3000/api/v1/triage \
  -H "Content-Type: application/json" \
  -d '{
    "photoDataUri": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAA==",
    "language": "en",
    "cropName": "tomato"
  }' | jq . || true

echo ""
echo "========================================"
echo "✅ API Tests Complete"
echo ""

# Cleanup
kill $DEV_PID 2>/dev/null || true
echo "Server stopped."
