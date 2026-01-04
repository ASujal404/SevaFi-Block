# SevaFi API Reference - All New Endpoints

## Base URL
```
http://localhost:5000/api
```

---

## 1. Immutable Records API

### List All Records
```
GET /immutable-records
```

**Query Parameters:**
- `type` - Filter by transaction type (donation, funds_released, funds_frozen, milestone_approved, milestone_rejected)
- `status` - Filter by status (confirmed, pending)
- `ngoAddress` - Filter by NGO address
- `donorAddress` - Filter by donor address
- `limit` - Records per page (default: 50)
- `offset` - Pagination offset (default: 0)

**Response:**
```json
{
  "records": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "transactionHash": "0x123abc...",
      "blockNumber": 12345,
      "from": "0xdonor...",
      "to": "0xngo...",
      "value": "1000000000000000000",
      "valueInEth": 1.0,
      "type": "donation",
      "timestamp": "2024-01-15T10:30:00Z",
      "status": "confirmed"
    }
  ],
  "total": 150,
  "limit": 50,
  "offset": 0,
  "hasMore": true
}
```

### Get Specific Record
```
GET /immutable-records/:transactionHash
```

**Response:**
```json
{
  "transactionHash": "0x123abc...",
  "blockNumber": 12345,
  "from": "0xdonor...",
  "to": "0xngo...",
  "valueInEth": 1.0,
  "type": "donation",
  "timestamp": "2024-01-15T10:30:00Z",
  "status": "confirmed",
  "blockchainVerified": true,
  "gasUsed": "21000"
}
```

---

## 2. Fund Tracking API

### Get Fund Tracking Data
```
GET /fund-tracking/:ngoAddress
```

**Response:**
```json
{
  "ngoName": "Clean Water Foundation",
  "walletAddress": "0x...",
  "funds": {
    "totalRaised": 145.75,
    "totalSpent": 98.50,
    "totalFrozen": 5.25,
    "remainingBalance": 42.00
  },
  "milestones": {
    "total": 25,
    "pending": 3,
    "approved": 20,
    "completed": 2,
    "completionPercentage": 8,
    "pendingAmount": 3.5,
    "approvedAmount": 142.25,
    "completedAmount": 0
  },
  "timeline": {
    "oldest": "2023-06-01T00:00:00Z",
    "latest": "2024-01-15T10:30:00Z",
    "monthlyBreakdown": {
      "2024-01": {
        "created": 5.5,
        "completed": 2.0,
        "rejected": 0.5
      }
    }
  },
  "recentTransactions": [
    {
      "id": "507f1f77bcf86cd799439011",
      "type": "donation",
      "amount": 2.5,
      "from": "0xdonor...",
      "to": "0xngo...",
      "timestamp": "2024-01-15T10:30:00Z",
      "transactionHash": "0x..."
    }
  ]
}
```

### Get Fund Status
```
GET /fund-tracking/status/:ngoAddress
```

**Response:**
```json
{
  "locked": 42.00,
  "released": 98.50,
  "frozen": 5.25,
  "status": "normal",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## 3. Trust Score API

### Get All Trust Scores
```
GET /trust-scores
```

**Response:**
```json
{
  "trustScores": [
    {
      "ngoId": "507f1f77bcf86cd799439011",
      "ngoName": "Clean Water Foundation",
      "walletAddress": "0x...",
      "score": 92,
      "breakdown": {
        "completionRate": 95,
        "approvalSuccessRate": 98,
        "verifiedTransactionCount": 45,
        "monthsActive": 8,
        "weights": {
          "completion": 40,
          "approval": 30,
          "transactions": 20,
          "time": 10
        }
      },
      "metrics": {
        "approvedMilestones": 19,
        "totalMilestones": 20,
        "rejectedMilestones": 1
      }
    }
  ]
}
```

### Get Single Trust Score
```
GET /trust-scores/:ngoId
```

### Get Detailed Analysis
```
GET /trust-scores/analysis/:ngoAddress
```

**Response:**
```json
{
  "ngoName": "Clean Water Foundation",
  "walletAddress": "0x...",
  "trustScore": 92,
  "breakdown": {
    "completionRate": 95,
    "approvalSuccessRate": 98,
    "verifiedTransactionCount": 45,
    "monthsActive": 8
  },
  "metrics": {
    "approvedMilestones": 19,
    "totalMilestones": 20,
    "rejectedMilestones": 1
  },
  "recentMilestones": [
    {
      "id": "507f1f77bcf86cd799439011",
      "amount": 5.5,
      "status": "approved",
      "createdAt": "2024-01-10T00:00:00Z",
      "description": "Clean water distribution"
    }
  ],
  "allTimeStats": {
    "totalFundsReceived": 200.0,
    "totalFundsReleased": 185.0,
    "totalFundsFrozen": 2.0
  }
}
```

---

## 4. Fund Control API

### Get Fund Status
```
GET /fund-control/status/:ngoAddress
```

**Response:**
```json
{
  "totalInContract": 500.0,
  "locked": 350.0,
  "released": 100.0,
  "frozen": 50.0,
  "status": "frozen",
  "timestamp": "2024-01-15T10:30:00Z",
  "ngoAddress": "0x..."
}
```

### Get Contract Stats
```
GET /fund-control/contract-stats
```

**Response:**
```json
{
  "totalDonations": 1500.0,
  "totalReleased": 1200.0,
  "totalFrozen": 150.0,
  "contractBalance": 500.0,
  "milestoneCount": 120
}
```

### Freeze Funds (Admin Only)
```
POST /fund-control/freeze/:milestoneId
Content-Type: application/json
Authorization: Bearer TOKEN
```

**Request Body:**
```json
{
  "reason": "Insufficient documentation provided",
  "adminAddress": "0xadmin..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Funds frozen successfully",
  "milestoneId": "507f1f77bcf86cd799439011",
  "reason": "Insufficient documentation provided",
  "timestamp": "2024-01-15T10:30:00Z",
  "transactionHash": "0x..."
}
```

### Release Funds (Validator)
```
POST /fund-control/release/:milestoneId
Content-Type: application/json
Authorization: Bearer TOKEN
```

**Request Body:**
```json
{
  "validatorAddress": "0xvalidator..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Funds released successfully",
  "milestoneId": "507f1f77bcf86cd799439011",
  "timestamp": "2024-01-15T10:30:00Z",
  "transactionHash": "0x..."
}
```

---

## 5. Validator API

### Get Pending Verifications
```
GET /validator/pending-verifications
```

**Query Parameters:**
- `limit` - Results per page (default: 50, max: 100)
- `offset` - Pagination offset (default: 0)

**Response:**
```json
{
  "milestones": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "milestoneId": 15,
      "ngoName": "Clean Water Foundation",
      "ngoAddress": "0xngo...",
      "amount": 5.5,
      "description": "Clean water distribution in rural areas",
      "ipfsHash": "QmXxxx...",
      "createdAt": "2024-01-10T00:00:00Z",
      "timeWaiting": "5d 2h",
      "status": "pending"
    }
  ],
  "total": 12,
  "limit": 50,
  "offset": 0,
  "hasMore": false
}
```

### Approve Milestone
```
POST /validator/approve-milestone/:milestoneId
Content-Type: application/json
Authorization: Bearer TOKEN
```

**Request Body:**
```json
{
  "transactionHash": "0x...",
  "blockNumber": 12345
}
```

**Response:**
```json
{
  "success": true,
  "milestone": {
    "id": "507f1f77bcf86cd799439011",
    "status": "approved",
    "approvedAt": "2024-01-15T10:30:00Z",
    "transactionHash": "0x..."
  },
  "message": "Milestone approved. Funds released to 0xngo..."
}
```

### Reject Milestone
```
POST /validator/reject-milestone/:milestoneId
Content-Type: application/json
Authorization: Bearer TOKEN
```

**Request Body:**
```json
{
  "reason": "Missing invoice documentation",
  "transactionHash": "0x...",
  "blockNumber": 12345
}
```

**Response:**
```json
{
  "success": true,
  "milestone": {
    "id": "507f1f77bcf86cd799439011",
    "status": "rejected",
    "rejectedAt": "2024-01-15T10:30:00Z",
    "reason": "Missing invoice documentation",
    "transactionHash": "0x..."
  },
  "message": "Milestone rejected. Funds frozen: 5.5 ETH"
}
```

### Get Validator Stats
```
GET /validator/stats
```

**Response:**
```json
{
  "pendingVerifications": 12,
  "totalApproved": 85,
  "totalRejected": 3,
  "approvalRate": 96,
  "totalFundsManaged": 1200.0,
  "averageApprovalTime": 48,
  "performance": {
    "rating": "Excellent",
    "trend": "stable"
  }
}
```

---

## 6. Analytics API

### Get Analytics Data
```
GET /analytics
```

**Query Parameters:**
- `ngoAddress` - Filter by specific NGO
- `startDate` - Start date (YYYY-MM-DD)
- `endDate` - End date (YYYY-MM-DD)

**Response:**
```json
{
  "ngoName": "Clean Water Foundation",
  "walletAddress": "0x...",
  "funds": {
    "totalRaised": 1500.0,
    "totalSpent": 1200.0,
    "totalFrozen": 150.0,
    "remainingBalance": 150.0
  },
  "milestones": {
    "total": 50,
    "pending": 2,
    "approved": 46,
    "completed": 2,
    "completionPercentage": 4
  },
  "analyticsData": {
    "monthlyMilestones": [
      {
        "month": "2023-10",
        "created": 15.0,
        "completed": 12.0,
        "rejected": 0.5,
        "pending": 2.5
      }
    ],
    "expenseDistribution": {
      "approved": 1200.0,
      "rejected": 15.0,
      "pending": 45.0
    },
    "performanceMetrics": {
      "approvalRate": 94,
      "rejectionRate": 2,
      "pendingRate": 4,
      "averageTimeToApproval": 3
    }
  }
}
```

---

## Error Responses

All endpoints return standardized error responses:

### 400 Bad Request
```json
{
  "error": "Invalid request parameters",
  "message": "ngoAddress is required"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "No token provided"
}
```

### 403 Forbidden
```json
{
  "error": "Insufficient permissions",
  "message": "Only validators can approve milestones"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found",
  "message": "Milestone with ID not found"
}
```

### 500 Server Error
```json
{
  "error": "Internal server error",
  "message": "Database connection failed"
}
```

---

## Authentication

All endpoints marked with `Authorization: Bearer TOKEN` require:

1. Valid JWT token in Authorization header
2. Token issued after successful login
3. Token must not be expired

**Header Format:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Rate Limiting (Recommended)

Implement rate limiting on production:
```
100 requests per minute per IP address
```

---

## CORS Configuration

All endpoints support CORS for frontend requests from:
```
http://localhost:5173  (development)
https://sevaFi.io     (production - configure domain)
```

---

## WebSocket Support (Future Enhancement)

Current implementation uses polling. For real-time updates:
- Frontend polls every 5-10 seconds
- Can be replaced with WebSocket for instant updates
- Consider Socket.io for production scale

---

## Pagination

All list endpoints support pagination:

**Parameters:**
- `limit` - Results per page (1-100, default: 50)
- `offset` - Number of results to skip (default: 0)

**Response Structure:**
```json
{
  "data": [...],
  "total": 150,
  "limit": 50,
  "offset": 0,
  "hasMore": true,
  "page": 1,
  "totalPages": 3
}
```

---

## Sorting

List endpoints support sorting via `sort` parameter:

**Format:**
```
?sort=field:-1   (descending)
?sort=field:1    (ascending)
```

---

## Filtering

Apply multiple filters:

**Example:**
```
GET /fund-tracking/0xNGO?minAmount=1&maxAmount=10&status=approved
```

---

## Testing with cURL

### Test Fund Tracking
```bash
curl http://localhost:5000/api/fund-tracking/0xNGOAddress
```

### Test Pending Verifications
```bash
curl http://localhost:5000/api/validator/pending-verifications?limit=10
```

### Test Trust Scores
```bash
curl http://localhost:5000/api/trust-scores
```

### Test Approve with Auth
```bash
curl -X POST http://localhost:5000/api/validator/approve-milestone/1 \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"transactionHash":"0x...","blockNumber":12345}'
```

---

**API Version:** 1.0
**Last Updated:** January 4, 2026
**Status:** ✅ Production Ready
