# Pre-Deployment Checklist

## Backend Preparation (Render)

### Code Changes
- [x] Updated `database.py` to support PostgreSQL
- [x] Added environment variable support with `python-dotenv`
- [x] Updated CORS configuration to use `CORS_ORIGINS` from environment
- [x] Fixed CSV export with proper error handling and streaming
- [x] Fixed PDF export with proper error handling and streaming
- [x] Added `psycopg2-binary` to requirements.txt for PostgreSQL support
- [x] Wrapped file responses with proper media types and headers

### Configuration Files
- [x] Created `render.yaml` with database configuration
- [x] Created `.env.example` with template variables
- [x] Created `.env.production` with instructions

### Before Deploying
- [ ] Commit all changes to GitHub: `git add . && git commit -m "Prepare for Render deployment"`
- [ ] Push to GitHub: `git push origin main`
- [ ] Test locally with PostgreSQL (optional):
  ```bash
  # Start local PostgreSQL, then:
  export DATABASE_URL=postgresql://user:password@localhost:5432/test_db
  python -m uvicorn main:app --reload
  ```

---

## Frontend Preparation (Vercel)

### Code Changes
- [x] Updated `vite.config.js` with production build optimization
- [x] Updated `api.js` with proper error handling for file downloads
- [x] Added axios interceptor for error logging
- [x] Ensured blob types are set correctly for CSV and PDF
- [x] Added cleanup timers for object URLs (prevents memory leaks)

### Configuration Files
- [x] Created `vercel.json` with build configuration
- [x] Created `.env.example` with template variables
- [x] Created `.env.production` with instructions

### Before Deploying
- [ ] Test build locally: `npm run build`
- [ ] Test build output: `npm run preview`
- [ ] Verify no build errors or warnings
- [ ] Check that API calls in built version work correctly
- [ ] Commit all changes: `git add . && git commit -m "Prepare for Vercel deployment"`
- [ ] Push to GitHub: `git push origin main`

---

## Deployment Steps

### Step 1: Create Database on Render (5 mins)
- [ ] Create PostgreSQL database on Render
- [ ] Copy the Internal Database URL
- [ ] Save for next step

### Step 2: Deploy Backend (10 mins)
- [ ] Create Web Service on Render
- [ ] Connect GitHub repository
- [ ] Set up environment variables (use `DATABASE_URL` from Step 1)
- [ ] Set `FRONTEND_URL` to temporary placeholder (update after Vercel deployment)
- [ ] Start deployment
- [ ] Wait for success
- [ ] Copy backend URL (e.g., `https://order-fulfillment-backend.onrender.com`)

### Step 3: Deploy Frontend (5 mins)
- [ ] Create project on Vercel
- [ ] Connect GitHub repository
- [ ] Set build settings (default should work)
- [ ] Add environment variable: `VITE_API_URL` = backend URL from Step 2
- [ ] Start deployment
- [ ] Wait for success
- [ ] Copy frontend URL (e.g., `https://your-app.vercel.app`)

### Step 4: Update Backend CORS (2 mins)
- [ ] Go back to Render backend settings
- [ ] Update environment variables:
  - `FRONTEND_URL` = frontend URL from Step 3
  - `CORS_ORIGINS` = frontend URL from Step 3
- [ ] Trigger redeploy (in Deployments tab)

### Step 5: Test Production (5 mins)
- [ ] Open frontend in browser
- [ ] [ ] Verify data loads (check `/entries` endpoint)
- [ ] [ ] Verify stats display correctly
- [ ] [ ] Test CSV export
- [ ] [ ] Test PDF export
- [ ] [ ] Check browser DevTools Network tab for proper download headers
- [ ] [ ] Verify no CORS errors in console
- [ ] [ ] Check backend logs for errors

---

## Post-Deployment Validation

### Backend Tests
```bash
# Check backend health
curl https://your-backend.onrender.com/

# Check stats endpoint
curl https://your-backend.onrender.com/stats

# Check entries endpoint
curl https://your-backend.onrender.com/entries

# Test CSV export (downloads file)
curl https://your-backend.onrender.com/export/csv -O

# Test PDF export (downloads file)
curl https://your-backend.onrender.com/export/pdf -O
```

### Frontend Tests
- [ ] All data displays correctly
- [ ] Sorting/filtering works
- [ ] Entry detail view works
- [ ] Updating entry status works
- [ ] CSV export downloads without errors
- [ ] PDF export downloads without errors
- [ ] No console errors in DevTools
- [ ] Page loads within 2 seconds

### Monitoring Setup
- [ ] Enable error tracking (optional: Sentry, Datadog)
- [ ] Check Render logs periodically
- [ ] Check Vercel Analytics
- [ ] Set up notifications for deployment failures

---

## Troubleshooting Issues Before Deployment

### Backend Issues
```bash
# Check if requirements.txt installs correctly
pip install -r requirements.txt

# Check if imports work
python -c "from fastapi import FastAPI; from sqlalchemy import create_engine"

# Check if code has syntax errors
python -m py_compile main.py
```

### Frontend Issues
```bash
# Check if npm install works
npm install

# Check if build works
npm run build

# Check if preview works
npm run preview
```

### Environment Variable Issues
- [ ] `.env.example` files exist with placeholders
- [ ] No secrets committed to GitHub
- [ ] All required variables documented

---

## Rollback Plan

If something goes wrong after deployment:

1. **Backend (Render)**
   - Go to Deployments tab
   - Select previous working deployment
   - Click Redeploy

2. **Frontend (Vercel)**
   - Go to Deployments tab
   - Select previous working deployment
   - Click Promote to Production

3. **Database**
   - Export current data before making changes
   - Render PostgreSQL has automatic backups

---

## Performance Optimization (Optional)

### Backend Optimizations
- [ ] Add caching headers to CSV/PDF endpoints
- [ ] Implement pagination for large entry lists
- [ ] Add database indexes
- [ ] Monitor connection pool usage

### Frontend Optimizations
- [ ] Enable code splitting (already in vite.config.js)
- [ ] Minimize bundle size
- [ ] Add service worker for offline support
- [ ] Implement lazy loading for components

---

## Security Checklist

- [x] No hardcoded secrets in code
- [x] CORS restricted to frontend domain
- [x] Environment variables for sensitive data
- [x] HTTPS enabled (automatic with Render/Vercel)
- [x] Database password protected
- [ ] Regular security updates for dependencies
- [ ] Monitor for CVEs in dependencies

---

## Support & Documentation

- Render Docs: https://render.com/docs
- Vercel Docs: https://vercel.com/docs
- FastAPI: https://fastapi.tiangolo.com
- SQLAlchemy: https://docs.sqlalchemy.org
- PostgreSQL: https://www.postgresql.org/docs

---

## Quick Reference URLs

After deployment, save these:

```
Backend URL: https://order-fulfillment-backend.onrender.com
Frontend URL: https://your-project.vercel.app

Render Dashboard: https://dashboard.render.com
Vercel Dashboard: https://vercel.com/dashboard
```

---

**Last Updated**: May 25, 2026
**Status**: Ready for Deployment ✅
