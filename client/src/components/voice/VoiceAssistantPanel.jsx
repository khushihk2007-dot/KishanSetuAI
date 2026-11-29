import React, { useState } from 'react';
import { Mic, MicOff, Send, Sparkles, Volume2, Info } from 'lucide-react';

/**
 * VoiceAssistantPanel - Central interaction component for voice & text assistance.
 * Designed for visual fidelity in Phase 3; actual speech recognition will connect in Phase 4.
 */
export function VoiceAssistantPanel({ compact = false }) {
  const [inputText, setInputText] = useState('');
  const [visualState, setVisualState] = useState('idle'); // 'idle' | 'listening' | 'processing'

  const samplePrompts = [
    'Check subsidies for drip irrigation',
    'I paid ₹1,200 for labor today',
    'What is the mandi price for wheat?',
    'Is my PM-KISAN application approved?',
  ];

  const handleSimulatedMicClick = () => {
    if (visualState === 'idle') {
      setVisualState('listening');
      setTimeout(() => setVisualState('processing'), 2500);
      setTimeout(() => setVisualState('idle'), 4500);
    } else {
      setVisualState('idle');
    }
  };

  const handlePromptClick = (prompt) => {
    setInputText(prompt);
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/90 shadow-sm overflow-hidden">
      {/* Panel Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-stone-50 to-white border-b border-stone-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-kisan-green-700 text-white flex items-center justify-center shadow-sm shadow-kisan-green-700/20">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-2">
              KisanSetu Voice Assistant
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-kisan-green-50 text-kisan-green-800 border border-kisan-green-200">
                Voice-First
              </span>
            </h3>
            <p className="text-xs text-stone-500 hidden sm:block">
              Speak naturally or type your agricultural inquiry
            </p>
          </div>
        </div>

        {/* State Indicator */}
        <div className="flex items-center gap-2 text-xs font-semibold">
          {visualState === 'idle' && (
            <span className="flex items-center gap-1.5 text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-stone-400"></span>
              Ready
            </span>
          )}
          {visualState === 'listening' && (
            <span className="flex items-center gap-1.5 text-kisan-green-700 bg-kisan-green-100 px-2.5 py-1 rounded-full animate-pulse">
              <span className="w-2 h-2 rounded-full bg-kisan-green-600 animate-ping"></span>
              Listening...
            </span>
          )}
          {visualState === 'processing' && (
            <span className="flex items-center gap-1.5 text-kisan-amber-700 bg-kisan-amber-100 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              Processing...
            </span>
          )}
        </div>
      </div>

      {/* Main Conversation / Visual Area */}
      <div className="p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-6">
        {/* Large Tactile Microphone Orb */}
        <div className="relative flex items-center justify-center">
          {/* Animated rings for active state */}
          {visualState === 'listening' && (
            <>
              <div className="absolute w-36 h-36 rounded-full bg-kisan-green-200/50 animate-ping"></div>
              <div className="absolute w-28 h-28 rounded-full bg-kisan-green-300/40 animate-pulse"></div>
            </>
          )}

          <button
            type="button"
            onClick={handleSimulatedMicClick}
            className={`relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-kisan-green-300/60 shadow-lg ${
              visualState === 'listening'
                ? 'bg-kisan-green-600 text-white shadow-kisan-green-600/40 scale-105'
                : visualState === 'processing'
                ? 'bg-kisan-amber-600 text-white shadow-kisan-amber-600/30'
                : 'bg-kisan-green-700 hover:bg-kisan-green-800 text-white shadow-kisan-green-700/30 hover:scale-105 active:scale-95'
            }`}
            aria-label="Toggle voice input"
          >
            {visualState === 'listening' ? (
              <Mic className="w-10 h-10 sm:w-11 sm:h-11 animate-pulse" />
            ) : visualState === 'processing' ? (
              <Sparkles className="w-10 h-10 sm:w-11 sm:h-11 animate-spin" />
            ) : (
              <Mic className="w-10 h-10 sm:w-11 sm:h-11" />
            )}
          </button>
        </div>

        {/* Status prompt */}
        <div className="space-y-1">
          <p className="text-base sm:text-lg font-bold text-stone-900">
            {visualState === 'listening'
              ? 'Listening to your speech...'
              : visualState === 'processing'
              ? 'Understanding your request...'
              : 'Tap the microphone to speak'}
          </p>
          <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">
            Ask about government schemes, log an expense, or check crop advice.
          </p>
        </div>

        {/* Suggested Quick Inquiries */}
        <div className="w-full max-w-xl text-left space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-kisan-amber-600" />
            <span>Try asking or saying:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {samplePrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePromptClick(prompt)}
                className="text-left text-xs sm:text-xs font-medium text-stone-700 bg-stone-50 hover:bg-kisan-green-50/70 hover:text-kisan-green-900 border border-stone-200/80 hover:border-kisan-green-300 rounded-xl px-3 py-2.5 transition flex items-center justify-between group"
              >
                <span className="truncate mr-2">"{prompt}"</span>
                <Volume2 className="w-3.5 h-3.5 text-stone-400 group-hover:text-kisan-green-700 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Text Input Fallback Bar */}
      <div className="p-4 bg-stone-50 border-t border-stone-200/80">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (inputText.trim()) {
              setVisualState('processing');
              setTimeout(() => setVisualState('idle'), 1500);
            }
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Or type your agricultural question here..."
            className="flex-1 bg-white border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:border-kisan-green-600 focus:ring-2 focus:ring-kisan-green-600/10 transition"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-5 py-3 rounded-xl bg-kisan-green-700 text-white font-semibold text-sm hover:bg-kisan-green-800 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0 shadow-sm shadow-kisan-green-700/20"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>

        <div className="mt-2 flex items-center justify-between text-[11px] text-stone-500">
          <span className="flex items-center gap-1">
            <Info className="w-3 h-3 text-stone-400" />
            Voice recognition & Gemini AI processing connect in Phase 4.
          </span>
          <span className="font-medium text-stone-600">English (en-IN)</span>
        </div>
      </div>
    </div>
  );
}
