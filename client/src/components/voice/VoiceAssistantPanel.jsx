import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Send, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  AlertCircle, 
  Trash2, 
  User, 
  Bot, 
  Check, 
  X,
  Loader2,
  RefreshCw,
  Info
} from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis.js';
import { sendAssistantMessage } from '../../services/api.js';

const SAMPLE_PROMPTS = [
  'How do I qualify for PM-KISAN subsidy?',
  'What should I do for soil preparation in Rabi season?',
  'I spent ₹2,000 on fertilizer. How do I record it?',
  'What documents are needed for drip irrigation schemes?',
];

export function VoiceAssistantPanel({ compact = false }) {
  // Chat state during current session
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Speech Hooks
  const {
    isSupported: isSttSupported,
    isListening,
    transcript,
    setTranscript,
    error: sttError,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({ defaultLang: 'en-IN' });

  const {
    isSupported: isTtsSupported,
    isSpeaking,
    activeMessageId,
    speak,
    stop: stopSpeaking,
  } = useSpeechSynthesis();

  const messagesEndRef = useRef(null);

  // Sync speech transcript into input field when speech recognition updates
  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
    }
  }, [transcript]);

  // Auto scroll to latest message
  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Handle Voice Toggle
  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      // If speaking, stop TTS first
      if (isSpeaking) {
        stopSpeaking();
      }
      setApiError(null);
      resetTranscript();
      startListening();
    }
  };

  // Submit User Message
  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    // Stop active listening or speaking
    if (isListening) stopListening();
    if (isSpeaking) stopSpeaking();

    const userMessageId = `user-${Date.now()}`;
    const userMessage = {
      id: userMessageId,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputText('');
    resetTranscript();
    setIsLoading(true);
    setApiError(null);

    // Format previous history for backend
    const conversationHistory = messages.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    try {
      const response = await sendAssistantMessage({
        message: text,
        conversationHistory,
        language: 'en-IN',
      });

      if (response && response.data && response.data.text) {
        const assistantMessageId = `assistant-${Date.now()}`;
        const assistantMessage = {
          id: assistantMessageId,
          role: 'assistant',
          text: response.data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Auto-read response aloud if user used voice to ask
        if (isTtsSupported && (isListening || transcript)) {
          speak({
            text: response.data.text,
            messageId: assistantMessageId,
            lang: 'en-IN',
          });
        }
      } else {
        throw new Error('Received unexpected empty response from assistant.');
      }
    } catch (err) {
      console.error('[Assistant] Chat error:', err);
      let errorText = err.message || 'Unable to communicate with the assistant. Please try again.';
      
      if (err.data?.error?.code === 'GEMINI_NOT_CONFIGURED') {
        errorText = 'Gemini API key is not configured on the server. Please set GEMINI_API_KEY in server/.env to enable live AI responses.';
      }

      setApiError(errorText);
    } finally {
      setIsLoading(false);
    }
  };

  // Clear Chat History
  const handleClearChat = () => {
    if (isSpeaking) stopSpeaking();
    if (isListening) stopListening();
    setMessages([]);
    setApiError(null);
    resetTranscript();
    setInputText('');
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/90 shadow-sm overflow-hidden flex flex-col">
      
      {/* 1. Header & Controls */}
      <div className="px-4 sm:px-6 py-3.5 bg-gradient-to-r from-stone-50 to-white border-b border-stone-200/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-kisan-green-700 text-white flex items-center justify-center shadow-xs">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-2">
              KisanSetu Voice Assistant
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
                English (en-IN)
              </span>
            </h3>
            <p className="text-[11px] text-stone-500 hidden sm:block">
              Agricultural guidance, scheme discovery & farm bookkeeping
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* TTS Stop Button if speaking */}
          {isSpeaking && (
            <button
              type="button"
              onClick={stopSpeaking}
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 hover:bg-amber-200 transition animate-pulse"
              title="Stop audio playback"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Stop Audio</span>
            </button>
          )}

          {/* Clear Chat */}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition"
              title="Clear conversation"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Error Banners */}
      {sttError && (
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>{sttError.message}</p>
          </div>
          <button
            type="button"
            onClick={resetTranscript}
            className="text-amber-700 hover:text-amber-900 font-bold p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {apiError && (
        <div className="px-4 py-2.5 bg-red-50 border-b border-red-200 text-xs text-red-900 flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            <p>{apiError}</p>
          </div>
          <button
            type="button"
            onClick={() => setApiError(null)}
            className="text-red-700 hover:text-red-900 font-bold p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. Conversation Messages Area */}
      <div className="p-4 sm:p-6 min-h-[260px] max-h-[460px] overflow-y-auto space-y-4 bg-stone-50/40">
        {messages.length === 0 ? (
          /* Empty / Welcome State */
          <div className="py-6 sm:py-8 text-center space-y-4 max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-kisan-green-100/70 text-kisan-green-800 flex items-center justify-center mx-auto shadow-xs">
              <Bot className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h4 className="font-bold text-stone-900 text-base">
                How can I assist your farming today?
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                Tap the microphone button to speak or type your question below. I can help with schemes, fertilizer expenses, and crop guidance.
              </p>
            </div>

            {/* Quick Sample Inquiries */}
            <div className="pt-2 text-left space-y-2">
              <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block text-center sm:text-left">
                Suggested Questions:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SAMPLE_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(prompt)}
                    className="text-left text-xs text-stone-700 bg-white hover:bg-kisan-green-50/80 hover:text-kisan-green-900 border border-stone-200/90 hover:border-kisan-green-300 rounded-xl p-2.5 transition shadow-2xs group flex items-center justify-between"
                  >
                    <span className="truncate mr-2">"{prompt}"</span>
                    <Sparkles className="w-3.5 h-3.5 text-stone-400 group-hover:text-kisan-green-700 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Message List */
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-kisan-green-700 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 space-y-1.5 shadow-2xs text-sm ${
                  msg.role === 'user'
                    ? 'bg-kisan-green-700 text-white rounded-br-xs'
                    : 'bg-white text-stone-800 border border-stone-200/90 rounded-bl-xs'
                }`}
              >
                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                
                <div
                  className={`flex items-center justify-between gap-4 pt-1 text-[10px] ${
                    msg.role === 'user' ? 'text-kisan-green-200' : 'text-stone-400'
                  }`}
                >
                  <span>{msg.timestamp}</span>

                  {/* Read Aloud Button for Assistant Messages */}
                  {msg.role === 'assistant' && isTtsSupported && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isSpeaking && activeMessageId === msg.id) {
                          stopSpeaking();
                        } else {
                          speak({ text: msg.text, messageId: msg.id, lang: 'en-IN' });
                        }
                      }}
                      className="flex items-center gap-1 font-semibold text-kisan-green-700 hover:text-kisan-green-900 transition"
                      title={isSpeaking && activeMessageId === msg.id ? 'Stop reading' : 'Read aloud'}
                    >
                      {isSpeaking && activeMessageId === msg.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                          <span className="text-amber-700 font-bold">Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-stone-200 text-stone-700 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 justify-start items-center">
            <div className="w-8 h-8 rounded-full bg-kisan-green-700 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl px-4 py-3 shadow-2xs flex items-center gap-2 text-xs text-stone-500">
              <Loader2 className="w-4 h-4 animate-spin text-kisan-green-700" />
              <span>KisanSetu is thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 4. Live Speech Transcription Preview (when listening) */}
      {isListening && (
        <div className="px-4 py-3 bg-kisan-green-50 border-t border-kisan-green-200 flex items-center justify-between gap-3 text-xs text-kisan-green-900">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="w-2.5 h-2.5 rounded-full bg-kisan-green-600 animate-ping shrink-0" />
            <span className="font-bold shrink-0">Listening:</span>
            <span className="italic truncate text-stone-700">
              {transcript || 'Speak into your microphone...'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {transcript && (
              <button
                type="button"
                onClick={() => handleSendMessage(transcript)}
                className="px-2.5 py-1 rounded-lg bg-kisan-green-700 text-white font-bold text-xs hover:bg-kisan-green-800 transition"
              >
                Send Spoken
              </button>
            )}
            <button
              type="button"
              onClick={stopListening}
              className="px-2.5 py-1 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold text-xs transition"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* 5. Input Controls & Tactile Microphone Area */}
      <div className="p-3 sm:p-4 bg-stone-50 border-t border-stone-200/90">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2 sm:gap-3"
        >
          {/* Oversized Tactile Microphone Button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 shrink-0 focus:outline-none focus:ring-4 focus:ring-kisan-green-300/50 ${
              isListening
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/30 animate-pulse'
                : 'bg-kisan-green-700 hover:bg-kisan-green-800 text-white shadow-md shadow-kisan-green-700/20 active:scale-95'
            }`}
            title={isListening ? 'Stop listening' : 'Start voice input'}
            aria-label="Voice input"
          >
            {isListening ? (
              <MicOff className="w-6 h-6 animate-pulse" />
            ) : (
              <Mic className="w-6 h-6" />
            )}
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading}
            placeholder={isListening ? 'Listening to speech...' : 'Type your question or speak with the microphone...'}
            className="flex-1 bg-white border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:border-kisan-green-600 focus:ring-2 focus:ring-kisan-green-600/10 transition disabled:opacity-60"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="px-4 sm:px-5 py-3 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-sm shadow-md shadow-kisan-green-700/20 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0"
            title="Send inquiry"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>

        {/* Footer Note */}
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-stone-400">
          <span className="flex items-center gap-1">
            <Info className="w-3 h-3 text-stone-400 shrink-0" />
            Speech is processed locally in browser. No audio recordings stored.
          </span>
          <span className="font-semibold text-stone-600">Pure JavaScript</span>
        </div>
      </div>

    </div>
  );
}

export default VoiceAssistantPanel;
