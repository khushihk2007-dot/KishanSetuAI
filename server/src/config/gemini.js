import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const isGeminiConfigured = Boolean(
  geminiApiKey &&
  geminiApiKey.trim() !== '' &&
  !geminiApiKey.includes('your_gemini_api_key')
);

let ai = null;
if (isGeminiConfigured) {
  try {
    ai = new GoogleGenAI({ apiKey: geminiApiKey });
  } catch (error) {
    console.warn('[Gemini Config] Failed to initialize GoogleGenAI client:', error.message);
  }
}

export const geminiConfig = {
  apiKey: geminiApiKey || null,
  isConfigured: isGeminiConfigured,
  defaultModel: geminiModel,
};

export { ai, isGeminiConfigured, geminiModel };
