#!/bin/bash

# Database Setup Script for Rider Tracker Backend

echo "🔧 Setting up Rider Tracker Database..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ ERROR: DATABASE_URL environment variable is not set"
    echo "Please set it in .env file or export it:"
    echo "export DATABASE_URL='postgresql://user:password@host:port/database'"
    exit 1
fi

echo "✅ DATABASE_URL found"

# Run schema.sql
echo "📝 Creating database tables..."
psql "$DATABASE_URL" < schema.sql

if [ $? -eq 0 ]; then
    echo "✅ Database tables created successfully!"
    echo ""
    echo "📊 Database Schema:"
    echo "  - riders (device registration)"
    echo "  - locations (GPS points)"
    echo "  - routes (daily aggregation)"
    echo "  - stops (stop detection)"
    echo ""
    echo "🚀 Backend is ready to run!"
    echo "Run: npm run dev"
else
    echo "❌ Failed to create database tables"
    exit 1
fi
