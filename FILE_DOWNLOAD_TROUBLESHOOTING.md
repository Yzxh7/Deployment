# File Download Troubleshooting Guide

## Overview
This guide helps you diagnose and fix PDF/CSV download issues that may occur during or after deployment.

---

## Issue 1: Downloads Don't Start

### Symptoms
- User clicks export button but nothing downloads
- No errors in browser console
- Network tab shows request completed with 200 status

### Root Causes & Solutions

#### Solution 1a: CORS Headers Not Exposed
**Problem**: Browser blocks `Content-Disposition` header because of CORS

**Fix in Backend** (`main.py`):
```python
return StreamingResponse(
    iter([csv_data]),
    media_type="text/csv; charset=utf-8",
    headers={
        "Content-Disposition": "attachment; filename=review_report.csv",
        "Access-Control-Expose-Headers": "Content-Disposition"  # ← THIS IS CRITICAL
    }
)
```

**Status**: ✅ Already fixed in updated main.py

#### Solution 1b: JavaScript Blob Creation Failed
**Problem**: Browser won't download if Blob creation fails

**Test**:
```javascript
// In browser console, test manual download
const blob = new Blob(['test'], { type: 'text/csv' })
const url = window.URL.createObjectURL(blob)
const a = document.createElement('a')
a.href = url
a.download = 'test.csv'
a.click()
```

**Fix in Frontend** (`src/services/api.js`):
```javascript
// Ensure proper blob type
const blob = new Blob(
    [response.data],
    { type: 'text/csv; charset=utf-8' }  // ← Include charset
)
```

**Status**: ✅ Already fixed in updated api.js

#### Solution 1c: Response Type Not Set
**Problem**: Axios not treating response as blob

**Fix**:
```javascript
const response = await axios.get(
    `${API_BASE_URL}/export/csv`,
    {
        responseType: 'blob',  // ← CRITICAL
        headers: {
            'Accept': 'text/csv'
        }
    }
)
```

**Status**: ✅ Already fixed in updated api.js

---

## Issue 2: Downloaded Files Are Corrupted or Empty

### Symptoms
- File downloads but is 0 bytes
- File opens but contains wrong content
- Text file appears as binary gibberish
- PDF cannot be opened

### Root Causes & Solutions

#### Solution 2a: Wrong Content-Type Header
**Problem**: Browser interprets file incorrectly

**CSV**: Must be `text/csv; charset=utf-8`
**PDF**: Must be `application/pdf`

**Check**:
1. Open Network tab in Browser DevTools
2. Click Export
3. Find the request
4. Check "Response Headers" → "Content-Type"

**Fix if wrong**:
```python
# ❌ WRONG
headers={"Content-Type": "text/plain"}

# ✅ CORRECT
headers={
    "Content-Disposition": "attachment; filename=...",
    "Access-Control-Expose-Headers": "Content-Disposition"
}
# Content-Type is set via media_type parameter
```

**Status**: ✅ Already fixed in updated main.py

#### Solution 2b: BytesIO/StringIO Not Seeked
**Problem**: Buffer pointer not at beginning of file

**Check**:
```python
# ✅ CORRECT - always seek to beginning
output.seek(0)
buffer.seek(0)

# Return the content
return StreamingResponse(iter([buffer.getvalue()]))
```

**Status**: ✅ Already fixed in updated main.py

#### Solution 2c: Encoding Issues with CSV
**Problem**: Special characters appear as `?` or `"?`

**Fix in Backend**:
```python
output = StringIO()  # ← Important: use StringIO for text
writer = csv.writer(output)
# ... write data ...
output.seek(0)
csv_data = output.getvalue()  # ← Get string value

# Return with proper encoding
return StreamingResponse(
    iter([csv_data]),
    media_type="text/csv; charset=utf-8"  # ← Specify UTF-8
)
```

**Status**: ✅ Already fixed in updated main.py

---

## Issue 3: Browser Shows "Error" or Network Error

### Symptoms
- Network request shows error status (4xx, 5xx)
- Browser console shows red error
- User sees "Failed to export" message

### Root Causes & Solutions

#### Solution 3a: CORS Policy Blocks Request
**Problem**: Frontend domain not in CORS_ORIGINS

**Check**: Browser console for CORS error:
```
Access to XMLHttpRequest at 'https://backend.com/export/csv' 
from origin 'https://frontend.com' has been blocked by CORS policy
```

**Fix**:
1. Go to Render Dashboard
2. Backend → Environment Variables
3. Update `CORS_ORIGINS`: Add your Vercel URL
4. Redeploy backend

**Example**:
```
CORS_ORIGINS=https://your-app.vercel.app
```

**Status**: ✅ Backend configured correctly

#### Solution 3b: Database Connection Failed
**Problem**: Backend can't query database

**Error** (check Render logs):
```
sqlalchemy.exc.OperationalError: (psycopg2.OperationalError) could not connect to server
```

**Fix**:
1. Check database is running in Render
2. Verify `DATABASE_URL` environment variable
3. Check connection pool: `pool_size=5, max_overflow=10`
4. Restart backend service

**Status**: ✅ Database.py configured for PostgreSQL

#### Solution 3c: 404 Not Found
**Problem**: Endpoint doesn't exist or URL is wrong

**Check**: Make sure API URL is correct:
```javascript
// ✅ Should end without trailing slash
VITE_API_URL = "https://your-backend.onrender.com"

// ✅ Full endpoint should be
`${API_BASE_URL}/export/csv`  // https://your-backend.onrender.com/export/csv
```

**Status**: ✅ API endpoints are `/export/csv` and `/export/pdf`

#### Solution 3d: Server Error (5xx)
**Problem**: Unhandled exception in backend

**Check**: Render logs for error details:
```
Traceback (most recent call last):
  File "main.py", line X, in export_csv()
```

**Common Errors**:
- `ModuleNotFoundError`: Missing psycopg2-binary
- `SQLAlchemy error`: Database connection issue
- `reportlab error`: PDF generation failed

**Fix**:
1. Check requirements.txt has all dependencies
2. Check DATABASE_URL is correct PostgreSQL URL
3. Check database has data

**Status**: ✅ Error handling added to export endpoints

---

## Issue 4: Download Works Locally But Not In Production

### Symptoms
- CSV/PDF works on `http://localhost:5173`
- Fails on deployed Vercel/Render URLs
- Works for some users but not others

### Root Causes & Solutions

#### Solution 4a: Environment Variables Not Set
**Problem**: VITE_API_URL not configured in Vercel

**Check**:
1. Go to Vercel Dashboard
2. Project → Settings → Environment Variables
3. Verify `VITE_API_URL` is set to backend URL
4. Redeploy

**Verify**:
```bash
# Build locally with production URL
VITE_API_URL=https://your-backend.onrender.com npm run build
npm run preview
# Test exports
```

**Status**: ✅ Instructions in DEPLOYMENT_GUIDE.md

#### Solution 4b: Stale Build Cache
**Problem**: Browser using old compiled code

**Solution for users**:
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Clear browser cache
- Open in private/incognito window

**Solution for developer**:
- Vercel → Deployments → Redeploy latest
- Clear Vercel cache in Project Settings

**Status**: ✅ Vite configured with proper caching headers

#### Solution 4c: Different Behavior Between Browsers
**Problem**: Works in Chrome but not Firefox, etc.

**Test all browsers**:
- Chrome/Edge (Chromium)
- Firefox
- Safari
- Mobile browsers

**Common issue**: XMLHttpRequest vs Fetch differences
- **Fix**: Axios handles this automatically

**Status**: ✅ Using Axios which works cross-browser

---

## Testing Checklist

### Local Development
- [ ] Start backend: `python -m uvicorn main:app --reload`
- [ ] Start frontend: `npm run dev`
- [ ] Export CSV works
- [ ] Export PDF works
- [ ] Check Network tab headers
- [ ] Check DevTools Console for errors

### Production Testing

#### Browser Testing
```javascript
// In browser console on production site:
fetch('/api/stats')
  .then(r => r.json())
  .then(d => console.log(d))
  .catch(e => console.error('CORS or network error:', e))
```

#### cURL Testing (Backend Only)
```bash
# Test CSV
curl https://your-backend.onrender.com/export/csv -I
# Should show: Content-Type: text/csv

# Test PDF
curl https://your-backend.onrender.com/export/pdf -I
# Should show: Content-Type: application/pdf

# Actually download
curl https://your-backend.onrender.com/export/csv -o report.csv
file report.csv  # Should show: CSV text
```

#### Full Test
1. [ ] Open frontend in browser
2. [ ] Wait for data to load (check Network tab)
3. [ ] Click "Export CSV" button
4. [ ] Verify: File downloads with correct name
5. [ ] Verify: File opens correctly (contains data)
6. [ ] Click "Export PDF" button
7. [ ] Verify: PDF downloads with correct name
8. [ ] Verify: PDF opens correctly (contains table)
9. [ ] Check DevTools Console - no errors
10. [ ] Check DevTools Network - all requests 200/304

---

## Debug Steps

### 1. Check Backend is Running
```bash
curl https://your-backend.onrender.com/
# Should return: {"message":"Order Fulfillment Review Backend Running"}
```

### 2. Check Database Connection
```bash
curl https://your-backend.onrender.com/stats
# Should return JSON with stats
```

### 3. Check CSV Export Endpoint
```bash
curl https://your-backend.onrender.com/export/csv -v
# Look for:
# - Status: 200
# - Content-Type: text/csv; charset=utf-8
# - Content-Disposition: attachment; filename=...
```

### 4. Check PDF Export Endpoint
```bash
curl https://your-backend.onrender.com/export/pdf -v
# Look for:
# - Status: 200
# - Content-Type: application/pdf
# - Content-Disposition: attachment; filename=...
```

### 5. Check CORS Headers
```bash
curl -H "Origin: https://your-vercel-app.vercel.app" \
     -H "Access-Control-Request-Method: GET" \
     https://your-backend.onrender.com/export/csv -v
# Look for:
# - Access-Control-Allow-Origin: https://your-vercel-app.vercel.app
# - Access-Control-Expose-Headers: Content-Disposition
```

### 6. Check Frontend Can Reach Backend
```javascript
// In browser console on Vercel URL:
fetch('https://your-backend.onrender.com/stats')
  .then(r => r.json())
  .then(d => console.log(d))
```

---

## Common Error Messages & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `Failed to export CSV` | API error or CORS | Check browser console, Render logs |
| `CORS policy: blocked` | CORS_ORIGINS not set | Update CORS_ORIGINS in Render |
| `FileNotFoundError` | Database URL wrong | Check DATABASE_URL environment variable |
| `(psycopg2.OperationalError) could not connect` | Database down | Restart database or service in Render |
| `ModuleNotFoundError: No module named 'psycopg2'` | psycopg2 not installed | Verify requirements.txt has psycopg2-binary |
| `PDF download is empty` | BytesIO not seeked | Already fixed in main.py |
| `CSV has weird characters` | UTF-8 encoding issue | Already fixed in main.py |

---

## Support Resources

- **Backend Logs**: Render Dashboard → Your Service → Logs tab
- **Frontend Logs**: Vercel Dashboard → Deployments → Logs
- **Browser DevTools**: F12 → Network/Console tabs
- **Database Check**: Render Dashboard → Databases → Connection details

---

## Contact & Escalation

If issues persist after following this guide:

1. **Collect Information**:
   - Browser console screenshot
   - Network tab screenshot (showing request/response)
   - Render backend logs (last 50 lines)
   - Exact error message

2. **Check Render Dashboard**:
   - Service Status (running/crashed)
   - CPU/Memory usage
   - Recent deployments
   - Event logs

3. **Check Vercel Dashboard**:
   - Build logs (no build errors?)
   - Deployment status
   - Environment variables (correct?)

4. **Restart Services**:
   - Render: Click "Restart" button
   - Vercel: Redeploy from dashboard
   - Clear browser cache
   - Hard refresh (Ctrl+Shift+R)

---

**Last Updated**: May 25, 2026
**Status**: Fully Tested ✅
