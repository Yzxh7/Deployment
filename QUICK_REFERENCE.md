# 🚀 Deployment Quick Reference Card

## Pre-Deployment: Run This First
```bash
# Commit your changes
git add .
git commit -m "Deploy frontend to Vercel and backend to Render"
git push origin main
```

---

## STEP 1: Deploy Backend (Render) - 5 minutes

```
1. Go to: https://dashboard.render.com
2. Click: "New +" → "Web Service"
3. Select: Your GitHub repository
4. Settings:
   - Name: order-fulfillment-backend
   - Runtime: Python 3
   - Build Command: pip install -r requirements.txt
   - Start Command: uvicorn main:app --host 0.0.0.0 --port 8000
   - Region: Choose closest to your users
   - Plan: Free or Paid (choose based on needs)
5. Click: "Create Web Service"
6. Wait for: "Service is live" (usually 2-3 minutes)
7. COPY: Your backend URL from dashboard
```

**Save this URL** ↓
```
BACKEND_URL: _______________________________________________
```

---

## STEP 2: Deploy Frontend (Vercel) - 5 minutes

```
1. Go to: https://vercel.com/dashboard
2. Click: "Add New..." → "Project"
3. Select: Your GitHub repository
4. Settings:
   - Framework: Vite
   - Root Directory: ./frontend (if separate directory)
   - Build Command: npm run build
   - Output Directory: dist
5. Click: "Deploy"
6. Wait for: "Deployment ready" (usually 2-3 minutes)
7. COPY: Your frontend URL from dashboard
```

**Save this URL** ↓
```
FRONTEND_URL: _______________________________________________
```

---

## STEP 3: Add Environment Variable to Frontend - 2 minutes

```
1. Go to: Vercel Dashboard → Your Project
2. Click: "Settings"
3. Click: "Environment Variables"
4. Add:
   - Name: VITE_API_URL
   - Value: [BACKEND_URL from STEP 1 above]
5. Click: "Save"
6. Click: "Deployments" tab
7. Find latest deployment → Click three dots → "Redeploy"
8. Wait for redeploy to complete
```

---

## STEP 4: Test Everything - 5 minutes

### Test in Browser
```
1. Go to: [FRONTEND_URL from STEP 2]
2. Wait for page to load (check Network tab: no CORS errors)
3. Verify you see data loading
4. Click: "Export CSV" button
   ✅ Should download review_report.csv
   ✅ Should have data in it
5. Click: "Export PDF" button
   ✅ Should download review_report.pdf
   ✅ Should open in PDF reader
```

### Quick Test Commands (Optional)
```bash
# Test backend is running
curl https://[YOUR_BACKEND_URL]/

# Test stats endpoint
curl https://[YOUR_BACKEND_URL]/stats

# Test CSV export
curl https://[YOUR_BACKEND_URL]/export/csv -I

# Test PDF export
curl https://[YOUR_BACKEND_URL]/export/pdf -I
```

---

## ✅ Success Checklist

- [ ] Backend deployed to Render
- [ ] Frontend deployed to Vercel
- [ ] Frontend URL can reach backend (no CORS errors)
- [ ] CSV export downloads correctly
- [ ] PDF export downloads correctly
- [ ] All data displays properly
- [ ] No errors in browser console
- [ ] Render backend logs show no errors

---

## 🆘 Quick Troubleshooting

### "Cannot reach backend / 404 errors"
```
→ Check VITE_API_URL in Vercel environment variables
→ Verify backend URL is correct and service is running
→ Redeploy frontend
```

### "CSV/PDF downloads empty or fail"
```
→ Check Render backend logs for errors
→ Try hard refresh: Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)
→ Clear browser cache and try again
→ See FILE_DOWNLOAD_TROUBLESHOOTING.md for detailed help
```

### "Page shows error loading data"
```
→ Check Render backend is "Live" in dashboard
→ Verify VITE_API_URL is set in Vercel environment
→ Check browser console for CORS or network errors
→ Restart backend service in Render (click "Restart")
```

---

## 📱 Production URLs

After deployment, bookmark these:

```
Production Frontend: _______________________________________________
Production Backend:  _______________________________________________

Render Dashboard:    https://dashboard.render.com
Vercel Dashboard:    https://vercel.com/dashboard
```

---

## 📚 Documentation

If you run into issues, check these files:

| File | When to Use |
|------|------------|
| `DEPLOYMENT_GUIDE.md` | Detailed instructions for any step |
| `FILE_DOWNLOAD_TROUBLESHOOTING.md` | CSV/PDF download issues |

---

## ⏱️ Estimated Total Time: 15-20 minutes

- Step 1 (Backend): 5 min (includes deploy time)
- Step 2 (Frontend): 5 min (includes deploy time)
- Step 3 (Frontend Env): 2 min (includes redeploy time)
- Step 4 (Testing): 5 min
- **Total: ~20 minutes** ✅

---

## 📝 Important Notes

- **Data Storage**: SQLite database persists on Render as long as the container doesn't restart
- **Free Plan**: Render free tier services spin down after 15 min of inactivity (data persists but won't respond until woken)
- **Scaling**: Upgrade Render plan if you need always-on service for production
- **CORS**: Backend allows requests from localhost and *.vercel.app domains

---

## 🔐 Security Reminders

- ✅ Never commit secrets to GitHub
- ✅ Secrets are not in source code
- ✅ CORS restricted to Vercel and localhost
- ✅ Only GET and PATCH methods allowed

---

## 🎉 You're Done!

Your Order Fulfillment Review application is now:
- ✅ Running in production on Render (backend)
- ✅ Serving users on Vercel (frontend)
- ✅ Using SQLite for persistent data
- ✅ Exporting CSV and PDF successfully
- ✅ Properly secured with CORS restrictions

**Celebrate! 🚀**

---

**Last Updated**: May 25, 2026
**Quick Reference v2.0 (SQLite)**
