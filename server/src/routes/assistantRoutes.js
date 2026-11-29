import express from 'express';
import { handleAssistantChat, getAssistantStatus } from '../controllers/assistantController.js';

const router = express.Router();

/**
 * @route   POST /api/assistant/chat
 * @desc    Submit a message to the KisanSetu AI voice & text assistant
 */
router.post('/chat', handleAssistantChat);

/**
 * @route   GET /api/assistant/status
 * @desc    Check AI assistant readiness and language capabilities
 */
router.get('/status', getAssistantStatus);

export default router;
