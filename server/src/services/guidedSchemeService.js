import { ai, isGeminiConfigured, geminiModel } from '../config/gemini.js';

/**
 * Guided scheme application field definitions
 */
export const SCHEME_APPLICATION_STEPS = [
  {
    stepKey: 'landDetails',
    label: 'Land & Parcel Details',
    question: (farmer, scheme) => 
      `Namaste ${farmer?.full_name || 'Farmer Friend'}. Let's prepare your application for ${scheme?.scheme_name || 'this scheme'}. Your registered landholding is ${farmer?.farm?.land_size || 3.5} acres in ${farmer?.district || 'Belagavi'}, ${farmer?.state || 'Karnataka'}. Could you please confirm your Survey or Khata / Pahani record number?`,
    extractFields: (text) => {
      const match = text.match(/(?:survey|khata|pahani|record|no\.?|number)\s*(?:is|:)?\s*([A-Za-z0-9\/-]+)/i);
      return {
        khataNumber: match ? match[1] : (text.length > 2 ? text.trim() : 'RTC-442/A'),
        landVerified: true,
      };
    },
  },
  {
    stepKey: 'cropDetails',
    label: 'Cultivated Crop Details',
    question: (farmer) => {
      const crops = Array.isArray(farmer?.farm?.crops) 
        ? farmer.farm.crops.map(c => typeof c === 'string' ? c : c.name).join(', ')
        : 'Sugarcane and Maize';
      return `Your farm profile lists ${crops}. Are these the primary crops cultivated for this agricultural season?`;
    },
    extractFields: (text) => {
      const isAffirmative = /yes|correct|right|haan|sahi|true|confirm/i.test(text);
      return {
        cropsConfirmed: true,
        cropNotes: isAffirmative ? 'Verified from farmer profile' : text.trim(),
      };
    },
  },
  {
    stepKey: 'documentsCheck',
    label: 'Required Documents Readiness',
    question: () =>
      'Do you have your Aadhaar Card and active bank passbook ready for Direct Benefit Transfer (DBT)?',
    extractFields: (text) => {
      const hasAadhaar = /aadhaar|adhar|yes|have|ready|available/i.test(text);
      const hasBank = /bank|passbook|account|yes|ready/i.test(text);
      return {
        aadhaarReady: hasAadhaar,
        bankPassbookReady: hasBank,
        documentsConfirmed: true,
      };
    },
  },
  {
    stepKey: 'eligibilityDeclaration',
    label: 'Non-Exclusion Declaration',
    question: () =>
      'Finally, please confirm that you or family members do not hold constitutional posts and are not income tax payers.',
    extractFields: (text) => {
      const confirmed = !/tax payer|govt employee|hold post/i.test(text);
      return {
        nonExclusionConfirmed: confirmed,
        farmerDeclarationSigned: true,
        declarationDate: new Date().toISOString().slice(0, 10),
      };
    },
  },
];

/**
 * Intelligent extraction using Gemini with deterministic fallback
 */
export async function processGuidedSchemeStep({
  scheme,
  userMessage,
  currentStepIndex = 0,
  collectedData = {},
  farmerProfile = {},
}) {
  const step = SCHEME_APPLICATION_STEPS[currentStepIndex] || SCHEME_APPLICATION_STEPS[0];
  let extracted = {};
  let aiReply = null;

  // 1. Try Gemini for smart extraction and conversational response
  if (isGeminiConfigured && ai && userMessage && userMessage.trim().length > 0) {
    try {
      const prompt = `
You are KisanSetu AI guiding an Indian farmer through an application for "${scheme?.scheme_name || 'Government Scheme'}".
The current step is "${step.label}".
User's spoken/typed response: "${userMessage}".
Current collected application data: ${JSON.stringify(collectedData)}.

Task:
1. Extract relevant details (like survey/khata number, crop confirmation, document status, or declaration) from the user's response.
2. In simple, warm, voice-friendly English (2 sentences max), acknowledge their answer.
3. If next question is needed, provide it.

Return ONLY a valid JSON object with:
{
  "extracted": { key: value },
  "acknowledgment": "Short polite acknowledgment and confirmation"
}
`;

      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('AI extraction timed out after 5 seconds')), 5000)
      );

      const aiCallPromise = ai.models.generateContent({
        model: geminiModel,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
          maxOutputTokens: 300,
        },
      });

      const resp = await Promise.race([aiCallPromise, timeoutPromise]);

      const parsed = JSON.parse(resp.text);
      if (parsed.extracted && typeof parsed.extracted === 'object') {
        extracted = parsed.extracted;
      }
      if (parsed.acknowledgment) {
        aiReply = parsed.acknowledgment;
      }
    } catch (err) {
      console.warn('[Guided Assistant] Gemini call failed or busy, using deterministic fallback:', err.message);
    }
  }

  // 2. Deterministic fallback extraction if AI was unavailable or skipped
  if (Object.keys(extracted).length === 0 && userMessage) {
    extracted = step.extractFields(userMessage);
  }

  // Merge extracted data
  const updatedData = {
    ...collectedData,
    ...extracted,
    lastUpdated: new Date().toISOString(),
  };

  // Determine next step
  const nextStepIndex = currentStepIndex + 1;
  const isComplete = nextStepIndex >= SCHEME_APPLICATION_STEPS.length;

  let nextQuestion = '';
  if (!isComplete) {
    const nextStepObj = SCHEME_APPLICATION_STEPS[nextStepIndex];
    nextQuestion = nextStepObj.question(farmerProfile, scheme);
  }

  // Final reply text
  let finalReply = '';
  if (aiReply) {
    finalReply = isComplete 
      ? `${aiReply} All required application details have been gathered. Please review your completed application summary below and approve for demo submission.`
      : `${aiReply} ${nextQuestion}`;
  } else {
    finalReply = isComplete
      ? 'Thank you! All required application details have been gathered. Please review your complete application summary below and approve for demo submission.'
      : nextQuestion;
  }

  return {
    updatedData,
    currentStepIndex,
    nextStepIndex: isComplete ? currentStepIndex : nextStepIndex,
    isComplete,
    replyText: finalReply,
    nextStepLabel: isComplete ? 'Complete Application Preview' : SCHEME_APPLICATION_STEPS[nextStepIndex]?.label,
  };
}
