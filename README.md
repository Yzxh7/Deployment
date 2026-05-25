# Order Fulfillment Review Tool

A fullstack operational review system built to help teams identify, review, and resolve order-delivery mismatches.

## 🚀 Quick Start (Local Development)

### Prerequisites
- **Python 3.9+**
- **Node.js 18+** and npm
- **Git**

### Setup in 5 Minutes

#### 1. Clone & Install Backend
```bash
cd backend
pip install -r requirements.txt
```

#### 2. Initialize Database & Run Backend
```bash
python seed.py  # Creates database with sample data
python -m uvicorn main:app --reload --port 8000
```

Backend runs at: **http://127.0.0.1:8000**

#### 3. Install & Run Frontend (New Terminal)
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

### ✅ Access the App
Open **http://localhost:5173** in your browser

---

## 📋 Features

The application provides a workflow-driven review queue where operations teams can:
- Review fulfillment discrepancies
- Escalate problematic deliveries
- Resolve matched orders
- Track review statistics
- Export operational reports (CSV & PDF)

---

# Features

## Backend Features

### FastAPI REST APIs
- Retrieve all review entries
- Retrieve single entry details
- Filter entries by status and match type
- Update review status
- Export reports

### SQLite + SQLAlchemy
- Persistent local database
- ORM-based schema management
- Structured review workflow storage

### Data Seeding
- Sample fulfillment review data loaded automatically
- Realistic mismatch scenarios included

### Workflow Actions
- Pending reviews
- Resolved reviews
- Escalated reviews

### Reporting
- CSV export support
- PDF report generation using ReportLab

---

## Frontend Features

### React + Vite UI
- Operational review queue layout
- Detail review panel
- Real-time backend integration

### Workflow Filters
- All reviews
- Pending reviews
- Resolved reviews
- Escalated reviews

### Dark Mode
- Toggle between light and dark themes

### Interactive Review Workflow
- Select entries from queue
- Review mismatch details
- Resolve or escalate entries
- Persistent status updates

### UX Improvements
- Scrollable review queue
- Sticky detail panel
- Color-coded match indicators
- Human-readable status labels

---

# Tech Stack

## Frontend
- React
- Vite
- Axios
- CSS

## Backend
- FastAPI
- SQLAlchemy
- SQLite
- ReportLab

---

# Project Structure

```bash
Order-Fulfillment-Review-Tool/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── seed.py
│   ├── sample_data.json
│   ├── requirements.txt
│   └── order_review.db
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

# API Endpoints

## Get All Entries

```http
GET /entries
```

Optional query params:
- `match_type`
- `status`

Example:

```http
GET /entries?status=pending
```

---

## Get Single Entry

```http
GET /entries/{entry_id}
```

---

## Update Review Status

```http
PATCH /entries/{entry_id}
```

Request Body:

```json
{
  "status": "resolved"
}
```

Supported statuses:
- pending
- reviewed
- resolved
- escalated

---

## Get Statistics

```http
GET /stats
```

---

## Export CSV Report

```http
GET /export/csv
```

---

## Export PDF Report

```http
GET /export/pdf
```

---

# Local Setup

## Backend Setup

### 1. Navigate to backend

```bash
cd backend
```

### 2. Create virtual environment

```bash
python -m venv venv
```

### 3. Activate virtual environment

#### Windows

```bash
venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Start backend server

```bash
uvicorn main:app --reload
```

Backend runs at:

```txt
http://127.0.0.1:8000
```

Swagger docs:

```txt
http://127.0.0.1:8000/docs
```

---

## Frontend Setup

### 1. Navigate to frontend

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start development server

```bash
npm run dev
```

Frontend runs at:

```txt
http://localhost:5173
```

---

# Workflow Overview

1. User opens review queue
2. Selects a fulfillment issue
3. Reviews mismatch details
4. Resolves or escalates issue
5. Status updates persist in database
6. Reports can be exported as CSV or PDF

---

# Future Improvements

Potential enhancements:
- Authentication and role-based access
- Pagination for large datasets
- Search functionality
- Notes editor with autosave
- Email notifications
- Audit logs
- Dashboard analytics
- Docker deployment
- Cloud database support

---

# Git Workflow

Feature-based Git workflow was used during development:

- `feature/review-workflow-api`
- `feature/frontend-review-queue`

Commits were structured incrementally to reflect backend and frontend development milestones.

---

# Author

Yash Gupta

B.Tech CS
