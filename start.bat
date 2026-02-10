@echo off
REM ChatApp Startup Script for Windows

echo 🚀 Starting ChatApp...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.9+
    pause
    exit /b 1
)

REM Install dependencies
echo 📦 Installing dependencies...
pip install -r requirements.txt

echo.
echo ✅ Dependencies installed!
echo.
echo Starting servers...
echo.

REM Start backend
echo 🔧 Starting Backend on http://localhost:5000
start "ChatApp Backend" python backend.py

REM Give backend time to start
timeout /t 3 /nobreak

REM Start frontend
echo 🌐 Starting Frontend on http://localhost:3000
echo.
echo Open your browser and go to: http://localhost:3000
echo.
echo Close both windows to stop the servers
echo.

python -m http.server 3000

pause
