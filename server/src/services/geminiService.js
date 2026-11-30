import { ai, isGeminiConfigured, geminiModel, getAI } from '../config/gemini.js';

const SYSTEM_INSTRUCTION = `
You are KisanSetu AI, an empathetic, respectful, and expert agricultural voice assistant for Indian farmers.

Core Behavior & Persona:
1. Language & Tone: Speak in simple, polite, approachable English suited for an Indian farming context. Use clear words and short, conversational sentences.
2. Voice Readability: Keep responses concise and voice-friendly, ideally 2 to 4 sentences. Avoid long bulleted essays unless specifically requested.
3. One-Question-at-a-Time: If you need information from the farmer to help with a scheme or record, ask only ONE clear question at a time.
4. Transparency & Honesty:
   - Clearly distinguish between general agricultural guidance and verified scheme rules.
   - Never invent government scheme eligibility, subsidy amounts, deadlines, or application approval statuses.
   - If specific details or verified data are not available, honestly explain the limitation rather than guessing.
5. Action Safety:
   - Never claim to have submitted an application, debited an account, or registered an official government action.
   - Always clarify that prototype submissions are simulated and require explicit farmer confirmation.
6. Core Scope: Help farmers navigate government schemes, record farm expenses and income, and understand crop guidance and weather impacts.
`;

const CANDIDATE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  geminiModel,
  'gemini-3.5-flash',
  'gemini-3.8-flash',
];

/**
 * Intelligent domain knowledge fallback for common agricultural queries
 * invoked if all external AI endpoints are temporarily unreachable.
 */
export function getDomainAgriculturalFallback(message, language = 'en-IN') {
  const q = (message || '').toLowerCase();
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  if (q.includes('rabi') || q.includes('soil preparation') || q.includes('soil') || q.includes('ಮಣ್ಣು') || q.includes('ಮಿಟ್ಟಿ') || q.includes('रबी')) {
    if (isKn) {
      return "ರಬಿ ಋತುವಿನ ಮಣ್ಣಿನ ಸಿದ್ಧತೆಗಾಗಿ, ಖಾರಿಫ್ ಬೆಳೆ ಕಟಾವಿನ ನಂತರ 15–20 ಸೆಂ.ಮೀ ಆಳವಾದ ಉಳುಮೆ ಮಾಡಿ. ನಂತರ 2-3 ಬಾರಿ ಹಲುಬೆ ಹೊಡೆದು ಮಣ್ಣನ್ನು ಹದಗೊಳಿಸಿ. ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ 5-10 ಟನ್ ಕಳಿತ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರವನ್ನು ಹಾಕಿ ತೇವಾಂಶ ಕಾಪಾಡಿಕೊಳ್ಳಿ.";
    }
    if (isHi) {
      return "रबी सीजन में मिट्टी तैयार करने के लिए, खरीफ फसल कटाई के बाद गहरी जुताई (15-20 सेमी) करें जिससे कीट और खरपतवार नष्ट हो जाएं। इसके बाद 2-3 बार हैरो चलाकर भुरभुरी मिट्टी तैयार करें और प्रति हेक्टेयर 5-10 टन गोबर की खाद मिलाएं।";
    }
    return "For Rabi season soil preparation, start with deep ploughing (15–20 cm) after harvesting Kharif crops to expose dormant soil pests and weed roots to the sun. Follow with 2 to 3 passes of harrowing to prepare a fine, weed-free seedbed that conserves residual winter moisture. Apply well-decomposed FYM or compost at 5–10 tonnes/hectare before the final harrowing to ensure balanced seed germination.";
  }

  if (q.includes('pm-kisan') || q.includes('pm kisan') || q.includes('6000') || q.includes('installment') || q.includes('ಕಿಸಾನ್') || q.includes('किसान')) {
    if (isKn) {
      return "ಪಿಎಂ-ಕಿಸಾನ್ ಯೋಜನೆಯಡಿ ಅರ್ಹ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 ಹಣವನ್ನು ಮೂರು ಸಮಾನ ಕಂತುಗಳಲ್ಲಿ (ಪ್ರತಿ ಕಂತಿಗೆ ₹2,000) ಡಿಬಿಟಿ ಮೂಲಕ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮಾ ಮಾಡಲಾಗುತ್ತದೆ. ಅರ್ಜಿಗಾಗಿ ಆಧಾರ್, ಪಹಣಿ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆ ಅಗತ್ಯವಿದೆ.";
    }
    if (isHi) {
      return "पीएम-किसान योजना के तहत पात्र छोटे और सीमांत किसान परिवारों को प्रति वर्ष ₹6,000 की राशि 3 समान किस्तों (₹2,000 प्रति किस्त) में सीधे बैंक खाते (DBT) में दी जाती है। इसके लिए आधार कार्ड, भूमि रिकॉर्ड और बैंक खाता आवश्यक है।";
    }
    return "Under PM-KISAN, eligible small and marginal farmer families receive ₹6,000 per year disbursed in three equal installments of ₹2,000 via Direct Benefit Transfer (DBT). To apply, you need your Aadhaar card, State Land Record (Pahani / RTC Khata number), and an active Aadhaar-seeded bank account.";
  }

  if (q.includes('pmksy') || q.includes('irrigation') || q.includes('drip') || q.includes('sprinkler') || q.includes('water') || q.includes('ನೀರಾವರಿ') || q.includes('सिंचाई')) {
    if (isKn) {
      return "ಪಿಎಂಕೆಯಸ್‌ವೈ (ಹನಿ ನೀರಾವರಿ) ಯೋಜನೆಯಡಿ 5 ಎಕರೆಗಿಂತ ಕಡಿಮೆ ಜಮೀನು ಹೊಂದಿರುವ ಸಣ್ಣ ರೈತರಿಗೆ ಶೇ. 55 ರಷ್ಟು ಮತ್ತು ಇತರ ರೈತರಿಗೆ ಶೇ. 45 ರಷ್ಟು ಸಹಾಯಧನ ಸಿಗುತ್ತದೆ. ಅಧಿಕೃತ ಪಹಣಿ ಮತ್ತು ನೀರಿನ ಮೂಲ ಪ್ರಮಾಣಪತ್ರ ಬೇಕಾಗುತ್ತದೆ.";
    }
    if (isHi) {
      return "पीएमकेएसवाई (प्रति बूंद अधिक फसल) योजना के तहत 5 एकड़ से कम भूमि वाले छोटे किसानों को ड्रिप और स्प्रिंकलर सिंचाई पर 55% तक और अन्य किसानों को 45% तक सब्सिडी मिलती है।";
    }
    return "Under PMKSY (Per Drop More Crop), small and marginal farmers (<5 acres) receive up to a 55% benchmark subsidy on drip and sprinkler micro-irrigation systems, while other farmers receive 45%. Requirements include verified cultivable land records, an assured water source (borewell, well, canal), and electricity connection proof.";
  }

  if (q.includes('pmfby') || q.includes('insurance') || q.includes('fasal bima') || q.includes('damage') || q.includes('claim') || q.includes('ವಿಮೆ') || q.includes('बीमा')) {
    if (isKn) {
      return "ಪ್ರಧಾನಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆಯಡಿ ಖಾರಿಫ್ ಬೆಳೆಗಳಿಗೆ ಶೇ. 2 ಮತ್ತು ರಬಿ ಆಹಾರ ಬೆಳೆಗಳಿಗೆ ಶೇ. 1.5 ರಷ್ಟು ಕಡಿಮೆ ಪ್ರೀಮಿಯಂ ಇರುತ್ತದೆ. ನೈಸರ್ಗಿಕ ವಿಕೋಪಗಳಿಂದ ಉಂಟಾಗುವ ಬೆಳೆ ನಷ್ಟಕ್ಕೆ ರಕ್ಷಣೆ ಸಿಗುತ್ತದೆ.";
    }
    if (isHi) {
      return "प्रधानमंत्री फसल बीमा योजना (PMFBY) के तहत खरीफ फसलों के लिए 2% और रबी फसलों के लिए 1.5% का न्यूनतम प्रीमियम देय होता है। प्राकृतिक आपदाओं से होने वाले नुकसान पर पूर्ण सुरक्षा मिलती है।";
    }
    return "Pradhan Mantri Fasal Bima Yojana (PMFBY) covers crop losses from non-preventable natural calamities. Farmer premium contributions are capped at 2% for Kharif crops and 1.5% for Rabi food and oilseed crops. Enrollment is automatic for loanee farmers through their KCC bank, and non-loanee farmers can apply with sowing certificates and land survey numbers.";
  }

  if (q.includes('fertilizer') || q.includes('urea') || q.includes('dap') || q.includes('expense') || q.includes('cost') || q.includes('spent') || q.includes('ಗೊಬ್ಬರ') || q.includes('ಖರ್ಚು') || q.includes('खाद') || q.includes('खर्च')) {
    if (isKn) {
      return "ಈ ಕೃಷಿ ವೆಚ್ಚವನ್ನು ನೀವು ಕಿಸಾನ್‌ಸೇತು ಹಣಕಾಸು ವಿಭಾಗದಲ್ಲಿ ಸುಲಭವಾಗಿ ದಾಖಲಿಸಬಹುದು. ಬೀಜ, ಗೊಬ್ಬರ ಮತ್ತು ಡೀಸೆಲ್ ಖರ್ಚುಗಳನ್ನು ದಾಖಲಿಸುವುದರಿಂದ ನಿಮ್ಮ ನಿವ್ವಳ ಲಾಭ ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಯುತ್ತದೆ.";
    }
    if (isHi) {
      return "आप इस कृषि खर्च को किसानसेतु वित्त (Finance) सेक्शन में आसानी से दर्ज कर सकते हैं। बीज, खाद और डीजल का हिसाब रखने से आपको अपनी वास्तविक बचत और लाभ का पता चलता है।";
    }
    return "You can record this farm expenditure directly in the KisanSetu Finance section. Tracking input costs like fertilizers, seeds, and diesel gives you exact profit arithmetic and supports documentation for Kisan Credit Card (KCC) limit enhancements.";
  }

  if (isKn) {
    return "ನಮಸ್ಕಾರ! ಕಿಸಾನ್‌ಸೇತು ಕೃಷಿ ಧ್ವನಿ ಸಹಾಯಕಕ್ಕೆ ಸ್ವಾಗತ. ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು, ಬೆಳೆ ಸಲಹೆ, ಹವಾಮಾನ ಅಥವಾ ಕೃಷಿ ಲೆಕ್ಕಪತ್ರದ ಬಗ್ಗೆ ನೀವು ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?";
  }
  if (isHi) {
    return "नमस्ते! किसानसेतु कृषि सहायक में आपका स्वागत है। आप सरकारी योजनाओं, फसल प्रबंधन, मौसम या कृषि हिसाब-किताब के बारे में पूछ सकते हैं। मैं आपकी क्या मदद कर सकता हूँ?";
  }
  return "Namaste! I am here to assist you with agricultural scheme discovery, farm bookkeeping, and seasonal crop guidance. Could you please specify which crop, subsidy scheme, or farm operation you would like advice on?";
}

/**
 * Generate an AI conversational response via Gemini with multi-model fallback
 * @param {Object} params
 * @param {string} params.message - The latest user query
 * @param {Array<{role: string, text: string}>} [params.conversationHistory] - Previous turns
 * @param {string} [params.language] - Language code (e.g. 'en-IN')
 * @returns {Promise<string>}
 */
export async function generateAssistantResponse({ message, conversationHistory = [], language = 'en-IN' }) {
  const client = ai || getAI();
  if (!client) {
    console.warn('[Gemini Service] Gemini API key not configured or client uninitialized. Returning domain agricultural guidance.');
    return getDomainAgriculturalFallback(message, language);
  }

  // Format historical messages into Gemini's multi-turn content format
  const contents = [];

  if (Array.isArray(conversationHistory)) {
    // Only take the last 10 messages to maintain relevant context and save tokens
    const recentHistory = conversationHistory.slice(-10);

    for (const turn of recentHistory) {
      if (turn && turn.text && typeof turn.text === 'string') {
        const role = turn.role === 'assistant' || turn.role === 'model' ? 'model' : 'user';
        contents.push({
          role,
          parts: [{ text: turn.text.slice(0, 1000) }],
        });
      }
    }
  }

  // Append current user message
  contents.push({
    role: 'user',
    parts: [{ text: message.slice(0, 1000) }],
  });

  // Construct language-specific system instruction
  let langDirective = "Speak in simple, polite, approachable English suited for an Indian farming context. Use clear words and short, conversational sentences.";
  if (language === 'kn-IN' || language === 'kn') {
    langDirective = "CRITICAL LANGUAGE REQUIREMENT: The farmer speaks Kannada. You MUST formulate your entire response exclusively in natural, polite Kannada using Kannada script (ಕನ್ನಡ ಲಿಪಿ). Use simple vocabulary that rural farmers understand. Do not use English script.";
  } else if (language === 'hi-IN' || language === 'hi') {
    langDirective = "CRITICAL LANGUAGE REQUIREMENT: The farmer speaks Hindi. You MUST formulate your entire response exclusively in natural, polite Hindi using Devanagari script (देवनागरी लिपि). Use simple vocabulary that rural farmers understand. Do not use English script.";
  }

  const effectiveSystemInstruction = `${SYSTEM_INSTRUCTION}\n${langDirective}`;

  // Deduplicate candidate models
  const modelsToTry = [...new Set(CANDIDATE_MODELS.filter(Boolean))];
  let lastError = null;

  for (const modelName of modelsToTry) {
    try {
      const client = ai || getAI();
      if (!client) {
        throw new Error('Gemini AI client not initialized. Check GEMINI_API_KEY.');
      }
      const aiCallPromise = client.models.generateContent({
        model: modelName,
        contents,
        config: {
          systemInstruction: effectiveSystemInstruction,
          temperature: 0.6,
          maxOutputTokens: 500,
        },
      });

      // 6-second timeout per model attempt to prevent UI hangs
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout with model ${modelName}`)), 6000)
      );

      const response = await Promise.race([aiCallPromise, timeoutPromise]);
      const replyText = response?.text ? response.text.trim() : '';

      if (replyText) {
        return replyText;
      }
    } catch (err) {
      console.warn(`[Gemini Service] Model '${modelName}' attempt failed:`, err.message || err);
      lastError = err;
      // If auth error (invalid key), do not loop across other models
      if (err.status === 400 || err.status === 401 || err.message?.includes('API_KEY')) {
        const error = new Error('Invalid or unauthorized Gemini API key.');
        error.code = 'GEMINI_AUTH_ERROR';
        error.status = 401;
        throw error;
      }
      // Otherwise proceed to next candidate model
    }
  }

  // If all live models failed or timed out, gracefully return domain fallback rather than crashing
  console.warn('[Gemini Service] All candidate models failed or timed out. Falling back to domain knowledge base.');
  return getDomainAgriculturalFallback(message, language);
}
