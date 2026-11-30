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

export function getAI() {
  if (ai) return ai;
  const key = process.env.GEMINI_API_KEY;
  if (key && key.trim() !== '' && !key.includes('your_gemini_api_key')) {
    try {
      ai = new GoogleGenAI({ apiKey: key });
    } catch (error) {
      console.warn('[Gemini Config] Failed to initialize GoogleGenAI client:', error.message);
    }
  }
  return ai;
}

ai = getAI();

export const geminiConfig = {
  apiKey: geminiApiKey || null,
  isConfigured: Boolean(process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('your_gemini_api_key')),
  defaultModel: geminiModel,
};

export { ai, isGeminiConfigured, geminiModel };
