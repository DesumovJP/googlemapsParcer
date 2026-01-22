#!/bin/bash
# LeadHunter - Quick Start Script for macOS
# Double-click this file to launch the app

cd "$(dirname "$0")"

echo "🎯 LeadHunter - Знаходь клієнтів швидше"
echo "========================================"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Встановлення залежностей..."
    npm install
    echo ""
fi

echo "🚀 Запуск сервера..."
echo "   Відкрийте: http://localhost:3000"
echo ""
echo "   Для зупинки натисніть Ctrl+C"
echo ""

# Open browser after small delay
(sleep 3 && open http://localhost:3000) &

# Start the dev server
npm run dev
