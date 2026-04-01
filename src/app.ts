import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import integrationRoutes from './routes/integrations';
import syncJobRoutes from './routes/syncJobs';
import webhookRoutes from './routes/webhooks';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'SyncForge', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/sync', syncJobRoutes);
app.use('/api/webhooks', webhookRoutes);

// Error handler
app.use(errorHandler);

export default app;
