# Deployment Guide - Render Backend & Vercel Frontend

This guide walks you through deploying the Order Fulfillment Review application to Render (backend) and Vercel (frontend).

## Backend Deployment on Render

### Prerequisites
- Render account (https://render.com)
- GitHub repository with your code pushed

### Step 1: Create PostgreSQL Database on Render

1. Go to https://dashboard.render.com
2. Click "New +" → "PostgreSQL"
3. Fill in the details:
   - **Name**: `order-review-db`
   - **Database**: `order_review`
   - **User**: `order_review_user` (or your preferred name)
   - **Region**: Select closest to your users
   - **PostgreSQL Version**: 15
4. Click "Create Database"
5. Wait for the database to be ready (usually 2-3 minutes)
6. Copy the **Internal Database URL** (you'll need it in the next step)

### Step 2: Deploy Backend Service

1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure the service:
   - **Name**: `order-fulfillment-backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port 8000`
   - **Region**: Same as your database
   - **Plan**: Choose based on needs (Free/Paid)

4. Add Environment Variables (click "Add Environment Variable"):
   ```
   DATABASE_URL = [Paste the Internal Database URL from Step 1]
   ENVIRONMENT = production
   FRONTEND_URL = https://your-vercel-app.vercel.app
   CORS_ORIGINS = https://your-vercel-app.vercel.app
   ```

5. Click "Create Web Service"
6. Wait for deployment to complete (usually 3-5 minutes)
7. Once deployed, copy your backend URL (e.g., `https://order-fulfillment-backend.onrender.com`)

### Step 3: Database Migration (Important!)

The first deployment will create tables automatically via SQLAlchemy. However, if you're migrating from local SQLite:

1. In your local environment, if you had data in SQLite that you want to preserve:
   ```bash
   # Export from SQLite
   sqlite3 order_review.db ".mode csv" ".headers on" "SELECT * FROM entry;" > entries_backup.csv
   ```

2. Then import manually or use a migration script (optional - for most cases, starting fresh is fine)

### Troubleshooting Database Connection

If you see database connection errors:

1. Check that DATABASE_URL environment variable is set correctly
2. Verify the database is ready and running
3. Check the logs: `Logs` tab in Render dashboard
4. For connection pool issues, restart the service

---

## Frontend Deployment on Vercel

### Prerequisites
- Vercel account (https://vercel.com)
- GitHub repository with your code pushed

### Step 1: Deploy Frontend

1. Go to https://vercel.com/dashboard
2. Click "Add New..." → "Project"
3. Select your GitHub repository
4. Configure the project:
   - **Framework Preset**: Vite
   - **Root Directory**: `./frontend` (if backend is in root, otherwise leave as is)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

5. Click "Deploy"
6. Wait for deployment to complete
7. You'll get a URL like `https://your-project.vercel.app`

### Step 2: Add Environment Variables

1. After deployment, go to Project Settings
2. Click "Environment Variables"
3. Add:
   ```
   VITE_API_URL = https://order-fulfillment-backend.onrender.com
   ```
4. Click "Save"
5. Trigger a redeploy:
   - Go to "Deployments" tab
   - Click the three dots on the latest deployment
   - Select "Redeploy"

### Step 3: Verify Deployment

1. Visit your Vercel URL
2. Try fetching data (should show entries from your backend)
3. Test export CSV - should download without errors
4. Test export PDF - should download without errors

---

## Environment Variables Summary

### Backend (.env or Environment Variables in Render)
```
DATABASE_URL=postgresql://user:password@host:port/database
ENVIRONMENT=production
FRONTEND_URL=https://your-vercel-app.vercel.app
CORS_ORIGINS=https://your-vercel-app.vercel.app
```

### Frontend (.env.production or Environment Variables in Vercel)
```
VITE_API_URL=https://your-backend.onrender.com
```

---

## File Download Troubleshooting

### Issue: CSV/PDF downloads fail or are corrupted

**Solutions:**

1. **Check CORS headers** - The backend now includes `Access-Control-Expose-Headers: Content-Disposition`
2. **Verify content-type** - Downloads use proper MIME types (`text/csv` and `application/pdf`)
3. **Clear browser cache** - Browser cache might have old API responses
4. **Check network tab** - In browser DevTools, verify the download response includes:
   - Status: 200
   - Content-Type: `text/csv; charset=utf-8` or `application/pdf`
   - Content-Disposition: `attachment; filename=...`

### Issue: "Failed to export" error message appears

1. Check backend logs in Render dashboard
2. Verify database connection is working
3. Ensure there's data in the database (check `/entries` endpoint)
4. If error persists, database might be in sleep mode (free plan) - click "Wake" button in Render

---

## Monitoring & Maintenance

### Render Backend Monitoring
- **Logs**: Dashboard → Logs tab
- **Metrics**: Dashboard → Metrics tab
- **Restart Service**: Dashboard → Manual restart button

### Vercel Frontend Monitoring
- **Build Logs**: Deployments tab → Click deployment → Build Logs
- **Runtime Logs**: Function Logs tab
- **Analytics**: Analytics tab

### Database Health Checks
- Test the `/stats` endpoint regularly
- Monitor the `/entries` endpoint for response time
- Check Render PostgreSQL dashboard for connection count

---

## Local Development Setup

To test locally before deploying:

### Backend
```bash
cd backend

# Create .env file
cp .env.example .env
# Edit .env with local values (SQLite by default)

# Install dependencies
pip install -r requirements.txt

# Run backend
python -m uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend

# Create .env.local
cp .env.example .env.local
# Edit with VITE_API_URL=http://127.0.0.1:8000

# Install and run
npm install
npm run dev
```

---

## Common Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| CORS error | Frontend URL not in CORS_ORIGINS | Update CORS_ORIGINS in Render environment variables |
| Database connection failed | Wrong DATABASE_URL format | Verify it's PostgreSQL URL, not SQLite |
| CSV download corrupted | Wrong content-type | API includes `charset=utf-8` for CSV - update if needed |
| PDF download empty | Buffer encoding issue | PDF streaming fixed in updated main.py |
| 504 Gateway Timeout | Database connection pool exhausted | Restart backend service in Render |
| Build fails on Vercel | Node modules not installed | Check `npm install` runs in build command |

---

## Production Checklist

- [x] PostgreSQL database created on Render
- [x] Backend deployed to Render with environment variables
- [x] Frontend deployed to Vercel with VITE_API_URL set
- [x] CSV/PDF export endpoints tested
- [x] CORS properly configured
- [x] Database connection verified
- [x] File downloads tested in production
- [x] Frontend can reach backend API
- [x] Error handling implemented
- [x] Logging enabled for debugging

---

## Rolling Back Deployments

### Render Backend
1. Go to Deployments tab
2. Click on a previous deployment
3. Click "Redeploy"

### Vercel Frontend
1. Go to Deployments tab
2. Click the three dots on a previous deployment
3. Select "Promote to Production"

---

## Need Help?

- **Render Support**: https://render.com/support
- **Vercel Support**: https://vercel.com/support
- **FastAPI Docs**: https://fastapi.tiangolo.com
- **React/Vite Docs**: https://vitejs.dev
