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

// Security Headers (relaxed cross-origin opener/embedder policies for speech & media)
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false,
    hidePoweredBy: false,
  })
);

// Permissive CORS Configuration for public hackathon Vercel deployment
app.use(
  cors({
    origin: true,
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

// API Routes Mounted on both '/api' and root for Vercel Serverless Function compatibility
const routeModules = [
  ['/health', healthRoutes],
  ['/assistant', assistantRoutes],
  ['/schemes', schemeRoutes],
  ['/farmer', farmerRoutes],
  ['/applications', applicationRoutes],
  ['/finance', financeRoutes],
  ['/agri', agriRoutes],
  ['/telephony', telephonyRoutes],
];

routeModules.forEach(([path, router]) => {
  app.use(`/api${path}`, router);
  app.use(path, router);
});

// Root & Health Status Route
app.get(['/', '/api'], (req, res) => {
  res.json({
    status: 'ok',
    name: 'KisanSetu AI API Gateway',
    version: '1.0.0',
    description: 'Multilingual, Voice-First Agricultural Assistance Platform API',
    environment: process.env.VERCEL ? 'vercel-serverless' : (process.env.NODE_ENV || 'development'),
    serverless: Boolean(process.env.VERCEL),
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/api/health',
      databaseHealth: '/api/health/db',
      servicesHealth: '/api/health/services',
      assistantChat: '/api/assistant/chat',
      assistantStatus: '/api/assistant/status',
      schemes: '/api/schemes',
      financeSummary: '/api/finance/summary',
      financeInsights: '/api/finance/insights',
      weather: '/api/agri/weather',
      mandi: '/api/agri/mandi',
      telephonySimulate: '/api/telephony/simulate-call',
    },
  });
});

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    },
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// Standalone Server Starter (Binds port only in local/non-serverless environments)
const isServerless = Boolean(
  process.env.VERCEL || 
  process.env.AWS_LAMBDA_FUNCTION_NAME || 
  process.env.SERVERLESS
);

if (!isServerless && process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🌱 KisanSetu AI Server running on http://localhost:${PORT}`);
    console.log(`📡 Health Check available at http://localhost:${PORT}/api/health`);
  });
}

export default app;
