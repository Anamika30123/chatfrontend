#!/bin/bash
# ChatApp Startup Script for macOS/Linux

echo "🚀 Starting ChatApp..."
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.9+"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
pip3 install -r requirements.txt

echo ""
echo "✅ Dependencies installed!"
echo ""
echo "Starting servers..."
echo ""

# Start backend in background
echo "🔧 Starting Backend on http://localhost:5000"
python3 backend.py &
BACKEND_PID=$!

# Give backend time to start
sleep 2

# Start frontend server
echo "🌐 Starting Frontend on http://localhost:3000"
echo ""
echo "Open your browser and go to: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop the servers"
echo ""

python3 -m http.server 3000

# Cleanup on exit
trap "kill $BACKEND_PID 2>/dev/null" EXIT
