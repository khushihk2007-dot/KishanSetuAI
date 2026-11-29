import express from 'express';
import { 
  handleAssistantChat, 
  getAssistantStatus, 
  handleGuidedSchemeStep 
} from '../controllers/assistantController.js';

const router = express.Router();

/**
 * @route   POST /api/assistant/chat
 * @desc    Submit a message to the KisanSetu AI voice & text assistant
 */
router.post('/chat', handleAssistantChat);
router.post('/guided-scheme-step', handleGuidedSchemeStep);

/**
 * @route   GET /api/assistant/status
 * @desc    Check AI assistant readiness and language capabilities
 */
router.get('/status', getAssistantStatus);

export default router;
