#!/bin/bash

echo "========================================"
echo "THE HIVE - QUICK FIX CHECK"
echo "========================================"
echo ""

echo "[1/3] Checking dev server..."
if curl -s http://localhost:3000/simple > /dev/null 2>&1; then
    echo "✅ Dev server running"
else
    echo "❌ Dev server NOT running"
    echo ""
    echo "START IT NOW:"
    echo "   npm run dev"
    echo ""
    exit 1
fi

echo ""
echo "[2/3] Testing agents API..."
if curl -s -X POST http://localhost:3000/api/agents/run -o test-result.json; then
    echo "✅ API responded"
else
    echo "❌ API call failed"
    exit 1
fi

echo ""
echo "[3/3] Opening browser..."
if command -v xdg-open > /dev/null; then
    xdg-open http://localhost:3000/simple
elif command -v open > /dev/null; then
    open http://localhost:3000/simple
fi

echo ""
echo "========================================"
echo "✅ DONE!"
echo "========================================"
echo ""
echo "Watch the page at: http://localhost:3000/simple"
echo "Agents run every 30 seconds automatically"
echo ""
echo "If images not loading, wait 5 seconds for Pollinations.ai"
echo "If no posts, check Telegram/Bluesky for new messages"
echo ""
