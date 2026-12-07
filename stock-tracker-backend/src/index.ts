import dotenv from 'dotenv';
const envPath = process.env.NODE_ENV === 'test' ? '.env.test' : '.env.local';
dotenv.config({ path: envPath });
import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { initializeDatabase, closeDatabase } from './db/connection.js';
import { stopCopilotClient } from './services/copilot-insights.js';
import { authenticateRequest } from './auth.js';
import cashRoutes from './routes/cash.js';
import stockRoutes from './routes/stocks.js';
import lotsRoutes from './routes/lots.js';
import displayLotsRoutes from './routes/display-lots.js';
import userSettingsRoutes from './routes/user-settings.js';
import tickerPreferencesRoutes from './routes/ticker-preferences.js';
import portfolioInsightsRoutes, { reviewRouter } from './routes/portfolio-insights.js';
import messagesRoutes from './routes/messages.js';
import pushRoutes from './routes/push.js';
import watchlistRoutes from './routes/watchlist.js';
import simulationRoutes from './routes/simulation.js';
import sectorPerformanceRoutes from './routes/sector-performance.js';


const app: Express = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.use(authenticateRequest);

// Routes
app.use('/api/cash', cashRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/lots', lotsRoutes);
app.use('/api/display-lots', displayLotsRoutes);
app.use('/api/user-settings', userSettingsRoutes);
app.use('/api/ticker-preferences', tickerPreferencesRoutes);
app.use('/api/portfolio-insights', portfolioInsightsRoutes);
app.use('/api/portfolio-review', reviewRouter);
app.use('/api/messages', messagesRoutes);
app.use('/api/push', pushRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/simulation', simulationRoutes);
app.use('/api/sector-performance', sectorPerformanceRoutes);

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

export async function startServer() {
  try {
    await initializeDatabase();

    return app.listen(PORT, () => {
      console.log(`\n🚀 Stock Tracker API running on http://localhost:${PORT}`);
      console.log(`📊 Database: ${process.env.DB_NAME || 'StockTracker'}`);
      console.log(`🔌 Frontend: ${process.env.FRONTEND_URL || 'http://localhost:5173'}\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await stopCopilotClient();
  await closeDatabase();
  process.exit(0);
});

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
