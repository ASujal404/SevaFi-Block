# SevaFi API Documentation

Complete API reference for all 6 features.

---

## 📋 Immutable Records API

### Get All Records
```
GET /api/immutable-records
Query Parameters:
  - type: string (donation, funds_released, funds_frozen, milestone_approved, milestone_rejected)
  - status: string (pending, confirmed, failed)
  - limit: number (default: 50)
  - offset: number (default: 0)
  - ngoAddress: string (filter by NGO)
  - donorAddress: string (filter by donor)

Response:
{
  "records": [
    {
      "_id": "...",
      "transactionHash": "0x...",
      "blockNumber": 12345,
      "from": "0x...",
      "to": "0x...",
      "value": "1000000000000000000",
      "valueInEth": 1.0,
      "type": "donation",
      "timestamp": "2024-01-15T10:30:00Z",
      "status": "confirmed"
    }
  ],
  "total": 100,
  "limit": 50,
  "offset": 0,
  "hasMore": true
}
```

### Get Specific Record
```
GET /api/immutable-records/:transactionHash

Response:
{
  "_id": "...",
  "transactionHash": "0x...",
  "blockNumber": 12345,
  "from": "0x...",
  "to": "0x...",
  "value": "1000000000000000000",
  "valueInEth": 1.0,
  "type": "donation",
  "timestamp": "2024-01-15T10:30:00Z",
  "status": "confirmed",
  "explorerUrl": "https://polygonscan.com/tx/0x...",
  "verifyUrl": "https://polygonscan.com/tx/0x..."
}
```

### Get User Transactions
```
GET /api/immutable-records/user/:walletAddress
Query Parameters:
  - limit: number (default: 50)
  - offset: number (default: 0)

Response: Same as Get All Records
```

### Record New Transaction
```
POST /api/immutable-records
Headers:
  - Authorization: Bearer <token>

Body:
{
  "transactionHash": "0x...",
  "blockNumber": 12345,
  "from": "0x...",
  "to": "0x...",
  "value": "1000000000000000000",
  "valueInEth": 1.0,
  "type": "donation",
  "milestoneId": 1,
  "timestamp": "2024-01-15T10:30:00Z",
  "gasUsed": 21000,
  "gasPrice": "20000000000"
}

Response:
{
  "message": "Transaction recorded successfully",
  "transaction": { ... }
}
```

### Get Transaction Statistics
```
GET /api/immutable-records/stats/summary

Response:
{
  "totalTransactions": 150,
  "totalAmount": 45.5,
  "byType": {
    "donation": 50,
    "funds_released": 80,
    "funds_frozen": 20
  },
  "byStatus": {
    "confirmed": 150,
    "pending": 0,
    "failed": 0
  }
}
```

---

## ⭐ Trust Score API

### Get All Trust Scores
```
GET /api/trust-scores

Response:
{
  "trustScores": [
    {
      "ngoId": "...",
      "ngoName": "NGO Name",
      "walletAddress": "0x...",
      "trustScore": 85,
      "status": "good",
      "color": "#3b82f6",
      "totalMilestones": 10,
      "approvedMilestones": 8,
      "rejectedMilestones": 2
    }
  ],
  "total": 5
}
```

### Get Detailed Trust Score
```
GET /api/trust-scores/:ngoId

Response:
{
  "ngoName": "NGO Name",
  "trustScore": 85,
  "status": "good",
  "breakdown": {
    "completionRate": 80,
    "completionScore": 32,
    "approvalSuccessRate": 80,
    "approvalScore": 32,
    "verifiedTransactions": 5,
    "transactionScore": 10,
    "totalMilestones": 10,
    "approvedMilestones": 8,
    "rejectedMilestones": 2
  }
}
```

### Recalculate Trust Score
```
POST /api/trust-scores/:ngoId/recalculate
Headers:
  - Authorization: Bearer <token>

Response:
{
  "message": "Trust score recalculated successfully",
  "trustScore": 85,
  "breakdown": { ... }
}
```

### Recalculate All Trust Scores
```
POST /api/trust-scores/recalculate-all
Headers:
  - Authorization: Bearer <token>

Response:
{
  "message": "All trust scores recalculated successfully",
  "results": [
    {
      "ngoName": "NGO 1",
      "trustScore": 85
    },
    {
      "ngoName": "NGO 2",
      "trustScore": 72
    }
  ],
  "total": 2
}
```

### Get Trust Score Distribution
```
GET /api/trust-scores/stats/distribution

Response:
{
  "excellent": 2,
  "good": 3,
  "fair": 1,
  "poor": 0,
  "critical": 0
}
```

---

## ✅ Validator API

### Get Pending Verifications
```
GET /api/validator/pending-verifications
Query Parameters:
  - limit: number (default: 50)
  - offset: number (default: 0)

Response:
{
  "milestones": [
    {
      "_id": "...",
      "milestoneId": 1,
      "description": "Build water well",
      "amount": 5.0,
      "status": "pending",
      "createdAt": "2024-01-15T10:30:00Z",
      "ngoId": {
        "_id": "...",
        "name": "NGO Name",
        "walletAddress": "0x...",
        "trustScore": 85
      }
    }
  ],
  "total": 10,
  "limit": 50,
  "offset": 0,
  "hasMore": false
}
```

### Get Pending Milestone Details
```
GET /api/validator/pending-verifications/:milestoneId
Headers:
  - Authorization: Bearer <token>

Response:
{
  "_id": "...",
  "milestoneId": 1,
  "description": "Build water well",
  "amount": 5.0,
  "status": "pending",
  "ipfsHash": "QmXxxx...",
  "createdAt": "2024-01-15T10:30:00Z",
  "ngoId": {
    "_id": "...",
    "name": "NGO Name",
    "walletAddress": "0x...",
    "trustScore": 85,
    "totalDonations": 50.0,
    "totalReleased": 40.0
  },
  "ipfsInfo": {
    "hash": "QmXxxx...",
    "gateway": "https://gateway.pinata.cloud/ipfs/QmXxxx...",
    "pinataGateway": "https://coffee-necessary-lungfish-620.mypinata.cloud/ipfs/QmXxxx..."
  }
}
```

### Approve Milestone
```
POST /api/validator/approve-milestone/:milestoneId
Headers:
  - Authorization: Bearer <token>

Body:
{
  "transactionHash": "0x...",
  "blockNumber": 12345
}

Response:
{
  "message": "Milestone approved successfully",
  "milestone": {
    "_id": "...",
    "status": "approved",
    "validatorAddress": "validator@email.com",
    "verifiedAt": "2024-01-15T10:35:00Z"
  }
}
```

### Reject Milestone
```
POST /api/validator/reject-milestone/:milestoneId
Headers:
  - Authorization: Bearer <token>

Body:
{
  "reason": "Insufficient documentation provided",
  "transactionHash": "0x...",
  "blockNumber": 12345
}

Response:
{
  "message": "Milestone rejected successfully",
  "milestone": {
    "_id": "...",
    "status": "rejected",
    "validatorAddress": "validator@email.com",
    "rejectionReason": "Insufficient documentation provided",
    "verifiedAt": "2024-01-15T10:35:00Z"
  }
}
```

### Get Verification History
```
GET /api/validator/verification-history
Headers:
  - Authorization: Bearer <token>

Query Parameters:
  - limit: number (default: 50)
  - offset: number (default: 0)

Response:
{
  "milestones": [
    {
      "_id": "...",
      "description": "Build water well",
      "amount": 5.0,
      "status": "approved",
      "verifiedAt": "2024-01-15T10:35:00Z",
      "ngoId": {
        "_id": "...",
        "name": "NGO Name",
        "walletAddress": "0x..."
      }
    }
  ],
  "total": 25,
  "limit": 50,
  "offset": 0,
  "hasMore": false
}
```

### Get Validator Statistics
```
GET /api/validator/stats
Headers:
  - Authorization: Bearer <token>

Response:
{
  "pendingVerifications": 5,
  "totalApproved": 20,
  "totalRejected": 3,
  "totalApprovedAmount": 95.5,
  "approvalRate": 87
}
```

---

## 📊 Analytics API

### Get Funds Over Time
```
GET /api/analytics/funds-over-time
Query Parameters:
  - startDate: string (ISO date, required)
  - endDate: string (ISO date, required)
  - ngoAddress: string (optional)

Response:
{
  "data": [
    {
      "date": "2024-01-15",
      "amount": 5.5,
      "cumulative": 5.5
    },
    {
      "date": "2024-01-16",
      "amount": 3.2,
      "cumulative": 8.7
    }
  ]
}
```

### Get Expense Distribution
```
GET /api/analytics/expense-distribution
Query Parameters:
  - startDate: string (ISO date, required)
  - endDate: string (ISO date, required)
  - ngoAddress: string (optional)

Response:
{
  "data": {
    "pending": {
      "count": 5,
      "amount": 25.0
    },
    "approved": {
      "count": 20,
      "amount": 95.5
    },
    "rejected": {
      "count": 3,
      "amount": 15.0
    },
    "frozen": {
      "count": 2,
      "amount": 10.0
    }
  }
}
```

### Get NGO Performance
```
GET /api/analytics/ngo-performance
Query Parameters:
  - startDate: string (ISO date, required)
  - endDate: string (ISO date, required)

Response:
{
  "data": [
    {
      "ngoName": "NGO 1",
      "walletAddress": "0x...",
      "trustScore": 85,
      "totalMilestones": 10,
      "approved": 8,
      "rejected": 2,
      "pending": 0,
      "totalAmount": 95.5,
      "approvalRate": 80,
      "totalDonations": 100.0,
      "totalReleased": 95.5,
      "totalFrozen": 4.5
    }
  ]
}
```

### Get Transaction Statistics
```
GET /api/analytics/transaction-stats
Query Parameters:
  - startDate: string (ISO date, required)
  - endDate: string (ISO date, required)

Response:
{
  "data": {
    "totalTransactions": 150,
    "totalAmount": 450.5,
    "byType": {
      "donation": {
        "count": 50,
        "amount": 200.0
      },
      "funds_released": {
        "count": 80,
        "amount": 250.5
      }
    },
    "topDonors": {
      "0xDonor1": {
        "count": 10,
        "amount": 50.0
      }
    },
    "topReceivers": {
      "0xNGO1": {
        "count": 30,
        "amount": 150.0
      }
    }
  }
}
```

### Generate Full Report
```
GET /api/analytics/report
Query Parameters:
  - startDate: string (ISO date, required)
  - endDate: string (ISO date, required)
  - ngoAddress: string (optional)

Response:
{
  "period": {
    "startDate": "2024-01-01",
    "endDate": "2024-01-31"
  },
  "fundsOverTime": [...],
  "expenseDistribution": {...},
  "transactionStats": {...},
  "ngoPerformance": [...],
  "generatedAt": "2024-01-31T23:59:59Z"
}
```

### Get Specific Chart Data
```
GET /api/analytics/chart/:chartType
Query Parameters:
  - startDate: string (ISO date, required)
  - endDate: string (ISO date, required)
  - ngoAddress: string (optional)

Chart Types:
  - funds-over-time
  - expense-distribution
  - ngo-performance
  - transaction-stats

Response: Chart-specific data
```

### Export as CSV
```
GET /api/analytics/export/csv
Query Parameters:
  - startDate: string (ISO date, required)
  - endDate: string (ISO date, required)
  - ngoAddress: string (optional)

Response: CSV file download
```

### Export as PDF
```
GET /api/analytics/export/pdf
Query Parameters:
  - startDate: string (ISO date, required)
  - endDate: string (ISO date, required)
  - ngoAddress: string (optional)

Response: JSON with report data (PDF generation on frontend)
```

---

## 🔐 Authentication

All endpoints marked with `Headers: Authorization: Bearer <token>` require Firebase authentication.

### Get Token
```javascript
// Frontend
const token = await user.getIdToken();
```

### Use Token
```javascript
// In API calls
const response = await api.get('/api/endpoint', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

---

## 📝 Error Responses

All endpoints return errors in this format:

```json
{
  "error": "Error message",
  "message": "Detailed error message"
}
```

### Common Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `409`: Conflict
- `500`: Server Error

---

## 🔄 Pagination

Endpoints with pagination support these parameters:
- `limit`: Number of records per page (default: 50)
- `offset`: Number of records to skip (default: 0)

Response includes:
- `total`: Total number of records
- `limit`: Records per page
- `offset`: Current offset
- `hasMore`: Whether more records exist

---

## 🎯 Rate Limiting

No rate limiting currently implemented. Production deployment should add:
- 100 requests per minute per IP
- 1000 requests per hour per user

---

## 📚 Example Requests

### Get All Transactions
```bash
curl -X GET "http://localhost:5000/api/immutable-records?limit=20&offset=0"
```

### Get NGO Trust Score
```bash
curl -X GET "http://localhost:5000/api/trust-scores/ngoId123"
```

### Approve Milestone
```bash
curl -X POST "http://localhost:5000/api/validator/approve-milestone/milestoneId123" \
  -H "Authorization: Bearer token" \
  -H "Content-Type: application/json" \
  -d '{"transactionHash":"0x...","blockNumber":12345}'
```

### Export Analytics
```bash
curl -X GET "http://localhost:5000/api/analytics/export/csv?startDate=2024-01-01&endDate=2024-01-31" \
  -o analytics.csv
```

---

## 🚀 Deployment

For production deployment:
1. Add rate limiting
2. Add request validation
3. Add CORS configuration
4. Add request logging
5. Add error tracking
6. Add API versioning
7. Add API documentation (Swagger/OpenAPI)

---

**API Version**: 1.0
**Last Updated**: January 2026
**Status**: Production Ready
