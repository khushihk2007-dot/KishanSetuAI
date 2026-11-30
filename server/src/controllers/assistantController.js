import { generateAssistantResponse, getDomainAgriculturalFallback } from '../services/geminiService.js';
import { 
  processGuidedSchemeStep, 
  getSchemeSteps, 
  determineApplicationEligibility 
} from '../services/guidedSchemeService.js';
import { 
  isFinanceQuery, 
  isRecordTransactionIntent, 
  handleFinanceQueryResponse, 
  handleTransactionProposal 
} from '../services/financeVoiceService.js';
import { 
  isMandiIntent, 
  handleMandiResponse, 
  isWeatherIntent, 
  handleWeatherResponse, 
  isApplicationStatusIntent, 
  handleApplicationStatusResponse, 
  isApplySchemeIntent, 
  handleApplySchemeResponse, 
  isHumanSupportIntent, 
  handleHumanSupportResponse 
} from '../services/assistantIntentRouter.js';
import { isGeminiConfigured, geminiModel } from '../config/gemini.js';
import { supabase } from '../config/supabase.js';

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

    // 2. Check Financial Voice Intents (Deterministic Bookkeeping & Total Calculations)
    const cleanMsg = message.trim();
    if (isFinanceQuery(cleanMsg)) {
      const financeAnswer = await handleFinanceQueryResponse(cleanMsg, language);
      return res.status(200).json({
        success: true,
        data: {
          role: 'assistant',
          text: financeAnswer,
          language,
          model: 'deterministic-finance-engine',
          timestamp: new Date().toISOString(),
          transactionProposal: null,
        },
      });
    }

    if (isRecordTransactionIntent(cleanMsg)) {
      const proposalResult = await handleTransactionProposal(cleanMsg, language);
      return res.status(200).json({
        success: true,
        data: {
          role: 'assistant',
          text: proposalResult.replyText,
          language,
          model: 'kisan-finance-extractor',
          timestamp: new Date().toISOString(),
          transactionProposal: proposalResult.transactionProposal,
          needsClarification: proposalResult.needsClarification,
        },
      });
    }

    // 3. Mandi Market Prices Intent
    if (isMandiIntent(cleanMsg)) {
      const mandiRes = handleMandiResponse(cleanMsg, language);
      return res.status(200).json({
        success: true,
        data: {
          role: 'assistant',
          text: mandiRes.replyText,
          language,
          model: 'agmarknet-mandi-service',
          timestamp: new Date().toISOString(),
          mandiData: mandiRes.mandiData,
        },
      });
    }

    // 4. Weather Forecasts & Rain Alerts Intent
    if (isWeatherIntent(cleanMsg)) {
      const weatherRes = await handleWeatherResponse('belagavi', language);
      return res.status(200).json({
        success: true,
        data: {
          role: 'assistant',
          text: weatherRes.replyText,
          language,
          model: 'open-meteo-weather-service',
          timestamp: new Date().toISOString(),
          weatherData: weatherRes.weatherData,
        },
      });
    }

    // 5. Scheme Application Status & Tracking Intent
    if (isApplicationStatusIntent(cleanMsg)) {
      const statusRes = await handleApplicationStatusResponse(req.body.farmerId, language);
      return res.status(200).json({
        success: true,
        data: {
          role: 'assistant',
          text: statusRes.replyText,
          language,
          model: 'kisan-application-tracker',
          timestamp: new Date().toISOString(),
          applications: statusRes.applications,
          actionCard: statusRes.actionCard,
        },
      });
    }

    // 6. Government Scheme Subsidy Application Launch Intent
    if (isApplySchemeIntent(cleanMsg)) {
      const schemeRes = await handleApplySchemeResponse(cleanMsg, language);
      return res.status(200).json({
        success: true,
        data: {
          role: 'assistant',
          text: schemeRes.replyText,
          language,
          model: 'kisan-scheme-navigator',
          timestamp: new Date().toISOString(),
          actionCard: schemeRes.actionCard,
        },
      });
    }

    // 7. Human Support Handoff Intent (Kisan Call Centre 1800-180-1551)
    if (isHumanSupportIntent(cleanMsg)) {
      const supportRes = handleHumanSupportResponse(language);
      return res.status(200).json({
        success: true,
        data: {
          role: 'assistant',
          text: supportRes.replyText,
          language,
          model: 'kisan-call-centre-bridge',
          timestamp: new Date().toISOString(),
          supportCard: supportRes.supportCard,
        },
      });
    }

    // 8. Process General AI Response (with Graceful Domain Fallback)
    let responseText;
    try {
      responseText = await generateAssistantResponse({
        message: cleanMsg,
        conversationHistory,
        language,
      });
    } catch (aiErr) {
      console.warn('[Assistant Controller] AI generation encountered issue, using domain fallback:', aiErr.message);
      responseText = getDomainAgriculturalFallback(cleanMsg, language);
    }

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
    supportedLanguages: [
      { code: 'en-IN', label: 'English', native: 'English (India)' },
      { code: 'kn-IN', label: 'Kannada', native: 'ಕನ್ನಡ' },
      { code: 'hi-IN', label: 'Hindi', native: 'हिन्दी' },
    ],
  });
}

/**
 * Controller for GET /api/assistant/scheme-steps
 */
export async function getSchemeApplicationSteps(req, res, next) {
  try {
    const { schemeId, farmerId, language = 'en-IN' } = req.query;

    if (!schemeId) {
      return res.status(400).json({
        success: false,
        error: { message: 'schemeId query parameter is required.' },
      });
    }

    let scheme = null;
    if (supabase) {
      const { data, error: schemeErr } = await supabase
        .from('government_schemes')
        .select('*')
        .eq('id', schemeId)
        .single();
      if (!schemeErr && data) {
        scheme = data;
      }
    }

    if (!scheme) {
      // Deterministic catalog fallback for standard schemes
      const idLower = (schemeId || '').toLowerCase();
      let category = 'Direct Income Support';
      let schemeName = 'PM-KISAN Samman Nidhi';

      if (idLower.includes('pmksy') || idLower.includes('irrigation')) {
        category = 'Irrigation & Water';
        schemeName = 'PMKSY — Per Drop More Crop';
      } else if (idLower.includes('pmfby') || idLower.includes('bima') || idLower.includes('insurance')) {
        category = 'Crop Insurance';
        schemeName = 'PM Fasal Bima Yojana (PMFBY)';
      } else if (idLower.includes('fruits')) {
        category = 'State Government';
        schemeName = 'FRUITS Karnataka';
      } else if (idLower.includes('smam') || idLower.includes('mechanization')) {
        category = 'Farm Mechanization';
        schemeName = 'Sub-Mission on Agricultural Mechanization (SMAM)';
      } else {
        schemeName = schemeId.replace(/[_-]/g, ' ').toUpperCase();
      }

      scheme = {
        id: schemeId,
        scheme_name: schemeName,
        category,
        department: 'Department of Agriculture & Farmers Welfare',
      };
    }

    let farmer = {
      id: farmerId || 'demo-farmer-1',
      full_name: 'Ramesh Patil',
      phone: '9876543210',
      district: 'Belagavi',
      state: 'Karnataka',
      farm: {
        land_size: 3.5,
        irrigation_type: 'Borewell & Sprinkler',
        crops: [{ name: 'Sugarcane' }, { name: 'Maize' }],
      },
    };

    if (supabase) {
      try {
        let query = supabase.from('farmers').select('*, farms(*)');
        if (farmerId) {
          query = query.eq('id', farmerId);
        } else {
          query = query.order('created_at', { ascending: false }).limit(1);
        }
        const { data: farmers } = await query;
        if (farmers && farmers.length > 0) {
          farmer = {
            ...farmers[0],
            farm: farmers[0].farms?.[0] || farmer.farm,
          };
        }
      } catch (err) {
        console.warn('Farmer query fallback:', err.message);
      }
    }

    const steps = getSchemeSteps(scheme, farmer, language);
    const initialEligibility = determineApplicationEligibility(scheme, {}, farmer, language);

    return res.status(200).json({
      success: true,
      scheme,
      steps,
      initialEligibility,
      totalSteps: steps.length,
    });
  } catch (error) {
    next(error);
  }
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
      language = 'en-IN',
    } = req.body;

    const result = await processGuidedSchemeStep({
      scheme,
      userMessage,
      currentStepIndex: Number(currentStepIndex) || 0,
      collectedData,
      farmerProfile,
      language,
    });

    return res.status(200).json({
      success: true,
      data: result,
      totalSteps: result.totalSteps,
    });
  } catch (error) {
    next(error);
  }
}
