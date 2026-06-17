#!/bin/bash

# Quick Backend Test Script

BASE_URL="http://localhost:3000"

echo "🧪 Testing Rider Tracker Backend..."
echo ""

# Test 1: Health Check
echo "1️⃣ Testing health endpoint..."
curl -s "$BASE_URL/health" | jq .
echo ""

# Test 2: Register Device
echo "2️⃣ Registering test device..."
RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceModel": "Test Device",
    "osVersion": "1.0",
    "appVersion": "1.0"
  }')

echo "$RESPONSE" | jq .

TOKEN=$(echo "$RESPONSE" | jq -r '.authToken')
DEVICE_ID=$(echo "$RESPONSE" | jq -r '.deviceId')

if [ "$TOKEN" == "null" ]; then
  echo "❌ Registration failed"
  exit 1
fi

echo "✅ Device registered: $DEVICE_ID"
echo ""

# Test 3: Upload Location
echo "3️⃣ Uploading test location..."
curl -s -X POST "$BASE_URL/api/locations" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "latitude": -1.286389,
    "longitude": 36.817223,
    "accuracy": 10.5,
    "speed": 5.2,
    "batteryLevel": 85,
    "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%S.000Z)'"
  }' | jq .
echo ""

# Test 4: Upload Batch
echo "4️⃣ Uploading batch locations..."
curl -s -X POST "$BASE_URL/api/locations/batch" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "locations": [
      {"latitude": -1.286389, "longitude": 36.817223, "batteryLevel": 100, "timestamp": "2026-05-31T08:00:00Z"},
      {"latitude": -1.286500, "longitude": 36.817300, "batteryLevel": 99, "timestamp": "2026-05-31T08:00:30Z"},
      {"latitude": -1.286600, "longitude": 36.817400, "batteryLevel": 98, "timestamp": "2026-05-31T08:01:00Z"}
    ]
  }' | jq .
echo ""

# Test 5: Get Rider Details
echo "5️⃣ Getting rider details..."
curl -s "$BASE_URL/api/riders/$DEVICE_ID" | jq .
echo ""

# Test 6: Get Statistics
echo "6️⃣ Getting statistics..."
curl -s "$BASE_URL/api/stats/overview" | jq .
echo ""

echo "✅ All tests completed!"
echo ""
echo "📝 Summary:"
echo "  Device ID: $DEVICE_ID"
echo "  Token: ${TOKEN:0:50}..."
echo ""
echo "🔗 Test WebSocket:"
echo "  wscat -c ws://localhost:3000/ws"
