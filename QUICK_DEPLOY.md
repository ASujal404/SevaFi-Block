# 🚀 Quick Deployment Steps

## 1️⃣ Prerequisites (5 minutes)
- GitHub account (github.com)
- Railway account (railway.app - free)
- Vercel account (vercel.com - free)
- MongoDB Atlas account (mongodb.com - free)

## 2️⃣ MongoDB Setup (5 minutes)
```
1. Go to mongodb.com/cloud/atlas
2. Create cluster (free M0 tier)
3. Create user with password
4. Whitelist 0.0.0.0/0 for testing
5. Copy connection string: mongodb+srv://user:pass@cluster.mongodb.net/db
```

## 3️⃣ Backend Deployment (10 minutes)

### Push to GitHub
```bash
cd backend
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/sevi-fi-backend.git
git branch -M main
git push -u origin main
```

### Deploy to Railway
1. Go to railway.app/dashboard
2. Create new project
3. Connect GitHub → select backend repo
4. Add environment variables (from .env.production):
   - MONGODB_URI
   - JWT_SECRET
   - FIREBASE_* (all variables)
   - RPC_URL
   - CONTRACT_ADDRESS
5. Deploy
6. **Note the deployed URL** (e.g., `https://your-app.up.railway.app`)

## 4️⃣ Frontend Deployment (10 minutes)

### Update API URL
Edit `frontend/.env.production`:
```
VITE_API_BASE_URL=https://your-app.up.railway.app/api
VITE_RPC_URL=https://rpc-amoy.polygon.technology
```

### Push to GitHub
```bash
cd frontend
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/sevi-fi-frontend.git
git branch -M main
git push -u origin main
```

### Deploy to Vercel
1. Go to vercel.com
2. Click "Add New" → "Project"
3. Import GitHub repo (sevi-fi-frontend)
4. Add environment variables:
   - VITE_API_BASE_URL=https://[backend-url]/api
   - VITE_RPC_URL=https://rpc-amoy.polygon.technology
5. Deploy
6. **Note the frontend URL** (e.g., `https://your-app.vercel.app`)

## 5️⃣ Verification (5 minutes)

### Test Backend
```bash
curl https://your-backend.railway.app/api
# Should return success message
```

### Test Frontend
1. Open https://your-frontend.vercel.app
2. Check browser console (F12) - should be clean
3. Click a feature card - should display component
4. Try wallet connection
5. Navigate all pages - should work smoothly

## ✅ Done!

Your app is now deployed to production!

**Frontend**: https://your-frontend.vercel.app
**Backend**: https://your-backend.railway.app
**API**: https://your-backend.railway.app/api

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS Error | Update backend CORS to include vercel.app domain |
| MongoDB Error | Check connection string and IP whitelist |
| API 404 | Verify VITE_API_BASE_URL matches deployed backend |
| Build Failed | Check build logs in Vercel dashboard |
| Components Not Loading | Ensure backend API is returning data |

---

## Total Time: ~35 minutes
## Cost: Free (both platforms have free tiers)

Questions? Check DEPLOYMENT_GUIDE.md for detailed instructions.
