import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
  Info,
  CheckCircle2,
  Receipt,
  PhoneCall,
  CloudRain,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis.js';
import { sendAssistantMessage, createTransaction } from '../../services/api.js';
import { useFarmer } from '../../context/FarmerContext.jsx';

export function VoiceAssistantPanel({ compact = false }) {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'en-IN';
  const { farmer } = useFarmer();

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
  } = useSpeechRecognition({ defaultLang: currentLang });

  const {
    isSupported: isTtsSupported,
    isSpeaking,
    activeMessageId,
    speak,
    stop: stopSpeaking,
  } = useSpeechSynthesis();

  const messagesEndRef = useRef(null);

  const samplePrompts = [
    t('voice.samplePrompt1', 'How do I qualify for PM-KISAN subsidy?'),
    t('voice.samplePrompt2', 'What should I do for soil preparation in Rabi season?'),
    t('voice.samplePrompt3', 'I spent ₹2,000 on fertilizer. How do I record it?'),
    t('voice.samplePrompt4', 'What documents are needed for drip irrigation schemes?'),
  ];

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
      if (isSpeaking) {
        stopSpeaking();
      }
      setApiError(null);
      resetTranscript();
      startListening({ lang: currentLang });
    }
  };

  // Submit User Message
  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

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
        language: currentLang,
      });

      if (response && response.data && response.data.text) {
        const assistantMessageId = `assistant-${Date.now()}`;
        const assistantMessage = {
          id: assistantMessageId,
          role: 'assistant',
          text: response.data.text,
          transactionProposal: response.data.transactionProposal || null,
          actionCard: response.data.actionCard || null,
          supportCard: response.data.supportCard || null,
          mandiData: response.data.mandiData || null,
          weatherData: response.data.weatherData || null,
          proposalSaved: false,
          proposalCancelled: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Auto-read response aloud if user used voice to ask
        if (isTtsSupported && (isListening || transcript)) {
          speak({
            text: response.data.text,
            messageId: assistantMessageId,
            lang: currentLang,
          });
        }
      } else {
        throw new Error('Received unexpected empty response from assistant.');
      }
    } catch (err) {
      console.error('[Assistant] Chat error:', err);
      let errorText = err.message || 'Unable to communicate with the assistant. Please try again.';
      setApiError(errorText);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmTransaction = async (proposal, messageId) => {
    try {
      await createTransaction({
        farmerId: farmer?.id,
        farmId: farmer?.farm?.id,
        transactionType: proposal.transactionType,
        category: proposal.category,
        amount: proposal.amount,
        description: proposal.description,
        transactionDate: proposal.transactionDate,
        cropName: proposal.cropName,
        quantitySold: proposal.quantitySold,
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, proposalSaved: true } : m
        )
      );

      const isKn = currentLang === 'kn-IN' || currentLang === 'kn';
      const isHi = currentLang === 'hi-IN' || currentLang === 'hi';
      const confirmText = isKn
        ? `₹${Number(proposal.amount).toLocaleString('en-IN')} ಮೊತ್ತದ ${proposal.category} ನಮೂದನ್ನು ನಿಮ್ಮ ಕೃಷಿ ಲೆಕ್ಕಪತ್ರದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ!`
        : isHi
        ? `₹${Number(proposal.amount).toLocaleString('en-IN')} का ${proposal.category} विवरण आपके कृषि लेजर में सफलतापूर्वक सहेज लिया गया है!`
        : `Transaction of ₹${Number(proposal.amount).toLocaleString('en-IN')} for ${proposal.category} has been saved to your farm ledger!`;

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-saved-${Date.now()}`,
          role: 'assistant',
          text: confirmText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setApiError(`Failed to save transaction: ${err.message}`);
    }
  };

  const handleCancelTransaction = (messageId) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, proposalCancelled: true } : m
      )
    );
  };

  const handleClearChat = () => {
    if (isSpeaking) stopSpeaking();
    if (isListening) stopListening();
    setMessages([]);
    setApiError(null);
    resetTranscript();
    setInputText('');
  };

  return (
    <div className={`bg-white rounded-3xl border border-stone-200/90 shadow-sm overflow-hidden flex flex-col ${compact ? 'h-[440px]' : 'h-[520px]'}`}>
      
      {/* 1. Header Bar */}
      <div className="px-4 py-3 bg-stone-50/90 border-b border-stone-200/90 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-kisan-green-700 text-white flex items-center justify-center shadow-xs">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-stone-900 text-sm">
                {t('voice.title', 'KisanSetu Voice Assistant')}
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
                {currentLang === 'kn-IN' ? 'ಕನ್ನಡ' : currentLang === 'hi-IN' ? 'हिन्दी' : 'English'}
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              {t('voice.subtitle', 'Agricultural guidance, scheme discovery & farm bookkeeping')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-stone-800 px-2 py-1 rounded-lg hover:bg-stone-200/60 transition"
              title="Clear chat"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('voice.clearChat', 'Clear')}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Error Banners */}
      {apiError && (
        <div className="px-4 py-2.5 bg-red-50 border-b border-red-200 flex items-center justify-between text-xs text-red-800 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{apiError}</span>
          </div>
          <button 
            type="button"
            onClick={() => setApiError(null)} 
            className="p-1 hover:text-red-950"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {sttError && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{sttError.message}</span>
          </div>
          <button type="button" onClick={resetTranscript} className="p-1 text-amber-700 hover:text-amber-950">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 p-4 text-stone-500">
            <div className="w-12 h-12 rounded-2xl bg-kisan-green-50 text-kisan-green-700 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-kisan-amber-500" />
            </div>
            
            <div className="space-y-1 max-w-sm">
              <h4 className="font-bold text-stone-800 text-sm">
                {t('voice.tapToSpeak', 'Tap microphone to speak')}
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                {t('landing.heroSubtitle')}
              </p>
            </div>

            {/* Prompt Chips */}
            <div className="w-full max-w-md space-y-2 pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block">
                {t('voice.samplePromptsTitle', 'Suggested Questions:')}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {samplePrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(prompt)}
                    className="p-2.5 rounded-xl border border-stone-200 bg-stone-50/70 hover:bg-stone-100/80 hover:border-kisan-green-300 text-xs text-stone-700 transition leading-snug line-clamp-2"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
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

                {/* Interactive Transaction Confirmation Card */}
                {msg.transactionProposal && (
                  <div className="mt-2.5 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-stone-200 pb-1.5">
                      <div className="flex items-center gap-1.5">
                        <Receipt className="w-3.5 h-3.5 text-stone-600" />
                        <span className="font-bold text-stone-800 text-[11px] uppercase tracking-wide">
                          {msg.transactionProposal.transactionType === 'income' 
                            ? (currentLang === 'kn-IN' ? '+ ಆದಾಯ ನಮೂದು' : currentLang === 'hi-IN' ? '+ आय विवरण' : '+ Farm Income Entry') 
                            : (currentLang === 'kn-IN' ? '- ಖರ್ಚು ನಮೂದು' : currentLang === 'hi-IN' ? '- खर्च विवरण' : '- Farm Expense Entry')}
                        </span>
                      </div>
                      <span className="font-mono font-black text-stone-900 text-sm">
                        ₹{Number(msg.transactionProposal.amount).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[11px] text-stone-600">
                      <div>
                        <span className="text-stone-400 font-medium block text-[10px]">{currentLang === 'kn-IN' ? 'ವಿಭಾಗ' : currentLang === 'hi-IN' ? 'श्रेणी' : 'Category'}:</span>
                        <span className="font-semibold text-stone-800">{msg.transactionProposal.category}</span>
                      </div>
                      <div>
                        <span className="text-stone-400 font-medium block text-[10px]">{currentLang === 'kn-IN' ? 'ದಿನಾಂಕ' : currentLang === 'hi-IN' ? 'तारीख' : 'Date'}:</span>
                        <span className="font-mono text-stone-700">{msg.transactionProposal.transactionDate}</span>
                      </div>
                    </div>

                    {msg.transactionProposal.description && (
                      <div className="text-[11px] text-stone-600">
                        <span className="text-stone-400 font-medium block text-[10px]">{currentLang === 'kn-IN' ? 'ವಿವರಣೆ' : currentLang === 'hi-IN' ? 'विवरण' : 'Description'}:</span>
                        <span>{msg.transactionProposal.description}</span>
                      </div>
                    )}

                    {msg.proposalSaved ? (
                      <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-[11px] pt-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{currentLang === 'kn-IN' ? 'ಲೆಕ್ಕಪತ್ರದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ' : currentLang === 'hi-IN' ? 'लेजर में सहेज लिया गया' : 'Saved to Farm Ledger'}</span>
                      </div>
                    ) : msg.proposalCancelled ? (
                      <div className="text-stone-400 text-[11px] pt-1 italic">
                        {currentLang === 'kn-IN' ? 'ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ' : currentLang === 'hi-IN' ? 'रद्द किया गया' : 'Entry cancelled'}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 pt-1.5">
                        <button
                          type="button"
                          onClick={() => handleConfirmTransaction(msg.transactionProposal, msg.id)}
                          className="flex-1 py-1.5 rounded-lg bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-2xs transition flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{currentLang === 'kn-IN' ? 'ದೃಢೀಕರಿಸಿ ಉಳಿಸಿ' : currentLang === 'hi-IN' ? 'पुष्टि करें और सहेजें' : 'Confirm & Save'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCancelTransaction(msg.id)}
                          className="px-3 py-1.5 rounded-lg border border-stone-300 text-stone-600 hover:bg-stone-100 font-medium text-xs transition"
                        >
                          {currentLang === 'kn-IN' ? 'ರದ್ದು' : currentLang === 'hi-IN' ? 'रद्द' : 'Cancel'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Interactive Scheme Action Card */}
                {msg.actionCard && (
                  <div className="mt-2.5 p-3 rounded-xl bg-kisan-green-50 border border-kisan-green-200 text-xs space-y-2 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-kisan-green-900 text-xs">{msg.actionCard.schemeName || 'Government Scheme'}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-kisan-green-200 text-kisan-green-900">
                        {currentLang === 'kn-IN' ? 'ಅರ್ಜಿ ಪ್ರಾರಂಭಿಸಿ' : currentLang === 'hi-IN' ? 'आवेदन शुरू करें' : 'Direct Action'}
                      </span>
                    </div>
                    <Link
                      to={msg.actionCard.url}
                      className="w-full py-1.5 px-3 rounded-lg bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition"
                    >
                      <span>{msg.actionCard.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}

                {/* Human Support Handoff Card */}
                {msg.supportCard && (
                  <div className="mt-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-2 animate-in fade-in">
                    <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
                      <PhoneCall className="w-3.5 h-3.5 text-amber-700" />
                      <span>{currentLang === 'kn-IN' ? 'ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ ಸಹಾಯವಾಣಿ' : currentLang === 'hi-IN' ? 'किसान कॉल सेंटर हेल्पलाइन' : 'Kisan Call Centre (Toll-Free)'}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <a href={`tel:${msg.supportCard.tollFree}`} className="font-mono font-black text-amber-900 text-sm hover:underline">
                          {msg.supportCard.tollFree}
                        </a>
                        <p className="text-[10px] text-amber-700">{msg.supportCard.timings}</p>
                      </div>
                      <a
                        href={`tel:${msg.supportCard.tollFree}`}
                        className="py-1 px-3 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs shadow-2xs transition"
                      >
                        {currentLang === 'kn-IN' ? 'ಕರೆ ಮಾಡಿ' : currentLang === 'hi-IN' ? 'कॉल करें' : 'Call Now'}
                      </a>
                    </div>
                    <p className="text-[10px] text-stone-500 italic border-t border-amber-200/60 pt-1">
                      {msg.supportCard.disclaimer}
                    </p>
                  </div>
                )}

                {/* Sourced Mandi Price Card */}
                {msg.mandiData && (
                  <div className="mt-2.5 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1.5 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-kisan-green-700" />
                        <span className="font-bold text-stone-900">{msg.mandiData.crop} ({msg.mandiData.mandi})</span>
                      </div>
                      <span className="font-mono font-black text-kisan-green-800 text-sm">
                        ₹{msg.mandiData.modalPrice.toLocaleString('en-IN')} {msg.mandiData.unit}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] text-stone-500">
                      <span>Range: ₹{msg.mandiData.minPrice} - ₹{msg.mandiData.maxPrice}</span>
                      <span>Date: {msg.mandiData.marketDate}</span>
                    </div>
                    <p className="text-[9px] text-stone-400">Source: {msg.mandiData.source}</p>
                  </div>
                )}

                {/* Live Weather Card */}
                {msg.weatherData && (
                  <div className="mt-2.5 p-3 rounded-xl bg-blue-50/60 border border-blue-200 text-xs space-y-1.5 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <CloudRain className="w-3.5 h-3.5 text-blue-700" />
                        <span className="font-bold text-blue-950">{msg.weatherData.location}</span>
                      </div>
                      <span className="font-mono font-black text-blue-900 text-sm">
                        {msg.weatherData.temperature}°C
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] text-blue-800">
                      <span>{currentLang === 'kn-IN' ? msg.weatherData.conditionKn : currentLang === 'hi-IN' ? msg.weatherData.conditionHi : msg.weatherData.condition}</span>
                      <span>{currentLang === 'kn-IN' ? 'ಮಳೆ ಸಂಭವನೀಯತೆ' : currentLang === 'hi-IN' ? 'बारिश की संभावना' : 'Rain Prob'}: {msg.weatherData.rainProbabilityPct}%</span>
                    </div>
                    <p className="text-[9px] text-stone-500">Source: {msg.weatherData.source}</p>
                  </div>
                )}
                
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
                          speak({ text: msg.text, messageId: msg.id, lang: currentLang });
                        }
                      }}
                      className="flex items-center gap-1 font-semibold text-kisan-green-700 hover:text-kisan-green-900 transition"
                      title={isSpeaking && activeMessageId === msg.id ? t('voice.ttsMute', 'Stop') : t('voice.ttsUnmute', 'Listen')}
                    >
                      {isSpeaking && activeMessageId === msg.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                          <span className="text-amber-700 font-bold">{t('voice.ttsMute', 'Stop')}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{t('voice.ttsUnmute', 'Listen')}</span>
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
              <span>{t('common.loading', 'KisanSetu is thinking...')}</span>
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
            <span className="font-bold shrink-0">{t('voice.listening', 'Listening:')}</span>
            <span className="italic truncate text-stone-700">
              {transcript || t('voice.tapToSpeak', 'Speak into your microphone...')}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {transcript && (
              <button
                type="button"
                onClick={() => handleSendMessage(transcript)}
                className="px-2.5 py-1 rounded-lg bg-kisan-green-700 text-white font-bold text-xs hover:bg-kisan-green-800 transition"
              >
                {t('voice.send', 'Send Spoken')}
              </button>
            )}
            <button
              type="button"
              onClick={stopListening}
              className="px-2.5 py-1 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold text-xs transition"
            >
              {t('common.close', 'Done')}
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
            placeholder={isListening ? t('voice.listening', 'Listening...') : t('voice.typePlaceholder', 'Type your question or speak with the microphone...')}
            className="flex-1 bg-white border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:border-kisan-green-600 focus:ring-2 focus:ring-kisan-green-600/10 transition disabled:opacity-60"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="px-4 sm:px-5 py-3 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-sm shadow-md shadow-kisan-green-700/20 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0"
            title={t('voice.send', 'Send')}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t('voice.send', 'Send')}</span>
          </button>
        </form>

        {/* Footer Note */}
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-stone-400">
          <span className="flex items-center gap-1">
            <Info className="w-3 h-3 text-stone-400 shrink-0" />
            {t('voice.privacyNotice', 'Speech is processed locally in browser. No audio recordings stored.')}
          </span>
          <span className="font-semibold text-stone-600">{t('voice.pureJsBadge', 'Pure JavaScript')}</span>
        </div>
      </div>

    </div>
  );
}

export default VoiceAssistantPanel;
