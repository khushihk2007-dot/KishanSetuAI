/**
 * Language Configuration for KisanSetu AI
 * English (en-IN) is active for Phase 4.
 * Kannada and Hindi are defined for seamless expansion in future phases.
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
    isSupported: false,
    sttCode: 'kn-IN',
    ttsCode: 'kn-IN',
    releasePhase: 'Phase 5',
  },
  'hi-IN': {
    code: 'hi-IN',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    isSupported: false,
    sttCode: 'hi-IN',
    ttsCode: 'hi-IN',
    releasePhase: 'Phase 5',
  },
};

export const DEFAULT_LANGUAGE = 'en-IN';
