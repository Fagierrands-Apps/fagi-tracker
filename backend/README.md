# Rider Tracker Backend

Node.js/Express backend for the Rider Tracker system.

## Features

- ✅ Device registration with auto-generated IDs (RDR_xxxxx)
- ✅ JWT authentication
- ✅ Real-time location tracking
- ✅ Offline batch sync support
- ✅ Automatic route calculation
- ✅ Stop detection
- ✅ WebSocket real-time updates
- ✅ PostgreSQL database

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup Database

Create a PostgreSQL database (Vercel Postgres recommended) and get the connection URL.

### 3. Environment Variables

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```
DATABASE_URL=postgresql://user:password@host:5432/database
JWT_SECRET=your-super-secret-jwt-key
CORS_ORIGIN=http://localhost:3000
PORT=3001
NODE_ENV=development
```

### 4. Run Database Migration

```bash
# Connect to your database and run:
psql $DATABASE_URL < schema.sql
```

### 5. Start Development Server

```bash
npm run dev
```

Server will run on `http://localhost:3001`

## API Endpoints

### Authentication

**Register Device**
```
POST /api/auth/register
Body: {
  "deviceModel": "iPhone 14",
  "osVersion": "iOS 17",
  "appVersion": "1.0.0"
}
Response: {
  "deviceId": "RDR_ABC123",
  "authToken": "jwt-token..."
}
```

**Verify Token**
```
POST /api/auth/verify
Headers: Authorization: Bearer <token>
Response: {
  "valid": true,
  "riderId": 1,
  "deviceId": "RDR_ABC123"
}
```

### Location Tracking

**Send Location**
```
POST /api/locations
Headers: Authorization: Bearer <token>
Body: {
  "latitude": 40.7128,
  "longitude": -74.0060,
  "accuracy": 10,
  "speed": 5.5,
  "batteryLevel": 85,
  "timestamp": "2026-05-29T12:00:00Z"
}
Response: {
  "success": true,
  "locationId": 123
}
```

**Batch Upload (Offline Sync)**
```
POST /api/locations/batch
Headers: Authorization: Bearer <token>
Body: {
  "locations": [
    { "latitude": 40.7128, "longitude": -74.0060, ... },
    { "latitude": 40.7129, "longitude": -74.0061, ... }
  ]
}
Response: {
  "success": true,
  "count": 2
}
```

### Rider Management

**Get All Riders**
```
GET /api/riders?active=true&limit=100
Response: {
  "riders": [
    {
      "id": 1,
      "deviceId": "RDR_ABC123",
      "deviceModel": "iPhone 14",
      "isActive": true,
      "lastSeen": "2026-05-29T12:00:00Z",
      "currentLocation": {
        "latitude": 40.7128,
        "longitude": -74.0060,
        "batteryLevel": 85,
        "timestamp": "2026-05-29T12:00:00Z"
      }
    }
  ]
}
```

**Get Rider Details**
```
GET /api/riders/:deviceId
Response: { ... rider details ... }
```

**Get Location History**
```
GET /api/riders/:deviceId/locations?date=2026-05-29&limit=1000
Response: {
  "locations": [...]
}
```

**Get Daily Route**
```
GET /api/riders/:deviceId/route?date=2026-05-29
Response: {
  "date": "2026-05-29",
  "totalDistance": 45.5,
  "totalDuration": 28800,
  "stopCount": 5,
  "stops": [...],
  "path": [...]
}
```

**Get Overview Stats**
```
GET /api/riders/stats/overview
Response: {
  "totalRiders": 10,
  "activeRiders": 7,
  "totalDistanceToday": 250.5
}
```

## WebSocket

Connect to `ws://localhost:3001/ws`

**Events from Server:**

```javascript
// Location update
{
  "type": "rider_location",
  "data": {
    "deviceId": "RDR_ABC123",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "timestamp": "2026-05-29T12:00:00Z",
    "batteryLevel": 85
  }
}

// Rider status change
{
  "type": "rider_status",
  "data": {
    "deviceId": "RDR_ABC123",
    "isActive": true,
    "lastSeen": "2026-05-29T12:00:00Z"
  }
}
```

**Send to Server:**

```javascript
// Heartbeat
{
  "type": "ping"
}
// Response: { "type": "pong" }
```

## Deploy to Vercel

### 1. Install Vercel CLI

```bash
npm install -g vercel
```

### 2. Login

```bash
vercel login
```

### 3. Setup Vercel Postgres

```bash
vercel postgres create
```

### 4. Link Project

```bash
vercel link
```

### 5. Add Environment Variables

```bash
vercel env add DATABASE_URL
vercel env add JWT_SECRET
vercel env add CORS_ORIGIN
```

### 6. Deploy

```bash
npm run build
vercel --prod
```

### 7. Run Database Migration

After deployment, connect to your Vercel Postgres and run `schema.sql`

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Express middleware
│   ├── models/          # (Future: TypeScript types)
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Helper functions
│   └── index.ts         # Entry point
├── schema.sql           # Database schema
├── package.json
├── tsconfig.json
└── vercel.json
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode (with auto-reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Testing

Test the API:

```bash
# Health check
curl http://localhost:3001/health

# Register device
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"deviceModel":"Test Device","osVersion":"1.0","appVersion":"1.0.0"}'

# Send location (use token from registration)
curl -X POST http://localhost:3001/api/locations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"latitude":40.7128,"longitude":-74.0060,"timestamp":"2026-05-29T12:00:00Z"}'
```

## License

MIT
