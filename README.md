# Fagi Tracker

Real-time GPS tracking system with Android app, Node.js backend, and Next.js dashboard.

## Project Structure

- `/backend` - Node.js/Express API with PostgreSQL
- `/dashboard` - Next.js web dashboard
- `/mobile` - Android app (Kotlin + Jetpack Compose)

## Quick Setup

### 1. Deploy Backend to Vercel

```bash
cd backend
vercel deploy
```

Create a Vercel Postgres database and link it to your project.

### 2. Deploy Dashboard to Vercel

```bash
cd dashboard
vercel deploy
```

### 3. Build Mobile App

Open `/mobile` in Android Studio and build the APK.

## Features

- Real-time GPS tracking
- WebSocket live updates
- Offline sync support
- Battery-aware tracking
- Route calculation
- Stop detection
