# SevaFi Deployment Guide

## Deployment Options

### Frontend Deployment
- **Recommended**: Vercel (free tier available)
- **Alternative**: Netlify, GitHub Pages

### Backend Deployment
- **Recommended**: Railway or Render (free tier available)
- **Alternative**: Heroku, AWS, Azure

---

## OPTION 1: Deploy with Vercel (Frontend) + Railway (Backend) ⭐ RECOMMENDED

### Prerequisites
1. GitHub account
2. Vercel account (free at vercel.com)
3. Railway account (free at railway.app)

---

## STEP 1: Prepare Backend for Deployment

### 1.1 Create Railway Account
1. Go to https://railway.app
2. Sign up with GitHub
3. Create new project

### 1.2 Configure Backend Environment Variables

Create/update `.env` file in backend folder:
```
PORT=5000
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret_key
FIREBASE_API_KEY=your_firebase_key
FIREBASE_AUTH_DOMAIN=your_firebase_domain
FIREBASE_PROJECT_ID=your_firebase_project
FIREBASE_STORAGE_BUCKET=your_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
RPC_URL=https://rpc-amoy.polygon.technology
CONTRACT_ADDRESS=0x...
PINATA_JWT_TOKEN=your_pinata_token
NODE_ENV=production
```

### 1.3 Push Backend to GitHub

```bash
# In backend directory
git init
git add .
git commit -m "Initial backend commit"
git remote add origin https://github.com/YOUR_USERNAME/sevi-fi-backend.git
git push -u origin main
```

### 1.4 Deploy to Railway

1. Go to https://railway.app/dashboard
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your backend repository
4. Railway automatically detects Node.js project
5. Add environment variables in Railway dashboard
6. Railway assigns you a URL like: `https://your-app.up.railway.app`

✅ Backend deployed!

---

## STEP 2: Prepare Frontend for Deployment

### 2.1 Update API Base URL

Edit `frontend/src/services/api.js`:

```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://your-app.up.railway.app/api';
```

Create `.env` file in frontend folder:
```
VITE_API_URL=https://your-app.up.railway.app/api
VITE_RPC_URL=https://rpc-amoy.polygon.technology
```

### 2.2 Update CORS in Backend

In `backend/server.js`, update CORS:

```javascript
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://your-frontend-domain.vercel.app'
  ],
  credentials: true
}));
```

### 2.3 Push Frontend to GitHub

```bash
# In frontend directory
git init
git add .
git commit -m "Initial frontend commit"
git remote add origin https://github.com/YOUR_USERNAME/sevi-fi-frontend.git
git push -u origin main
```

### 2.4 Deploy to Vercel

1. Go to https://vercel.com
2. Click "Add New" → "Project"
3. Import GitHub repository (select frontend repo)
4. Set up environment variables:
   - `VITE_API_URL` = `https://your-app.up.railway.app/api`
   - `VITE_RPC_URL` = `https://rpc-amoy.polygon.technology`
5. Click "Deploy"
6. Vercel assigns you a URL like: `https://sevi-fi.vercel.app`

✅ Frontend deployed!

---

## Alternative: OPTION 2 - Use Render.com (Backend)

### For Backend:

1. Go to https://render.com
2. Create new "Web Service"
3. Connect GitHub repository
4. Set runtime: Node
5. Build command: `npm install`
6. Start command: `node server.js`
7. Add environment variables
8. Deploy

### For Frontend:

Same as Vercel (use Vercel for easiest deployment)

---

## OPTION 3: Docker Deployment (For Advanced Users)

### Backend Dockerfile

```dockerfile
FROM node:18

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5000

CMD ["node", "server.js"]
```

### Frontend Dockerfile

```dockerfile
FROM node:18 as builder

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

Then deploy using Docker, AWS ECS, or Kubernetes.

---

## POST-DEPLOYMENT CHECKLIST

### Backend Verification
- [ ] Backend server running
- [ ] CORS configured correctly
- [ ] MongoDB Atlas connected
- [ ] Environment variables set
- [ ] Test API endpoints:
  ```bash
  curl https://your-backend.com/api/fund-tracking/0x123
  ```

### Frontend Verification
- [ ] Frontend loads without errors
- [ ] Can navigate all pages
- [ ] API calls working
- [ ] Wallet connection working
- [ ] Console has no errors

### Security Checks
- [ ] JWT_SECRET is strong (32+ characters)
- [ ] MONGODB_URI only in production .env
- [ ] API keys not exposed in code
- [ ] CORS only allows your domain
- [ ] HTTPS enabled on both apps

---

## Environment Variables Summary

### Backend Required:
```
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/db
JWT_SECRET=your_strong_secret_32_chars_or_more
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:xxx
RPC_URL=https://rpc-amoy.polygon.technology
CONTRACT_ADDRESS=0x...
NODE_ENV=production
PINATA_JWT_TOKEN=optional
```

### Frontend Required:
```
VITE_API_URL=https://your-backend.com/api
VITE_RPC_URL=https://rpc-amoy.polygon.technology
```

---

## MongoDB Atlas Setup (If Not Done)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster (free M0 tier)
4. Create database user
5. Add IP address to whitelist (0.0.0.0/0 for testing)
6. Copy connection string
7. Replace `<password>` with your password
8. Use in `MONGODB_URI`

---

## Common Issues & Solutions

### Issue: CORS Error
**Solution**: Update backend CORS to include frontend URL:
```javascript
origin: ['https://your-frontend.vercel.app']
```

### Issue: MongoDB Connection Failed
**Solution**: 
- Check connection string is correct
- Add IP address to MongoDB Atlas whitelist
- Ensure password is URL encoded

### Issue: Frontend Can't Reach Backend
**Solution**:
- Set correct `VITE_API_URL` in frontend
- Check backend is running
- Verify CORS is enabled

### Issue: Smart Contract Events Not Working
**Solution**:
- Set correct `RPC_URL`
- Set correct `CONTRACT_ADDRESS`
- Ensure contract is deployed on that network

---

## Production Checklist

- [ ] All environment variables configured
- [ ] MongoDB Atlas set up
- [ ] Firebase configured
- [ ] Smart contract deployed
- [ ] Backend deployed and running
- [ ] Frontend deployed and running
- [ ] CORS configured
- [ ] HTTPS enabled
- [ ] API endpoints tested
- [ ] Wallet connection tested
- [ ] Error logging configured
- [ ] Monitoring enabled (Sentry, LogRocket, etc.)

---

## Monitoring & Logging (Optional)

### Add Error Tracking (Sentry)

```bash
npm install @sentry/react @sentry/tracing
```

Initialize in frontend:
```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your_sentry_dsn",
  environment: "production",
});
```

Backend:
```bash
npm install @sentry/node
```

---

## Support URLs After Deployment

- Frontend: `https://your-frontend.vercel.app`
- Backend: `https://your-backend.up.railway.app`
- API: `https://your-backend.up.railway.app/api`

---

## Quick Deploy Steps Summary

1. **Create GitHub repos** for backend and frontend
2. **Set environment variables** in both
3. **Deploy backend to Railway/Render**
4. **Deploy frontend to Vercel**
5. **Update frontend API_URL** to deployed backend
6. **Test endpoints** and features
7. **Monitor logs** for errors

---

## Next Steps After Deployment

1. Test all features on production
2. Set up domain name (optional)
3. Enable SSL certificate
4. Set up automated backups for MongoDB
5. Configure CI/CD for auto-deployments on git push
6. Set up monitoring and alerts
7. Document API for users

---

**Deployment Status**: Ready ✅
**Estimated Deployment Time**: 15-30 minutes
**Free Tier Available**: Yes (Vercel + Railway)

Need help with any specific deployment platform?
