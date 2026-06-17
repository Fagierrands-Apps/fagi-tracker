import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { config } from './config/env';
import { testConnection } from './config/database';
import { initWebSocket } from './services/websocket.service';
import { errorMiddleware } from './middleware/error.middleware';

import authRoutes from './routes/auth.routes';
import locationRoutes from './routes/location.routes';
import riderRoutes from './routes/rider.routes';
import statsRoutes from './routes/stats.routes';
import riderHistoryRoutes from './routes/riderHistory';
import { clearAllData } from './controllers/adminController';

const app = express();
const server = createServer(app);

// Middleware
const corsOrigins = config.corsOrigin.split(',').map(o => o.trim());
app.use(cors({ 
  origin: corsOrigins.length > 1 ? corsOrigins : config.corsOrigin,
  credentials: true 
}));
app.use(express.json());
app.use(express.static('public'));

// Health check
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/../public/index.html');
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.get('/test', (req, res) => {
  res.json({ message: 'Backend is working!' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/riders', riderRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/rider-history', riderHistoryRoutes);
app.post('/api/admin/clear-all', clearAllData);

// Error handling
app.use(errorMiddleware);

// Initialize WebSocket
initWebSocket(server);

// Start server
async function start() {
  try {
    // Test database connection (but don't fail if it doesn't connect)
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.warn('⚠️  Database not connected - some features may not work');
    }

    server.listen(config.port, () => {
      console.log(`
🚀 Server running on port ${config.port}
📡 WebSocket available at ws://localhost:${config.port}/ws
🌍 Environment: ${config.nodeEnv}
${dbConnected ? '✅ Database connected' : '⚠️  Database not connected'}
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

export default app;
