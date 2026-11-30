import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import healthRoutes from './src/routes/healthRoutes.js';
import assistantRoutes from './src/routes/assistantRoutes.js';
import schemeRoutes from './src/routes/schemeRoutes.js';
import farmerRoutes from './src/routes/farmerRoutes.js';
import applicationRoutes from './src/routes/applicationRoutes.js';
import financeRoutes from './src/routes/financeRoutes.js';
import agriRoutes from './src/routes/agriRoutes.js';
import telephonyRoutes from './src/routes/telephonyRoutes.js';
import { errorHandler } from './src/middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Security Headers
app.use(helmet());

// CORS Configuration
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);

// JSON Body Parser
app.use(express.json());

// Request logging in development
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/schemes', schemeRoutes);
app.use('/api/farmer', farmerRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/agri', agriRoutes);
app.use('/api/telephony', telephonyRoutes);

// Root Fallback Route
app.get('/', (req, res) => {
  res.json({
    name: 'KisanSetu AI API',
    version: '1.0.0',
    description: 'Multilingual, Voice-First Agricultural Assistance Platform API',
    endpoints: {
      health: '/api/health',
      databaseHealth: '/api/health/db',
      servicesHealth: '/api/health/services',
      assistantChat: '/api/assistant/chat',
      assistantStatus: '/api/assistant/status',
      schemes: '/api/schemes',
    },
  });
});

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Endpoint not found: ${req.method} ${req.originalUrl}`,
    },
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`🌱 KisanSetu AI Server running on http://localhost:${PORT}`);
  console.log(`📡 Health Check available at http://localhost:${PORT}/api/health`);
});

export default app;
