# Authentication Architecture

Visual overview of the authentication system architecture.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              AuthProvider (Context)                      │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ State:                                             │  │   │
│  │  │ - currentUser (Firebase user)                      │  │   │
│  │  │ - userData (MongoDB user)                          │  │   │
│  │  │ - loading, error                                   │  │   │
│  │  │                                                    │  │   │
│  │  │ Methods:                                           │  │   │
│  │  │ - signup(email, password, name)                    │  │   │
│  │  │ - login(email, password)                           │  │   │
│  │  │ - signInWithGoogle()                               │  │   │
│  │  │ - logout()                                         │  │   │
│  │  │ - updateUserRole(role)                             │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                    │
│         ┌────────────────────┼────────────────────┐              │
│         │                    │                    │              │
│    ┌────▼────┐         ┌────▼────┐         ┌────▼────┐         │
│    │  Login  │         │ Signup  │         │  Role   │         │
│    │  Page   │         │  Page   │         │Selection│         │
│    └────┬────┘         └────┬────┘         └────┬────┘         │
│         │                    │                    │              │
│         └────────────────────┼────────────────────┘              │
│                              │                                    │
│                    ┌─────────▼──────────┐                        │
│                    │ ProtectedRoute     │                        │
│                    │ (Route Guard)      │                        │
│                    └─────────┬──────────┘                        │
│                              │                                    │
│         ┌────────────────────┼────────────────────┐              │
│         │                    │                    │              │
│    ┌────▼────┐         ┌────▼────┐         ┌────▼────┐         │
│    │ Donor   │         │   NGO   │         │Validator│         │
│    │Dashboard│         │Dashboard│         │Dashboard│         │
│    └─────────┘         └─────────┘         └─────────┘         │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/HTTPS
                              │
┌─────────────────────────────▼─────────────────────────────────────┐
│                    Firebase Authentication                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────────┐         ┌──────────────────────┐        │
│  │  Email/Password      │         │   Google OAuth       │        │
│  │  Authentication      │         │   (Sign in with      │        │
│  │                      │         │    Google)           │        │
│  └──────────────────────┘         └──────────────────────┘        │
│                                                                     │
│  Returns: Firebase ID Token (JWT)                                 │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ ID Token
                              │
┌─────────────────────────────▼─────────────────────────────────────┐
│                    Backend (Express.js)                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │              Auth Middleware                                 │ │
│  │  - Verify Firebase ID Token                                 │ │
│  │  - Extract user UID                                         │ │
│  │  - Attach to request                                        │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                              │                                     │
│         ┌────────────────────┼────────────────────┐               │
│         │                    │                    │               │
│    ┌────▼────────┐      ┌────▼────────┐     ┌────▼────────┐     │
│    │ POST /auth/ │      │ GET /auth/  │     │ PUT /auth/  │     │
│    │ register    │      │ me          │     │ profile     │     │
│    └────┬────────┘      └────┬────────┘     └────┬────────┘     │
│         │                    │                    │               │
│         └────────────────────┼────────────────────┘               │
│                              │                                     │
│                    ┌─────────▼──────────┐                         │
│                    │  MongoDB           │                         │
│                    │  User Collection   │                         │
│                    │                    │                         │
│                    │ - firebaseUid      │                         │
│                    │ - email            │                         │
│                    │ - displayName      │                         │
│                    │ - photoURL         │                         │
│                    │ - role             │                         │
│                    │ - createdAt        │                         │
│                    └────────────────────┘                         │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## Authentication Flow Sequence

```
User                Frontend              Firebase            Backend
  │                   │                      │                  │
  │─── Visit App ────→│                      │                  │
  │                   │                      │                  │
  │                   │─ Check Auth State ──→│                  │
  │                   │                      │                  │
  │                   │← Return User/Null ───│                  │
  │                   │                      │                  │
  │                   │─ Fetch User Data ────────────────────→  │
  │                   │                      │                  │
  │                   │← Return User Data ───────────────────←  │
  │                   │                      │                  │
  │─ Click Sign Up ──→│                      │                  │
  │                   │                      │                  │
  │─ Enter Email/Pass │                      │                  │
  │─ Click Create ───→│                      │                  │
  │                   │─ Create User ───────→│                  │
  │                   │                      │                  │
  │                   │← Return ID Token ────│                  │
  │                   │                      │                  │
  │                   │─ Register User ──────────────────────→  │
  │                   │ (with ID Token)      │                  │
  │                   │                      │                  │
  │                   │← User Created ───────────────────────←  │
  │                   │                      │                  │
  │─ Select Role ────→│                      │                  │
  │                   │─ Update Role ────────────────────────→  │
  │                   │                      │                  │
  │                   │← Role Updated ───────────────────────←  │
  │                   │                      │                  │
  │← Redirect Home ───│                      │                  │
  │                   │                      │                  │
  │─ Access Protected │                      │                  │
  │   Route ─────────→│                      │                  │
  │                   │─ Send ID Token ──────────────────────→  │
  │                   │                      │                  │
  │                   │                      │  Verify Token    │
  │                   │                      │  Check Role      │
  │                   │                      │                  │
  │                   │← Return Data ────────────────────────←  │
  │                   │                      │                  │
  │← Display Data ────│                      │                  │
  │                   │                      │                  │
```

## Data Flow

### Signup Flow

```
User Input
    │
    ├─ Email/Password
    │   └─→ Firebase Auth
    │       └─→ Create User
    │           └─→ Return ID Token
    │               └─→ Backend Register
    │                   └─→ MongoDB Save
    │                       └─→ Return User Data
    │
    └─ Google OAuth
        └─→ Firebase Auth
            └─→ Google Consent
                └─→ Return ID Token
                    └─→ Backend Register
                        └─→ MongoDB Save
                            └─→ Return User Data
```

### Login Flow

```
User Input
    │
    ├─ Email/Password
    │   └─→ Firebase Auth
    │       └─→ Verify Credentials
    │           └─→ Return ID Token
    │               └─→ Backend Fetch User
    │                   └─→ MongoDB Query
    │                       └─→ Return User Data
    │
    └─ Google OAuth
        └─→ Firebase Auth
            └─→ Google Consent
                └─→ Return ID Token
                    └─→ Backend Fetch User
                        └─→ MongoDB Query
                            └─→ Return User Data
```

### Protected Route Flow

```
User Accesses Route
    │
    └─→ ProtectedRoute Component
        │
        ├─ Check currentUser
        │   ├─ If null → Redirect to /login
        │   └─ If exists → Continue
        │
        ├─ Check userData
        │   ├─ If loading → Show spinner
        │   └─ If loaded → Continue
        │
        └─ Check requiredRole
            ├─ If role matches → Render component
            └─ If role doesn't match → Redirect to /
```

## Component Hierarchy

```
App
├── AuthProvider
│   └── WalletProvider
│       └── AlertProvider
│           └── Router
│               └── Layout
│                   ├── Navigation
│                   │   ├── Logo
│                   │   ├── Nav Links
│                   │   └── Auth UI
│                   │       ├── User Profile (if logged in)
│                   │       ├── Logout Button (if logged in)
│                   │       └── Sign In/Up Buttons (if not logged in)
│                   │
│                   ├── Routes
│                   │   ├── /login → Login
│                   │   ├── /signup → Signup
│                   │   ├── /role-selection → ProtectedRoute → RoleSelection
│                   │   ├── / → LandingPage
│                   │   ├── /donor → ProtectedRoute (role: donor) → DonorDashboard
│                   │   ├── /ngo → ProtectedRoute (role: ngo) → NGODashboard
│                   │   └── /validator → ProtectedRoute (role: validator) → ValidatorDashboard
│                   │
│                   └── Footer
```

## State Management

```
AuthContext
├── currentUser (Firebase User)
│   ├── uid
│   ├── email
│   ├── displayName
│   ├── photoURL
│   └── getIdToken()
│
├── userData (MongoDB User)
│   ├── id
│   ├── firebaseUid
│   ├── email
│   ├── displayName
│   ├── photoURL
│   └── role
│
├── loading (boolean)
├── error (string)
│
└── Methods
    ├── signup(email, password, displayName)
    ├── login(email, password)
    ├── signInWithGoogle()
    ├── logout()
    └── updateUserRole(role)
```

## API Request/Response

### Register Request

```
POST /api/auth/register
Authorization: Bearer {idToken}

{
  "uid": "firebase-uid",
  "email": "user@example.com",
  "displayName": "User Name",
  "photoURL": "https://...",
  "role": "donor"
}
```

### Register Response

```
200 OK

{
  "message": "User registered/updated successfully",
  "user": {
    "id": "mongodb-id",
    "firebaseUid": "firebase-uid",
    "email": "user@example.com",
    "displayName": "User Name",
    "photoURL": "https://...",
    "role": "donor"
  }
}
```

### Get User Request

```
GET /api/auth/me
Authorization: Bearer {idToken}
```

### Get User Response

```
200 OK

{
  "user": {
    "id": "mongodb-id",
    "firebaseUid": "firebase-uid",
    "email": "user@example.com",
    "displayName": "User Name",
    "photoURL": "https://...",
    "role": "donor"
  }
}
```

## Security Layers

```
┌─────────────────────────────────────────────────────────┐
│ Layer 1: Firebase Authentication                        │
│ - Secure password hashing                               │
│ - OAuth 2.0 for Google                                  │
│ - ID token generation (JWT)                             │
└─────────────────────────────────────────────────────────┘
                          │
┌─────────────────────────▼─────────────────────────────────┐
│ Layer 2: Token Verification                              │
│ - Verify ID token signature                              │
│ - Check token expiration                                 │
│ - Extract user UID                                       │
└─────────────────────────▼─────────────────────────────────┘
                          │
┌─────────────────────────▼─────────────────────────────────┐
│ Layer 3: Route Protection                                │
│ - Check authentication status                            │
│ - Verify role-based access                               │
│ - Redirect unauthorized users                            │
└─────────────────────────▼─────────────────────────────────┘
                          │
┌─────────────────────────▼─────────────────────────────────┐
│ Layer 4: Data Validation                                 │
│ - Input validation                                       │
│ - Type checking                                          │
│ - Sanitization                                           │
└─────────────────────────────────────────────────────────────┘
```

## Token Lifecycle

```
User Signs In
    │
    └─→ Firebase Issues ID Token
        │
        ├─ Expires in: 1 hour
        ├─ Contains: uid, email, claims
        └─ Stored in: Browser memory + localStorage
            │
            ├─ Sent with every API request
            │   └─→ Backend verifies token
            │       ├─ Valid → Process request
            │       └─ Invalid → Return 401
            │
            └─ Before expiration
                └─→ Firebase auto-refreshes
                    └─→ New token issued
                        └─→ Seamless to user
```

## Error Handling Flow

```
User Action
    │
    └─→ Try/Catch Block
        │
        ├─ Firebase Error
        │   └─→ Map to user-friendly message
        │       └─→ Show in Alert
        │
        ├─ Network Error
        │   └─→ Show connection error
        │       └─→ Retry option
        │
        ├─ Validation Error
        │   └─→ Show field-specific error
        │       └─→ Highlight field
        │
        └─ Server Error
            └─→ Show generic error
                └─→ Log to console
```

## Deployment Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    Production                            │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Frontend (Vercel/Netlify/S3+CloudFront)           │ │
│  │ - React app                                        │ │
│  │ - Firebase SDK                                     │ │
│  │ - HTTPS only                                       │ │
│  └────────────────────────────────────────────────────┘ │
│                          │                               │
│                          │ HTTPS                         │
│                          │                               │
│  ┌────────────────────────▼────────────────────────────┐ │
│  │ Backend (Heroku/AWS/DigitalOcean)                  │ │
│  │ - Express.js server                                │ │
│  │ - Firebase Admin SDK                               │ │
│  │ - HTTPS only                                       │ │
│  └────────────────────────▼────────────────────────────┘ │
│                          │                               │
│                          │ Secure Connection             │
│                          │                               │
│  ┌────────────────────────▼────────────────────────────┐ │
│  │ Database (MongoDB Atlas)                           │ │
│  │ - User collection                                  │ │
│  │ - Encrypted at rest                                │ │
│  │ - Backup enabled                                   │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Firebase (Google Cloud)                            │ │
│  │ - Authentication service                           │ │
│  │ - OAuth provider                                   │ │
│  │ - Token management                                 │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

This architecture provides a secure, scalable authentication system that integrates seamlessly with your existing SevaFi application.
