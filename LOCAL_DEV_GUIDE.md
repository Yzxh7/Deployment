# Local Development Guide

## Overview
This guide helps you run the Order Fulfillment Review Tool locally for evaluation and development.

## Requirements
- **Python 3.9+** - [Download](https://www.python.org/downloads/)
- **Node.js 18+** - [Download](https://nodejs.org/)
- **Git** - [Download](https://git-scm.com/)

## Architecture

### Backend
- **Framework**: FastAPI
- **Database**: SQLite (local file: `backend/review.db`)
- **Port**: `8000`
- **API Base URL**: `http://127.0.0.1:8000`

### Frontend
- **Framework**: React 19 + Vite
- **Dev Port**: `5173`
- **Build Tool**: Vite
- **API Configuration**: `.env.local` (points to localhost backend)

## Installation & Setup

### Option 1: Automated Setup (Windows)
```bash
setup.bat
```

### Option 2: Automated Setup (Mac/Linux)
```bash
chmod +x setup.sh
./setup.sh
```

### Option 3: Manual Setup

#### Backend Setup
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Initialize database with sample data
python seed.py

# Start the backend server
python -m uvicorn main:app --reload --port 8000
```

**Expected Output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

#### Frontend Setup (New Terminal)
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Expected Output:**
```
  VITE v8.0.12  ready in 234 ms

  ➜  Local:   http://localhost:5173/
```

## Verification

### Backend Health Check
```bash
curl http://127.0.0.1:8000/entries
```
Should return JSON array of review entries.

### Frontend Access
Open http://localhost:5173 in your browser.

## Project Structure

```
Order-Fulfillment-Review-Tool/
├── backend/
│   ├── main.py              # FastAPI app & routes
│   ├── models.py            # SQLAlchemy models
│   ├── database.py          # DB config
│   ├── seed.py              # Sample data loader
│   ├── requirements.txt      # Python dependencies
│   └── review.db            # SQLite database (auto-created)
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Root component
│   │   ├── services/
│   │   │   └── api.js       # API client (uses VITE_API_URL)
│   │   ├── components/      # React components
│   │   └── styles.css       # Global styles
│   ├── .env.local           # Local dev config (localhost:8000)
│   ├── package.json         # Dependencies
│   └── vite.config.js       # Vite config
│
└── README.md                # This file
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/entries` | Get all review entries |
| GET | `/entries/{id}` | Get single entry |
| GET | `/stats` | Get review statistics |
| PATCH | `/entries/{id}` | Update entry status |
| GET | `/export/csv` | Export all entries as CSV |
| GET | `/export/pdf` | Export all entries as PDF |

## Environment Variables

### Frontend (.env.local)
```
VITE_API_URL=http://127.0.0.1:8000
```

This file is used **only** for local development. For production, use the `.env` file with your deployed backend URL.

## Troubleshooting

### Backend won't start
```
Error: Port 8000 already in use
```
Solution: Kill existing process or use different port
```bash
python -m uvicorn main:app --port 8001
```

### Frontend can't connect to backend
```
Error: GET http://127.0.0.1:8000/entries 404 (Not Found)
```
Solutions:
1. Ensure backend is running on port 8000
2. Check `.env.local` has correct backend URL
3. Backend CORS is configured for `*` (all origins)

### Database errors
```
Error: Table 'entries' does not exist
```
Solution: Reinitialize the database
```bash
rm backend/review.db  # Delete old DB
python backend/seed.py  # Recreate with sample data
```

### Port conflicts
If ports 8000 or 5173 are in use:

**Backend (change to 8001):**
```bash
python -m uvicorn main:app --port 8001
```
Then update `.env.local`:
```
VITE_API_URL=http://127.0.0.1:8001
```

**Frontend (Vite auto-uses next available port)**

## Development Workflow

1. **Make backend changes** → Auto-reload via `--reload` flag
2. **Make frontend changes** → Hot reload via Vite HMR
3. **No rebuild needed** for local dev (compiled on-the-fly)

## Building for Production

### Frontend Build
```bash
cd frontend
npm run build
```
Creates optimized build in `frontend/dist/`

### Backend Deployment
See backend hosting docs (Railway, Render, Heroku, etc.)

## Performance Tips

- **Backend**: Remove `--reload` flag in production
- **Frontend**: Use `npm run build` + serve static files via CDN
- **Database**: SQLite suitable for dev; use PostgreSQL for production

## Support

For issues, check:
1. Backend running on correct port
2. Frontend `.env.local` has correct backend URL
3. Python/Node versions meet requirements
4. Firewall not blocking ports 8000/5173

---

**Happy developing! 🚀**
