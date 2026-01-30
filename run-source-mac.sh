#!/bin/bash
# SHIFT — Transform From Within
# Run script for development (macOS)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Check for node_modules
if [ ! -d "node_modules" ]; then
    echo "  ✦ Installing dependencies..."
    npm install
fi

echo ""
echo "  ╔═══════════════════════════════════════╗"
echo "  ║                                       ║"
echo "  ║     S H I F T                         ║"
echo "  ║     Transform From Within             ║"
echo "  ║                                       ║"
echo "  ║     App:    http://localhost:5193      ║"
echo "  ║     Server: http://localhost:5194      ║"
echo "  ║                                       ║"
echo "  ╚═══════════════════════════════════════╝"
echo ""

npm run dev
