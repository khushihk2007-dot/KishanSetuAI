import dotenv from 'dotenv';

dotenv.config();

const geminiApiKey = process.env.GEMINI_API_KEY;
const isGeminiConfigured = Boolean(geminiApiKey && !geminiApiKey.includes('your_gemini_api_key'));

export const geminiConfig = {
  apiKey: geminiApiKey || null,
  isConfigured: isGeminiConfigured,
  defaultModel: 'gemini-2.0-flash',
};
