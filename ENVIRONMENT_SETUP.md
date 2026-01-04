# Environment Variables - Production Setup Guide

## 🔐 Backend Environment Variables (.env.production)

Place this file in `backend/` folder:

```bash
# ==================== SERVER CONFIG ====================
PORT=3000
NODE_ENV=production

# ==================== DATABASE ====================
# Get from MongoDB Atlas: https://mongodb.com/cloud/atlas
# Connection string format:
# mongodb+srv://username:password@cluster-name.mongodb.net/database-name?retryWrites=true&w=majority
MONGODB_URI=mongodb+srv://your_username:your_password@your-cluster.mongodb.net/sevafidb?retryWrites=true&w=majority

# ==================== AUTHENTICATION ====================
# Generate a strong JWT secret (at least 32 characters)
# Use: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=your_jwt_secret_key_at_least_32_characters_long
JWT_EXPIRE=7d

# ==================== FIREBASE ADMIN ====================
# Get from Firebase Console > Project Settings > Service Accounts
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Private_Key_Here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com

# ==================== WEB3 / BLOCKCHAIN ====================
# Get RPC from Infura: https://infura.io
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY

# Your wallet private key (for contract deployment only)
# ⚠️ NEVER share this publicly
PRIVATE_KEY=0xyour_wallet_private_key_here

# Contract address after deployment
CONTRACT_ADDRESS=0x...your_deployed_contract_address

# ==================== CORS ====================
# Set to your frontend domain (from Vercel)
CORS_ORIGIN=https://your-frontend-domain.vercel.app
CORS_CREDENTIALS=true

# ==================== EMAIL (OPTIONAL) ====================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=noreply@sevafiapp.com

# ==================== LOGGING ====================
LOG_LEVEL=info
LOG_FILE=logs/server.log

# ==================== BLOCKCHAIN EXPLORER ====================
BLOCKCHAIN_EXPLORER=https://sepolia.etherscan.io
```

---

## 🎨 Frontend Environment Variables (.env.production)

Place this file in `frontend/` folder:

```bash
# ==================== API BASE URL ====================
# Set to your Railway backend URL
VITE_API_BASE_URL=https://your-railway-backend.up.railway.app

# ==================== WEB3 / RPC ====================
# Get from Infura: https://infura.io
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY

# Smart contract address
VITE_CONTRACT_ADDRESS=0x...your_deployed_contract_address

# ==================== FIREBASE ====================
# Get from Firebase Console > Project Settings
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_FIREBASE_API_KEY=AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdefghijklmnop
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# ==================== APP CONFIG ====================
VITE_APP_NAME=SevaFi
VITE_APP_ENV=production
VITE_VERSION=1.0.0
```

---

## 📋 How to Get Each Variable

### MongoDB Atlas

1. Go to https://mongodb.com/cloud/atlas
2. Create cluster (M0 FREE)
3. Click "Connect"
4. Select "Drivers"
5. Copy connection string
6. Replace `<password>` and `<username>`

**Format:**
```
mongodb+srv://username:password@cluster-name.mongodb.net/sevafidb?retryWrites=true&w=majority
```

### Firebase Credentials

1. Go to https://firebase.google.com
2. Create project
3. Go to Project Settings ⚙️
4. Tab: "Service Accounts"
5. Click "Generate New Private Key"
6. Copy values from JSON

**For Admin (Backend):**
- `FIREBASE_PROJECT_ID`: "projectId" field
- `FIREBASE_PRIVATE_KEY`: "private_key" field
- `FIREBASE_CLIENT_EMAIL`: "client_email" field

**For Web (Frontend):**
1. Go to Project Settings > General tab
2. Scroll to "Your apps"
3. Select Web app
4. Copy firebaseConfig object values

### Infura RPC

1. Go to https://infura.io
2. Sign up
3. Create new project
4. Select "Ethereum" → "Sepolia"
5. Copy HTTPS endpoint

**Format:**
```
https://sepolia.infura.io/v3/YOUR_PROJECT_ID
```

### JWT Secret Generation

```bash
# Option 1: Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Option 2: OpenSSL
openssl rand -hex 32
```

---

## 🔒 Security Tips

✅ **DO:**
- Use strong, random secrets
- Store `.env` files locally only
- Use different secrets per environment
- Rotate secrets regularly
- Never commit `.env` to git
- Use different Firebase/MongoDB users per environment

❌ **DON'T:**
- Share secrets in Slack/Discord
- Commit `.env` files
- Use the same key for dev and production
- Use simple passwords like "password123"
- Display private keys in logs

---

## 🚀 Deployment Platforms Integration

### Railway - Add Variables

1. Dashboard → Your Project
2. Variables tab
3. Add each key=value pair
4. Auto-redeploys on change

### Vercel - Add Variables

1. Dashboard → Your Project
2. Settings → Environment Variables
3. Add key=value pairs
4. Select which environments (Production/Preview/Development)
5. Redeploy for changes to take effect

### Local Development

Create `.env.local` in each folder (not committed):

```bash
# backend/.env.local
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sevafidb
JWT_SECRET=dev-secret-key
# ... other vars ...

# frontend/.env.local
VITE_API_BASE_URL=http://localhost:5000
# ... other vars ...
```

---

## ✅ Verification Checklist

After setting up environment variables:

- [ ] Backend connects to MongoDB (check logs)
- [ ] Frontend can reach backend API
- [ ] Firebase authentication works
- [ ] Web3 RPC connection works
- [ ] No "undefined" errors in console
- [ ] All features load data correctly

---

## 🆘 Troubleshooting

### "Cannot read property 'xxx' of undefined"
- Missing environment variable
- Variable name typo (case-sensitive)
- Variable not loaded in app restart

### CORS Error
- `CORS_ORIGIN` in backend doesn't match frontend URL
- Typos in domain URL

### MongoDB Connection Failed
- Wrong username/password
- IP not whitelisted (add 0.0.0.0/0)
- Connection string typo
- Database doesn't exist

### Firebase Error
- Wrong API key
- Project doesn't exist
- Missing Firebase configuration

---

## 📚 Reference

- **Railway Docs**: https://docs.railway.app/guides/variables
- **Vercel Docs**: https://vercel.com/docs/concepts/projects/environment-variables
- **Firebase Docs**: https://firebase.google.com/docs/web/setup
- **MongoDB Docs**: https://docs.atlas.mongodb.com/security/connect-to-mongodb-deployment/

---

*Setup complete! You're ready to deploy!* 🎉
