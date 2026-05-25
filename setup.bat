@echo off
echo ========================================
echo Order Fulfillment Review Tool - Setup
echo ========================================
echo.

REM Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python not found. Please install Python 3.9+
    pause
    exit /b 1
)

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found. Please install Node.js 18+
    pause
    exit /b 1
)

echo [✓] Python and Node.js found
echo.

REM Setup Backend
echo [1/4] Installing backend dependencies...
cd backend
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend dependencies
    pause
    exit /b 1
)

echo [✓] Backend dependencies installed
echo.

REM Initialize Database
echo [2/4] Initializing database...
python seed.py
if %errorlevel% neq 0 (
    echo [ERROR] Failed to seed database
    pause
    exit /b 1
)

echo [✓] Database initialized
echo.

REM Setup Frontend
echo [3/4] Installing frontend dependencies...
cd ../frontend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install frontend dependencies
    pause
    exit /b 1
)

echo [✓] Frontend dependencies installed
echo.

echo ========================================
echo [4/4] Setup Complete!
echo ========================================
echo.
echo Next Steps:
echo.
echo Terminal 1: Start Backend
echo   cd backend
echo   python -m uvicorn main:app --reload --port 8000
echo.
echo Terminal 2: Start Frontend
echo   cd frontend
echo   npm run dev
echo.
echo Then open: http://localhost:5173
echo.
pause
