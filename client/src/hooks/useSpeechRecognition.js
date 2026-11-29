import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useSpeechRecognition - Web Speech API Speech-to-Text hook
 * Supports live transcription, permission handling, error states, and manual edits.
 */
export function useSpeechRecognition({ defaultLang = 'en-IN' } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(Boolean(SpeechRecognition));
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore errors if recognition already ended
      }
    }
    setIsListening(false);
  }, [isListening]);

  const startListening = useCallback(({ lang = defaultLang } = {}) => {
    setError(null);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError({
        code: 'UNSUPPORTED',
        message: 'Your browser does not support voice recognition. You can continue using text input.',
      });
      return;
    }

    try {
      // Clean up any existing instance
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event) => {
        let userMessage = 'Unable to recognize speech. Please try speaking again or use text.';
        
        switch (event.error) {
          case 'not-allowed':
          case 'permission-denied':
            userMessage = 'Microphone permission was denied. Please allow microphone access in your browser settings, or type your query below.';
            break;
          case 'no-speech':
            userMessage = 'No speech was detected. Please tap the microphone and speak clearly.';
            break;
          case 'network':
            userMessage = 'Speech recognition network error. Please check your connection or use text input.';
            break;
          case 'audio-capture':
            userMessage = 'No microphone was found on your device. Please plug in a microphone or type below.';
            break;
          default:
            userMessage = `Speech recognition error (${event.error}). Text input remains available.`;
        }

        setError({
          code: event.error,
          message: userMessage,
        });
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      setError({
        code: 'INITIALIZATION_FAILED',
        message: 'Failed to start voice recognition. Please try typing your question.',
      });
      setIsListening(false);
    }
  }, [defaultLang]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setError(null);
  }, []);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    setTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}
