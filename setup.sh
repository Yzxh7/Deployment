#!/bin/bash

echo "========================================"
echo "Order Fulfillment Review Tool - Setup"
echo "========================================"
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python 3 not found. Please install Python 3.9+"
    exit 1
fi

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js not found. Please install Node.js 18+"
    exit 1
fi

echo "[✓] Python and Node.js found"
echo ""

# Setup Backend
echo "[1/4] Installing backend dependencies..."
cd backend
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to install backend dependencies"
    exit 1
fi

echo "[✓] Backend dependencies installed"
echo ""

# Initialize Database
echo "[2/4] Initializing database..."
python3 seed.py
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to seed database"
    exit 1
fi

echo "[✓] Database initialized"
echo ""

# Setup Frontend
echo "[3/4] Installing frontend dependencies..."
cd ../frontend
npm install
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to install frontend dependencies"
    exit 1
fi

echo "[✓] Frontend dependencies installed"
echo ""

echo "========================================"
echo "[4/4] Setup Complete!"
echo "========================================"
echo ""
echo "Next Steps:"
echo ""
echo "Terminal 1: Start Backend"
echo "  cd backend"
echo "  python3 -m uvicorn main:app --reload --port 8000"
echo ""
echo "Terminal 2: Start Frontend"
echo "  cd frontend"
echo "  npm run dev"
echo ""
echo "Then open: http://localhost:5173"
echo ""
