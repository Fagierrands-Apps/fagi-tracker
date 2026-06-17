# Rider Tracker Backend - Setup & Testing Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment Variables
Create `.env` file:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/rider_tracker
JWT_SECRET=your-super-secret-key-change-this
CORS_ORIGIN=*
PORT=3000
NODE_ENV=development
```

### 3. Setup Database
```bash
./setup-db.sh
```

Or manually:
```bash
psql $DATABASE_URL < schema.sql
```

### 4. Start Development Server
```bash
npm run dev
```

Server will run on `http://localhost:3000`

---

## 📡 API Endpoints

### Authentication

**Register Device**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "deviceModel": "Samsung Galaxy S21",
    "osVersion": "Android 12",
    "appVersion": "1.0.0"
  }'
```

Response:
```json
{
  "deviceId": "RDR_abc123",
  "authToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Verify Token**
```bash
curl -X POST http://localhost:3000/api/auth/verify \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### Locations

**Upload Single Location**
```bash
curl -X POST http://localhost:3000/api/locations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "latitude": -1.286389,
    "longitude": 36.817223,
    "accuracy": 10.5,
    "speed": 5.2,
    "batteryLevel": 85,
    "timestamp": "2026-05-31T10:30:00.000Z"
  }'
```

**Upload Batch Locations**
```bash
curl -X POST http://localhost:3000/api/locations/batch \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "locations": [
      {
        "latitude": -1.286389,
        "longitude": 36.817223,
        "accuracy": 10.5,
        "speed": 5.2,
        "batteryLevel": 85,
        "timestamp": "2026-05-31T10:30:00.000Z"
      },
      {
        "latitude": -1.286500,
        "longitude": 36.817300,
        "accuracy": 12.0,
        "speed": 6.1,
        "batteryLevel": 84,
        "timestamp": "2026-05-31T10:30:30.000Z"
      }
    ]
  }'
```

---

### Riders

**Get All Riders**
```bash
curl http://localhost:3000/api/riders
```

**Get Rider Details**
```bash
curl http://localhost:3000/api/riders/RDR_abc123
```

**Get Rider Locations**
```bash
# All locations
curl http://localhost:3000/api/riders/RDR_abc123/locations

# Locations for specific date
curl http://localhost:3000/api/riders/RDR_abc123/locations?date=2026-05-31

# With limit
curl http://localhost:3000/api/riders/RDR_abc123/locations?limit=100
```

**Get Rider Route**
```bash
curl http://localhost:3000/api/riders/RDR_abc123/route?date=2026-05-31
```

Response:
```json
{
  "date": "2026-05-31",
  "startTime": "2026-05-31T08:00:00Z",
  "endTime": "2026-05-31T17:30:00Z",
  "totalDistance": 45.5,
  "totalDuration": 34200,
  "stopCount": 3,
  "path": [
    {
      "latitude": -1.286389,
      "longitude": 36.817223,
      "timestamp": "2026-05-31T08:00:00Z",
      "speed": 0,
      "battery_level": 100
    }
  ],
  "stops": []
}
```

---

### Statistics

**Get Overview Stats**
```bash
curl http://localhost:3000/api/stats/overview
```

Response:
```json
{
  "totalRiders": 25,
  "activeRiders": 12,
  "totalDistanceToday": 450.5
}
```

---

## 🔌 WebSocket

### Connect to WebSocket
```javascript
const ws = new WebSocket('ws://localhost:3000/ws');

ws.onopen = () => {
  console.log('Connected to WebSocket');
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  
  if (message.type === 'rider_location') {
    console.log('Location update:', message.data);
    // { deviceId, latitude, longitude, timestamp, batteryLevel }
  }
  
  if (message.type === 'rider_status') {
    console.log('Status update:', message.data);
    // { deviceId, isActive, lastSeen }
  }
};

// Send ping
ws.send(JSON.stringify({ type: 'ping' }));
```

---

## 🧪 Testing

### Test Device Registration
```bash
# Save response to file
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"deviceModel":"Test Device","osVersion":"1.0","appVersion":"1.0"}' \
  > response.json

# Extract token
TOKEN=$(cat response.json | jq -r '.authToken')
DEVICE_ID=$(cat response.json | jq -r '.deviceId')

echo "Device ID: $DEVICE_ID"
echo "Token: $TOKEN"
```

### Test Location Upload
```bash
# Upload test location
curl -X POST http://localhost:3000/api/locations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "latitude": -1.286389,
    "longitude": 36.817223,
    "batteryLevel": 85,
    "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%S.000Z)'"
  }'
```

### Test Batch Upload (Simulate 1 hour of tracking)
```bash
curl -X POST http://localhost:3000/api/locations/batch \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "locations": [
      {"latitude": -1.286389, "longitude": 36.817223, "batteryLevel": 100, "timestamp": "2026-05-31T08:00:00Z"},
      {"latitude": -1.286500, "longitude": 36.817300, "batteryLevel": 99, "timestamp": "2026-05-31T08:00:30Z"},
      {"latitude": -1.286600, "longitude": 36.817400, "batteryLevel": 98, "timestamp": "2026-05-31T08:01:00Z"},
      {"latitude": -1.286700, "longitude": 36.817500, "batteryLevel": 97, "timestamp": "2026-05-31T08:01:30Z"},
      {"latitude": -1.286800, "longitude": 36.817600, "batteryLevel": 96, "timestamp": "2026-05-31T08:02:00Z"}
    ]
  }'
```

### Test Route Calculation
```bash
# Get today's route
curl "http://localhost:3000/api/riders/$DEVICE_ID/route?date=$(date +%Y-%m-%d)"
```

### Test WebSocket
```bash
# Install wscat if not installed
npm install -g wscat

# Connect to WebSocket
wscat -c ws://localhost:3000/ws

# Send ping
> {"type":"ping"}

# You should receive pong
< {"type":"pong"}
```

---

## 📊 Database Queries

### Check Riders
```sql
SELECT * FROM riders ORDER BY created_at DESC LIMIT 10;
```

### Check Locations
```sql
SELECT * FROM locations ORDER BY timestamp DESC LIMIT 10;
```

### Check Routes
```sql
SELECT * FROM routes ORDER BY date DESC LIMIT 10;
```

### Get Today's Stats
```sql
SELECT 
  COUNT(DISTINCT rider_id) as active_riders,
  SUM(total_distance) as total_distance,
  AVG(total_distance) as avg_distance
FROM routes 
WHERE date = CURRENT_DATE;
```

---

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Check if tables exist
psql $DATABASE_URL -c "\dt"
```

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### WebSocket Not Working
- Check if server is running
- Verify WebSocket path is `/ws`
- Check browser console for errors
- Test with `wscat` first

---

## 🚀 Deployment (Vercel)

### 1. Install Vercel CLI
```bash
npm install -g vercel
```

### 2. Login to Vercel
```bash
vercel login
```

### 3. Create Postgres Database
```bash
# In Vercel dashboard:
# Storage > Create Database > Postgres
# Copy DATABASE_URL
```

### 4. Set Environment Variables
```bash
vercel env add DATABASE_URL
vercel env add JWT_SECRET
vercel env add CORS_ORIGIN
```

### 5. Deploy
```bash
vercel --prod
```

### 6. Setup Database Tables
```bash
# Connect to Vercel Postgres
psql "YOUR_VERCEL_DATABASE_URL" < schema.sql
```

---

## ✅ Production Checklist

- [ ] Environment variables set in Vercel
- [ ] Database tables created
- [ ] JWT_SECRET is strong and unique
- [ ] CORS_ORIGIN set to dashboard URL
- [ ] Test all API endpoints
- [ ] Test WebSocket connection
- [ ] Monitor logs for errors
- [ ] Test with mobile app

---

## 📝 API Response Codes

- `200` - Success
- `400` - Bad Request (invalid data)
- `401` - Unauthorized (invalid/missing token)
- `404` - Not Found
- `500` - Server Error

---

## 🔐 Security Notes

- JWT tokens expire in 365 days
- All location endpoints require authentication
- CORS is configured for dashboard access
- Database uses parameterized queries (SQL injection safe)
- Passwords/secrets should never be committed to git

---

## 📞 Support

For issues or questions:
1. Check logs: `npm run dev` output
2. Check database: `psql $DATABASE_URL`
3. Test endpoints with curl
4. Verify environment variables

---

**Backend is ready! Start the server and test with the mobile app.**
