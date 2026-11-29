import { generateAssistantResponse } from '../services/geminiService.js';
import { processGuidedSchemeStep, SCHEME_APPLICATION_STEPS } from '../services/guidedSchemeService.js';
import { isGeminiConfigured, geminiModel } from '../config/gemini.js';

/**
 * Controller for POST /api/assistant/chat
 */
export async function handleAssistantChat(req, res, next) {
  try {
    const { message, conversationHistory = [], language = 'en-IN' } = req.body;

    // 1. Validation
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'A message string is required.',
        },
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MESSAGE_TOO_LONG',
          message: 'Message exceeds maximum length of 1,000 characters.',
        },
      });
    }

    // 2. Check Configuration
    if (!isGeminiConfigured) {
      return res.status(503).json({
        success: false,
        error: {
          code: 'GEMINI_NOT_CONFIGURED',
          message: 'Gemini API key is not configured on the server. Set GEMINI_API_KEY in server/.env to enable live AI responses.',
        },
      });
    }

    // 3. Process AI Response
    const responseText = await generateAssistantResponse({
      message: message.trim(),
      conversationHistory,
      language,
    });

    return res.status(200).json({
      success: true,
      data: {
        role: 'assistant',
        text: responseText,
        language,
        model: geminiModel,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({
      success: false,
      error: {
        code: error.code || 'ASSISTANT_ERROR',
        message: error.message || 'An unexpected error occurred while communicating with the assistant.',
      },
    });
  }
}

/**
 * Controller for GET /api/assistant/status
 */
export function getAssistantStatus(req, res) {
  return res.status(200).json({
    service: 'KisanSetu AI Assistant',
    configured: isGeminiConfigured,
    model: geminiModel,
    activeLanguage: 'en-IN',
    supportedLanguages: ['en-IN'],
    upcomingLanguages: ['kn-IN', 'hi-IN'],
  });
}

/**
 * Controller for POST /api/assistant/guided-scheme-step
 */
export async function handleGuidedSchemeStep(req, res, next) {
  try {
    const {
      scheme,
      userMessage = '',
      currentStepIndex = 0,
      collectedData = {},
      farmerProfile = {},
    } = req.body;

    const result = await processGuidedSchemeStep({
      scheme,
      userMessage,
      currentStepIndex: Number(currentStepIndex) || 0,
      collectedData,
      farmerProfile,
    });

    return res.status(200).json({
      success: true,
      data: result,
      totalSteps: SCHEME_APPLICATION_STEPS.length,
    });
  } catch (error) {
    next(error);
  }
}
