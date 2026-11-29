import express from 'express';
import { checkDatabaseConnection } from '../config/supabase.js';
import { geminiConfig } from '../config/gemini.js';

const router = express.Router();

/**
 * @route   GET /api/health
 * @desc    Check general API server status
 */
router.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'KisanSetu AI API Gateway',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
  });
});

/**
 * @route   GET /api/health/db
 * @desc    Verify database (Supabase) connectivity
 */
router.get('/db', async (req, res) => {
  try {
    const dbStatus = await checkDatabaseConnection();
    const statusCode = dbStatus.connected ? 200 : (dbStatus.configured ? 503 : 200);

    res.status(statusCode).json({
      service: 'KisanSetu AI Database',
      timestamp: new Date().toISOString(),
      ...dbStatus,
    });
  } catch (error) {
    res.status(500).json({
      service: 'KisanSetu AI Database',
      connected: false,
      configured: false,
      message: `Unexpected health check failure: ${error.message}`,
    });
  }
});

/**
 * @route   GET /api/health/services
 * @desc    Inspect readiness of all backend external dependencies
 */
router.get('/services', async (req, res) => {
  const dbStatus = await checkDatabaseConnection();
  
  res.status(200).json({
    timestamp: new Date().toISOString(),
    services: {
      server: { status: 'healthy' },
      database: dbStatus,
      ai: {
        configured: geminiConfig.isConfigured,
        model: geminiConfig.defaultModel,
      },
    },
  });
});

export default router;
