import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useSpeechSynthesis - Web Speech API Text-to-Speech hook
 * Reads assistant responses aloud with play/stop controls and voice calibration.
 */
export function useSpeechSynthesis() {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeMessageId, setActiveMessageId] = useState(null);
  const [voices, setVoices] = useState([]);
  const utteranceRef = useRef(null);

  useEffect(() => {
    const supported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    setIsSupported(supported);

    if (supported) {
      const updateVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveMessageId(null);
    utteranceRef.current = null;
  }, []);

  const speak = useCallback(({ text, messageId, lang = 'en-IN' }) => {
    if (!('speechSynthesis' in window)) {
      console.warn('[SpeechSynthesis] Browser does not support speech synthesis.');
      return;
    }

    // Stop existing playback first
    window.speechSynthesis.cancel();

    if (!text || typeof text !== 'string') return;

    // Remove markdown asterisks/bullets for clean audio reading
    const cleanText = text
      .replace(/\*+/g, '')
      .replace(/#+/g, '')
      .replace(/`+/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang;
    utterance.rate = 0.95; // Slightly measured pacing for clarity
    utterance.pitch = 1.0;

    // Select voice matching the language requested
    if (voices.length > 0) {
      const targetPrefix = (lang || 'en-IN').slice(0, 2).toLowerCase();
      const exactVoice = voices.find((v) => v.lang && v.lang.toLowerCase() === lang.toLowerCase());
      const prefixVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(targetPrefix));
      const indianVoice = voices.find((v) => v.lang === 'en-IN' || v.name.toLowerCase().includes('india'));
      const fallbackVoice = voices.find((v) => v.lang && v.lang.startsWith('en'));

      if (exactVoice) {
        utterance.voice = exactVoice;
      } else if (prefixVoice) {
        utterance.voice = prefixVoice;
      } else if (targetPrefix === 'en' && indianVoice) {
        utterance.voice = indianVoice;
      } else if (fallbackVoice) {
        utterance.voice = fallbackVoice;
      }
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setActiveMessageId(messageId || 'current');
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setActiveMessageId(null);
      utteranceRef.current = null;
    };

    utterance.onerror = (event) => {
      // Ignore canceled error which happens when user stops speech intentionally
      if (event.error !== 'canceled') {
        console.warn('[SpeechSynthesis] Playback error:', event.error);
      }
      setIsSpeaking(false);
      setActiveMessageId(null);
      utteranceRef.current = null;
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [voices]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    isSupported,
    isSpeaking,
    activeMessageId,
    speak,
    stop,
    stopSpeaking: stop,
  };
}
