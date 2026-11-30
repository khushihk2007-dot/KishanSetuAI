/**
 * Multilingual Configuration for KisanSetu AI
 * Supports English (en-IN), Kannada (kn-IN), and Hindi (hi-IN)
 */

export const LANGUAGES = {
  'en-IN': {
    code: 'en-IN',
    label: 'English',
    nativeLabel: 'English (India)',
    isSupported: true,
    sttCode: 'en-IN',
    ttsCode: 'en-IN',
  },
  'kn-IN': {
    code: 'kn-IN',
    label: 'Kannada',
    nativeLabel: 'ಕನ್ನಡ',
    isSupported: true,
    sttCode: 'kn-IN',
    ttsCode: 'kn-IN',
  },
  'hi-IN': {
    code: 'hi-IN',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    isSupported: true,
    sttCode: 'hi-IN',
    ttsCode: 'hi-IN',
  },
};

export const DEFAULT_LANGUAGE = 'en-IN';
