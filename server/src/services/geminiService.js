import { ai, isGeminiConfigured, geminiModel } from '../config/gemini.js';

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

/**
 * Generate an AI conversational response via Gemini
 * @param {Object} params
 * @param {string} params.message - The latest user query
 * @param {Array<{role: string, text: string}>} [params.conversationHistory] - Previous turns
 * @param {string} [params.language] - Language code (e.g. 'en-IN')
 * @returns {Promise<string>}
 */
export async function generateAssistantResponse({ message, conversationHistory = [], language = 'en-IN' }) {
  if (!isGeminiConfigured || !ai) {
    const error = new Error('Gemini API is not configured on the server. Please set GEMINI_API_KEY in server/.env.');
    error.code = 'GEMINI_NOT_CONFIGURED';
    error.status = 503;
    throw error;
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

  try {
    const response = await ai.models.generateContent({
      model: geminiModel,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.6,
        maxOutputTokens: 500,
      },
    });

    const replyText = response.text ? response.text.trim() : '';

    if (!replyText) {
      throw new Error('Received an empty response from Gemini.');
    }

    return replyText;
  } catch (err) {
    console.error('[Gemini Service] API error:', err.message || err);
    
    // Pass along meaningful error codes while avoiding stack trace leaks
    if (err.status === 400 || err.message?.includes('API_KEY')) {
      const error = new Error('Invalid or unauthorized Gemini API key.');
      error.code = 'GEMINI_AUTH_ERROR';
      error.status = 401;
      throw error;
    }

    const error = new Error('The agricultural assistant is currently unavailable. Please try again in a moment.');
    error.code = 'GEMINI_API_ERROR';
    error.status = 502;
    throw error;
  }
}
