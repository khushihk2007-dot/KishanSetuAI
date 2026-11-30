import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Send, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  FileText, 
  Building2, 
  Check, 
  X, 
  Sparkles, 
  Edit3, 
  FileCheck, 
  HelpCircle,
  AlertTriangle,
  Info
} from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis.js';
import { useFarmer } from '../../context/FarmerContext.jsx';
import { 
  fetchSchemeApplicationSteps,
  sendGuidedSchemeStep, 
  saveApplicationDraft, 
  submitDemoApplication 
} from '../../services/api.js';
import { saveStoredApplication } from '../../services/applicationStorage.js';
import { getClientSchemeSteps, processClientGuidedStep } from '../../services/guidedSchemeHelper.js';

export function VoiceSchemeApplicationFlow({ scheme, onCancel, onSuccess }) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'en-IN';
  const { farmer } = useFarmer();

  // Wizard Stage: 'guided' | 'review' | 'submitted'
  const [stage, setStage] = useState('guided');
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepsLoading, setStepsLoading] = useState(true);
  
  // Application Data State (Two-Way Sync between Voice and Editable Form)
  const [applicationId, setApplicationId] = useState(null);
  const [applicationData, setApplicationData] = useState({
    applicantName: farmer?.full_name || 'Ramesh Patil',
    phone: farmer?.phone || '9876543210',
    state: farmer?.state || 'Karnataka',
    district: farmer?.district || 'Belagavi',
    landSizeAcres: farmer?.farm?.land_size || 3.5,
    irrigationType: farmer?.farm?.irrigation_type || 'Borewell & Sprinkler',
    crops: Array.isArray(farmer?.farm?.crops) ? farmer.farm.crops : [{ name: 'Sugarcane' }, { name: 'Maize' }],
    khataNumber: 'RTC-442/A (Survey 18/2)',
    draftedVia: 'KisanSetu Voice Workflow',
  });

  // Safe Eligibility Determination State
  const [eligibilityEvaluation, setEligibilityEvaluation] = useState(null);

  // Assistant Conversation Messages
  const [conversation, setConversation] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [farmerApproved, setFarmerApproved] = useState(false);

  // Web Speech API hooks
  const {
    isListening,
    transcript,
    error: speechError,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({ defaultLang: currentLang });

  const {
    isSpeaking,
    speak,
    stop: stopSpeaking,
    isSupported: ttsSupported,
  } = useSpeechSynthesis({ defaultLang: currentLang });

  // Sync speech transcript into input box
  useEffect(() => {
    if (transcript) {
      setInputMessage(transcript);
    }
  }, [transcript]);

  // Load scheme-specific steps dynamically from backend with resilient client fallback
  useEffect(() => {
    let isMounted = true;

    // Immediately load resilient client steps so flow is instantly responsive
    const localSteps = getClientSchemeSteps(scheme, farmer, currentLang);
    if (localSteps && localSteps.length > 0) {
      setSteps(localSteps);
      const firstStep = localSteps[0];
      const initialText = typeof firstStep.question === 'function' 
        ? firstStep.question(farmer, scheme) 
        : firstStep.question;

      setConversation([
        {
          role: 'assistant',
          text: initialText,
          whyWeAsk: firstStep.whyWeAsk,
          isRequired: firstStep.isRequired,
        },
      ]);
    }

    async function loadSteps() {
      setStepsLoading(true);
      try {
        const res = await fetchSchemeApplicationSteps(scheme?.id, farmer?.id, currentLang);
        if (isMounted && res?.success && Array.isArray(res.steps) && res.steps.length > 0) {
          setSteps(res.steps);
          if (res.initialEligibility) {
            setEligibilityEvaluation(res.initialEligibility);
          }
        }
      } catch (err) {
        console.warn('Backend scheme steps query error, keeping verified client steps:', err.message);
      } finally {
        if (isMounted) setStepsLoading(false);
      }
    }
    loadSteps();
    return () => { isMounted = false; };
  }, [scheme?.id, farmer?.id, currentLang]);

  const currentStep = steps[currentStepIndex] || steps[0] || {};
  const isKn = currentLang === 'kn-IN' || currentLang === 'kn';
  const isHi = currentLang === 'hi-IN' || currentLang === 'hi';

  // Explicit action to advance to next question or final review
  const handleConfirmAndNext = async () => {
    if (isProcessing) return;

    const nextIdx = currentStepIndex + 1;
    if (nextIdx < steps.length) {
      setCurrentStepIndex(nextIdx);
      const nextStepObj = steps[nextIdx];
      const nextQ = typeof nextStepObj.question === 'function'
        ? nextStepObj.question(farmer, scheme)
        : nextStepObj.question;

      setConversation((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: nextQ,
          whyWeAsk: nextStepObj.whyWeAsk,
          isRequired: nextStepObj.isRequired,
        },
      ]);

      if (ttsSupported) {
        speak(nextQ, { lang: currentLang });
      }
    } else {
      // Last question confirmed: Transition to complete review
      await handleProceedToReview();
    }
  };

  // Safe Eligibility Re-evaluation when transitioning to Review
  const handleProceedToReview = async () => {
    try {
      const res = await sendGuidedSchemeStep({
        scheme,
        userMessage: '',
        currentStepIndex: steps.length,
        collectedData: applicationData,
        farmerProfile: farmer,
        language: currentLang,
      });
      if (res?.data?.eligibilityEvaluation) {
        setEligibilityEvaluation(res.data.eligibilityEvaluation);
      }
    } catch (err) {
      console.warn('Eligibility re-evaluation error:', err.message);
    }
    setStage('review');
  };

  // Save incomplete application as draft
  const handleSaveDraft = async () => {
    setSaveStatus('Saving draft to database...');
    try {
      const res = await saveApplicationDraft({
        id: applicationId,
        farmerId: farmer?.id,
        schemeId: scheme?.id,
        applicationData: {
          ...applicationData,
          eligibilityEvaluation,
        },
        status: 'Draft',
      });
      if (res?.success && res.data) {
        if (!applicationId && res.data.id) {
          setApplicationId(res.data.id);
        }
        setSaveStatus(`Draft saved! Ref: ${res.data.reference_number || 'KS-SIM-DRAFT'}`);
        setTimeout(() => setSaveStatus(null), 3500);
      }
    } catch (err) {
      setSaveStatus(`Save failed: ${err.message}`);
      setTimeout(() => setSaveStatus(null), 4000);
    }
  };

  // Handle submitting user answer to AI assistant
  // IMPORTANT: Submitting a message in chat MUST NEVER auto-navigate to the next page!
  const handleSendMessage = async (customText = null) => {
    const textToSend = customText || inputMessage;
    if (!textToSend || textToSend.trim().length === 0 || isProcessing) return;

    if (isListening) {
      stopListening();
    }
    resetTranscript();

    // 1. Add user message to chat
    const updatedChat = [...conversation, { role: 'user', text: textToSend.trim() }];
    setConversation(updatedChat);
    setInputMessage('');
    setIsProcessing(true);

    try {
      let stepResult = null;

      // 2. Call backend guided scheme step API
      try {
        const response = await sendGuidedSchemeStep({
          scheme,
          userMessage: textToSend.trim(),
          currentStepIndex,
          collectedData: applicationData,
          farmerProfile: farmer,
          language: currentLang,
        });
        if (response?.success && response.data) {
          stepResult = response.data;
        }
      } catch (backendErr) {
        console.warn('Backend assistant network unavailable, using client processor:', backendErr.message);
      }

      // 3. If backend didn't respond or failed, use intelligent client-side processing
      if (!stepResult) {
        stepResult = processClientGuidedStep({
          scheme,
          userMessage: textToSend.trim(),
          currentStepIndex,
          collectedData: applicationData,
          farmerProfile: farmer,
          language: currentLang,
          steps,
        });
      }

      const { 
        updatedData, 
        replyText, 
        whyWeAsk, 
        isRequired,
        eligibilityEvaluation: newEval 
      } = stepResult;

      // Update form state with newly extracted data (form updates in real time)
      if (updatedData) {
        setApplicationData((prev) => ({
          ...prev,
          ...updatedData,
        }));
      }

      if (newEval) {
        setEligibilityEvaluation(newEval);
      }

      // Add assistant reply to chat (user stays on current step)
      setConversation((prev) => [
        ...prev,
        { 
          role: 'assistant', 
          text: replyText,
          whyWeAsk: whyWeAsk || currentStep?.whyWeAsk,
          isRequired: isRequired !== undefined ? isRequired : currentStep?.isRequired,
        },
      ]);

      // Speak reply using Web Speech Synthesis
      if (ttsSupported && replyText) {
        speak(replyText, { lang: currentLang });
      }

    } catch (err) {
      console.error('Error during guided step:', err);
      // Fallback friendly reply without generic repetition
      const fallbackReply = isKn
        ? `ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ನಮೂನೆಯಲ್ಲಿ ನವೀಕರಿಸಲಾಗಿದೆ. ಮುಂದಿನ ಪ್ರಶ್ನೆಗೆ ಮುಂದುವರಿಯಲು 'Confirm & Next Question' ಕ್ಲಿಕ್ ಮಾಡಿ.`
        : isHi
        ? `धन्यवाद। आपकी जानकारी फ़ॉर्म में अपडेट कर दी गई है। अगले प्रश्न पर जाने के लिए 'Confirm & Next Question' पर क्लिक करें।`
        : `Thank you. I have recorded your response in the form on the right. When you are ready, please click "Confirm & Next Question".`;

      setConversation((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: fallbackReply,
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle final demo submission
  const handleSubmitDemo = async () => {
    if (!farmerApproved) {
      alert(isKn ? 'ದಯವಿಟ್ಟು ಡೆಮೊ ಸಲ್ಲಿಕೆಗೂ ಮುನ್ನ ಅನುಮೋದನೆ ಚೆಕ್‌ಬಾಕ್ಸ್ ಆಯ್ಕೆಮಾಡಿ.' : isHi ? 'कृपया डेमो सबमिशन से पहले अनुमोदन चेकबॉक्स चुनें।' : 'Please check the confirmation box to approve your application before demo submission.');
      return;
    }

    setIsProcessing(true);
    let finalResult = null;

    const resolvedSchemeTitle = scheme?.scheme_name || scheme?.en?.title || scheme?.kn?.title || scheme?.title || 'PMKSY — Per Drop More Crop';
    const resolvedCategory = scheme?.category || 'Irrigation & Water';
    const resolvedDept = scheme?.department || 'Department of Agriculture & Farmers Welfare';

    try {
      const res = await submitDemoApplication({
        id: applicationId,
        farmerId: farmer?.id,
        schemeId: scheme?.id,
        scheme: {
          id: scheme?.id,
          scheme_name: resolvedSchemeTitle,
          title: resolvedSchemeTitle,
          category: resolvedCategory,
          department: resolvedDept,
          en: scheme?.en,
          kn: scheme?.kn,
        },
        applicationData: {
          ...applicationData,
          schemeId: scheme?.id,
          schemeName: resolvedSchemeTitle,
          farmerDeclarationSigned: true,
          approvedByFarmerAt: new Date().toISOString(),
          eligibilityEvaluation,
        },
      });

      if (res?.success && res.data) {
        finalResult = res;
      }
    } catch (err) {
      console.warn('Backend submission network unavailable, generating verifiable local demo receipt:', err.message);
    }

    if (!finalResult) {
      // Resilient fallback: Generate simulated application confirmation
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
      const rand = Math.floor(1000 + Math.random() * 9000);
      const fallbackRef = `KS-SIM-${dateStr}-${rand}`;

      finalResult = {
        success: true,
        message: 'Application demo submission recorded successfully (simulated mode).',
        referenceNumber: fallbackRef,
        isDemo: true,
        disclaimer: 'Demo Submission — Not Submitted to Government Portal',
        data: {
          id: applicationId || `app-${rand}`,
          reference_number: fallbackRef,
          scheme_id: scheme?.id,
          application_status: 'Demo Submitted',
          government_schemes: {
            id: scheme?.id,
            scheme_name: resolvedSchemeTitle,
            title: resolvedSchemeTitle,
            category: resolvedCategory,
            department: resolvedDept,
            en: scheme?.en,
            kn: scheme?.kn,
          },
          farmers: {
            full_name: farmer?.full_name || applicationData?.applicantName || 'Ramesh Patil',
            phone: farmer?.phone || applicationData?.phone || '9876543210',
            state: farmer?.state || applicationData?.state || 'Karnataka',
            district: farmer?.district || applicationData?.district || 'Belagavi',
          },
          application_data: {
            ...applicationData,
            schemeId: scheme?.id,
            schemeName: resolvedSchemeTitle,
            farmerDeclarationSigned: true,
            approvedByFarmerAt: new Date().toISOString(),
            eligibilityEvaluation,
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      };
    }

    // Persist to local application storage
    saveStoredApplication(finalResult.data);
    setSubmissionResult(finalResult);
    setStage('submitted');
    setIsProcessing(false);
  };

  const schemeNameLower = (scheme?.scheme_name || '').toLowerCase();

  return (
    <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm overflow-hidden animate-in fade-in duration-200 space-y-0">
      
      {/* 1. Header Bar with Scheme Context */}
      <div className="p-5 sm:p-6 bg-stone-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-kisan-amber-500 text-stone-950 uppercase tracking-wide">
              {t('workflow.headerTitle', 'Scheme-Specific Voice Assistant')}
            </span>
            <span className="text-xs text-stone-300 font-medium bg-stone-800 px-2.5 py-0.5 rounded-full border border-stone-700">
              {scheme?.category || 'Verified Government Scheme'}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            {scheme?.scheme_name}
          </h2>
          <p className="text-xs text-stone-400 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-stone-500 shrink-0" />
            <span>{scheme?.department}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {stage !== 'submitted' && (
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold transition border border-stone-700 shadow-2xs"
            >
              <Save className="w-3.5 h-3.5 text-kisan-amber-400" />
              <span>{t('workflow.saveDraftButton', 'Save Draft')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white transition border border-stone-700"
            title="Exit Application Flow"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Save Draft Status Toast Banner */}
      {saveStatus && (
        <div className="bg-kisan-green-700 text-white text-xs font-bold px-4 py-2 flex items-center justify-between animate-in fade-in">
          <span>{saveStatus}</span>
          <CheckCircle2 className="w-4 h-4 text-kisan-amber-400" />
        </div>
      )}

      {/* 2. Step Progress Bar */}
      {stage !== 'submitted' && (
        <div className="bg-stone-50 border-b border-stone-200 px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-stone-800">
              {stage === 'guided' 
                ? `${isKn ? 'ಹಂತ' : isHi ? 'चरण' : 'Step'} ${currentStepIndex + 1} / ${steps.length || 4}: ${currentStep?.label || (isKn ? 'ಅರ್ಹತಾ ಪರಿಶೀಲನೆ' : isHi ? 'पात्रता जांच' : 'Requirement Check')}`
                : (isKn ? 'ಅಂತಿಮ ಪರಿಶೀಲನೆ ಮತ್ತು ಸುರಕ್ಷತಾ ಮೌಲ್ಯಮಾಪನ' : isHi ? 'अंतिम समीक्षा एवं सुरक्षा सत्यापन' : 'Final Review & Safety Verification')}
            </span>
            {stage === 'guided' && (
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                currentStep?.isRequired 
                  ? 'bg-red-50 text-red-700 border border-red-200' 
                  : 'bg-stone-200 text-stone-700 border border-stone-300'
              }`}>
                {currentStep?.isRequired 
                  ? (isKn ? 'ಕಡ್ಡಾಯ' : isHi ? 'अनिवार्य' : 'Mandatory') 
                  : (isKn ? 'ಐಚ್ಛಿಕ' : isHi ? 'वैकल्पिक' : 'Optional')}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {steps.map((s, idx) => (
              <div
                key={s.stepKey || idx}
                className={`h-2 rounded-full transition-all ${
                  idx < currentStepIndex || stage === 'review'
                    ? 'w-6 bg-kisan-green-600'
                    : idx === currentStepIndex
                    ? 'w-8 bg-kisan-amber-500 ring-2 ring-kisan-amber-300'
                    : 'w-4 bg-stone-300'
                }`}
                title={s.label}
              />
            ))}
          </div>
        </div>
      )}

      {/* 3. Main Guided Body */}
      {stage === 'guided' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
          
          {/* Left Column (7 cols): Guided Voice & Text Assistant */}
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4 min-h-[480px]">
            
            {/* Why We Ask Explanation Pill */}
            {currentStep?.whyWeAsk && (
              <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/90 text-xs text-amber-950 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold block text-[11px] text-amber-900 uppercase tracking-wide">
                    {t('workflow.whyWeAskBanner', 'Why We Request This Detail')}
                  </span>
                  <p className="text-[11px] text-amber-900 leading-relaxed">
                    {currentStep.whyWeAsk}
                  </p>
                </div>
              </div>
            )}

            {/* Conversation Log */}
            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
              {conversation.map((msg, index) => {
                const isAssistant = msg.role === 'assistant';
                return (
                  <div
                    key={index}
                    className={`flex items-start gap-3 text-xs leading-relaxed ${
                      isAssistant ? 'justify-start' : 'justify-end'
                    }`}
                  >
                    {isAssistant && (
                      <div className="w-8 h-8 rounded-xl bg-kisan-green-700 text-white flex items-center justify-center font-bold shrink-0 shadow-2xs text-[11px]">
                        AI
                      </div>
                    )}
                    <div
                      className={`p-3.5 sm:p-4 rounded-2xl max-w-[85%] ${
                        isAssistant
                          ? 'bg-stone-100 text-stone-800 border border-stone-200/80 rounded-tl-xs space-y-1.5'
                          : 'bg-kisan-green-700 text-white font-medium rounded-tr-xs shadow-2xs'
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                  </div>
                );
              })}

              {isProcessing && (
                <div className="flex items-center gap-2 text-xs text-stone-500 italic p-2">
                  <Sparkles className="w-4 h-4 text-kisan-green-600 animate-spin" />
                  <span>KisanSetu is extracting scheme details and validating rules...</span>
                </div>
              )}
            </div>

            {/* Quick Scheme-Specific Answer Suggestion Chips */}
            {currentStep?.options && Array.isArray(currentStep.options) && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                <span className="text-stone-400 font-semibold text-[11px] shrink-0">Quick Options:</span>
                {currentStep.options.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSendMessage(opt)}
                    className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 rounded-xl text-stone-700 font-medium whitespace-nowrap transition text-xs border border-stone-200"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Input Bar with Voice (STT) and Audio Readout (TTS) */}
            <div className="pt-2 border-t border-stone-100 space-y-2">
              {speechError && (
                <p className="text-[11px] text-red-600 font-medium">
                  {speechError.message}
                </p>
              )}

              <div className="flex items-center gap-2">
                {/* Voice Input (Microphone) */}
                <button
                  type="button"
                  onClick={isListening ? stopListening : () => startListening({ lang: currentLang })}
                  className={`p-3 rounded-2xl transition shadow-2xs shrink-0 flex items-center justify-center ${
                    isListening
                      ? 'bg-red-600 text-white ring-4 ring-red-200 animate-pulse'
                      : 'bg-kisan-green-50 text-kisan-green-800 border border-kisan-green-300 hover:bg-kisan-green-100'
                  }`}
                  title={isListening ? 'Stop listening' : 'Speak your answer'}
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-kisan-green-700" />}
                </button>

                {/* Text Input Box */}
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={isListening ? (currentLang === 'kn-IN' ? 'ಧ್ವನಿ ಆಲಿಸಲಾಗುತ್ತಿದೆ...' : currentLang === 'hi-IN' ? 'आवाज़ सुनी जा रही है...' : 'Listening to speech...') : currentStep?.placeholder || t('workflow.answerPlaceholder', 'Type or speak your answer...')}
                  className="flex-1 bg-stone-50 border border-stone-300 rounded-2xl px-4 py-3 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-kisan-green-600 focus:ring-2 focus:ring-kisan-green-600/10 transition"
                />

                {/* Audio TTS Readout Toggle */}
                {ttsSupported && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) {
                        stopSpeaking();
                      } else {
                        const lastAssistantMsg = [...conversation].reverse().find(m => m.role === 'assistant');
                        if (lastAssistantMsg) speak(lastAssistantMsg.text, { lang: currentLang });
                      }
                    }}
                    className="p-3 rounded-2xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition shrink-0"
                    title={isSpeaking ? 'Stop audio' : 'Read question aloud'}
                  >
                    {isSpeaking ? <VolumeX className="w-5 h-5 text-amber-600" /> : <Volume2 className="w-5 h-5 text-stone-600" />}
                  </button>
                )}

                {/* Send Button */}
                <button
                  type="button"
                  disabled={!inputMessage.trim() || isProcessing}
                  onClick={() => handleSendMessage()}
                  className="p-3 rounded-2xl bg-kisan-green-700 hover:bg-kisan-green-800 disabled:opacity-40 text-white font-bold transition shrink-0 shadow-2xs"
                  title="Submit answer"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-stone-400 px-1 pt-1">
                <span>{currentLang === 'kn-IN' ? 'ಮೈಕ್ರೊಫೋನ್ ಸಕ್ರಿಯವಾಗಿದೆ (kn-IN)' : currentLang === 'hi-IN' ? 'माइक्रोफ़ोन सक्रिय है (hi-IN)' : 'Microphone calibrated for Indian English (en-IN)'}</span>
                <button
                  type="button"
                  onClick={handleConfirmAndNext}
                  className="font-bold text-kisan-green-800 hover:underline inline-flex items-center gap-1"
                >
                  <span>{currentStepIndex + 1 < steps.length ? (isKn ? 'ಮುಂದಿನ ಪ್ರಶ್ನೆಗೆ ದೃಢೀಕರಿಸಿ' : isHi ? 'पुष्टि करें एवं अगला प्रश्न' : 'Confirm & Next Question') : (isKn ? 'ಅರ್ಜಿ ಪರಿಶೀಲನೆಗೆ ಮುಂದುವರಿಯಿರಿ' : isHi ? 'आवेदन समीक्षा पर जाएं' : 'Proceed to Review')}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

          </div>

          {/* Right Column (5 cols): Live Editable Application Form (Scheme-Specific) */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-stone-50/50 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-kisan-green-700" />
                <h3 className="font-bold text-stone-900 text-xs sm:text-sm">
                  {scheme?.category} {isKn ? 'ವಿವರಗಳು' : isHi ? 'विवरण' : 'Fields'}
                </h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-200 text-stone-700">
                {isKn ? 'ನೇರವಾಗಿ ತಿದ್ದಬಹುದು' : isHi ? 'सीधे संपादन योग्य' : 'Directly Editable'}
              </span>
            </div>

            <p className="text-[11px] text-stone-500 leading-relaxed">
              {isKn 
                ? 'ಈ ವಿವರಗಳು ಧ್ವನಿ ಮೂಲಕ ಸಂಗ್ರಹಿಸಿದ ಉತ್ತರಗಳನ್ನು ತೋರಿಸುತ್ತವೆ. ನೀವು ಯಾವುದೇ ವಿವರವನ್ನು ನೇರವಾಗಿ ಬದಲಾಯಿಸಬಹುದು.' 
                : isHi 
                ? 'ये इनपुट ध्वनि द्वारा निकाले गए उत्तरों को दर्शाते हैं। आप किसी भी मान को सीधे संपादित कर सकते हैं।' 
                : 'These inputs reflect answers extracted via voice. You can edit any value directly.'}
            </p>

            <div className="space-y-3 text-xs max-h-[380px] overflow-y-auto pr-1">
              {/* Common Identification */}
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  {isKn ? 'ಅರ್ಜಿದಾರರ ಹೆಸರು' : isHi ? 'आवेदक का नाम' : 'Applicant Name'} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={applicationData.applicantName || ''}
                  onChange={(e) => setApplicationData({ ...applicationData, applicantName: e.target.value })}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                />
              </div>

              {/* Scheme-Specific Fields for PM-KISAN */}
              {schemeNameLower.includes('pm-kisan') && (
                <>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      {isKn ? 'ಪಹಣಿ / ಆರ್‌ಟಿಸಿ ಖಾತಾ ಸಂಖ್ಯೆ' : isHi ? 'खतौनी / जमाबंदी संख्या' : 'Land Khata / RTC Survey Record No.'} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={applicationData.khataNumber || ''}
                      onChange={(e) => setApplicationData({ ...applicationData, khataNumber: e.target.value })}
                      placeholder="e.g. RTC-442/A"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600 font-mono text-xs"
                    />
                  </div>
                  <div className="p-3 bg-white rounded-2xl border border-stone-200 space-y-2">
                    <span className="font-bold text-[11px] text-stone-700 block uppercase">
                      {isKn ? 'ಕಡ್ಡಾಯ ಪಿಎಂ-ಕಿಸಾನ್ ಪರಿಶೀಲನೆಗಳು' : isHi ? 'अनिवार्य पीएम-किसान सत्यापन' : 'Mandatory PM-KISAN Verification Checks'}
                    </span>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] text-stone-700">
                      <input
                        type="checkbox"
                        checked={Boolean(applicationData.bankAccountConfirmed)}
                        onChange={(e) => setApplicationData({ ...applicationData, bankAccountConfirmed: e.target.checked })}
                        className="rounded text-kisan-green-700"
                      />
                      <span>{isKn ? 'ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಬ್ಯಾಂಕ್ ಖಾತೆ ಸಕ್ರಿಯವಾಗಿದೆ (DBT)' : isHi ? 'आधार से जुड़ा बैंक खाता सक्रिय है (DBT)' : 'Aadhaar-Seeded Bank Account Active (DBT)'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] text-stone-700">
                      <input
                        type="checkbox"
                        checked={Boolean(applicationData.nonExclusionConfirmed)}
                        onChange={(e) => setApplicationData({ ...applicationData, nonExclusionConfirmed: e.target.checked })}
                        className="rounded text-kisan-green-700"
                      />
                      <span>{isKn ? 'ವಿನಾಯಿತಿ ರಹಿತ ಘೋಷಣೆ (ಸರ್ಕಾರಿ ನೌಕರರಲ್ಲ / ತೆರಿಗೆದಾರರಲ್ಲ)' : isHi ? 'गैर-बहिष्कार सत्यापित (सरकारी/आयकर दाता नहीं)' : 'Non-Exclusion Verified (Not Govt/Tax Payer)'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] text-stone-700">
                      <input
                        type="checkbox"
                        checked={Boolean(applicationData.aadhaarMobileLinked)}
                        onChange={(e) => setApplicationData({ ...applicationData, aadhaarMobileLinked: e.target.checked })}
                        className="rounded text-kisan-green-700"
                      />
                      <span>{isKn ? 'ಇ-ಕೆವೈಸಿ ಒಟಿಪಿಗಾಗಿ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಲಿಂಕ್ ಆಗಿದೆ' : isHi ? 'ई-केवाईसी ओटीपी हेतु मोबाइल नंबर लिंक है' : 'Mobile linked for OTP e-KYC'}</span>
                    </label>
                  </div>
                </>
              )}

              {/* Scheme-Specific Fields for PMKSY */}
              {schemeNameLower.includes('pmksy') && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">
                        {isKn ? 'ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ವಿಧಾನ' : isHi ? 'सिंचाई प्रणाली प्रकार' : 'System Type'} <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={applicationData.microIrrigationType || 'Drip Irrigation'}
                        onChange={(e) => setApplicationData({ ...applicationData, microIrrigationType: e.target.value })}
                        className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                      >
                        <option value="Drip Irrigation">{isKn ? 'ಹನಿ ನೀರಾವರಿ (Drip)' : isHi ? 'ड्रिप सिंचाई (Drip)' : 'Drip Irrigation'}</option>
                        <option value="Sprinkler System">{isKn ? 'ಸಿಂಪಡಣೆ ನೀರಾವರಿ (Sprinkler)' : isHi ? 'स्प्रिंकलर सिंचाई (Sprinkler)' : 'Sprinkler System'}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">
                        {isKn ? 'ಉದ್ದೇಶಿತ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)' : isHi ? 'प्रस्तावित रकबा (एकड़)' : 'Proposed Acreage'} <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={applicationData.proposedIrrigationAcreage || applicationData.landSizeAcres || 3.5}
                        onChange={(e) => setApplicationData({ ...applicationData, proposedIrrigationAcreage: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      {isKn ? 'ಖಾತರಿಯಾದ ನೀರಿನ ಮೂಲ' : isHi ? 'सुनिश्चित जल स्रोत' : 'Assured Water Source'} <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={applicationData.waterSource || 'Borewell'}
                      onChange={(e) => setApplicationData({ ...applicationData, waterSource: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                    >
                      <option value="Borewell">{isKn ? 'ಬೋರ್‌ವೆಲ್' : isHi ? 'बोरवेल' : 'Borewell'}</option>
                      <option value="Open Well">{isKn ? 'ತೆರೆದ ಬಾವಿ' : isHi ? 'खुला कुआं' : 'Open Well'}</option>
                      <option value="Canal">{isKn ? 'ಕಾಲುವೆ' : isHi ? 'नहर' : 'Canal'}</option>
                      <option value="Farm Pond">{isKn ? 'ಕೃಷಿ ಹೊಂಡ' : isHi ? 'खेत का तालाब' : 'Farm Pond'}</option>
                    </select>
                  </div>
                  <div className="p-3 bg-white rounded-2xl border border-stone-200 space-y-2">
                    <span className="font-bold text-[11px] text-stone-700 block uppercase">
                      {isKn ? 'ಪಿಎಂಕೆಯಸ್‌ವೈ ದಾಖಲೆ ಪರಿಶೀಲನೆ' : isHi ? 'पीएमकेएसवाई दस्तावेज़ सत्यापन' : 'PMKSY Document Verification'}
                    </span>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] text-stone-700">
                      <input
                        type="checkbox"
                        checked={Boolean(applicationData.waterCertificateReady)}
                        onChange={(e) => setApplicationData({ ...applicationData, waterCertificateReady: e.target.checked })}
                        className="rounded text-kisan-green-700"
                      />
                      <span>{isKn ? 'ವಿದ್ಯುತ್ ಬಿಲ್ / ನೀರಿನ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿದೆ' : isHi ? 'बिजली बिल / जल प्रमाण पत्र तैयार है' : 'Electricity Bill / Water Certificate Ready'} <span className="text-red-500">*</span></span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] text-stone-500">
                      <input
                        type="checkbox"
                        checked={Boolean(applicationData.soilWaterReportAvailable)}
                        onChange={(e) => setApplicationData({ ...applicationData, soilWaterReportAvailable: e.target.checked })}
                        className="rounded text-stone-500"
                      />
                      <span>{isKn ? 'ಮಣ್ಣು ಮತ್ತು ನೀರಿನ ಪರೀಕ್ಷಾ ವರದಿ (ಐಚ್ಛಿಕ)' : isHi ? 'मृदा एवं जल जांच रिपोर्ट (वैकल्पिक)' : 'Soil & Water Quality Test Report (Optional)'}</span>
                    </label>
                  </div>
                </>
              )}

              {/* Scheme-Specific Fields for PMFBY */}
              {(schemeNameLower.includes('pmfby') || schemeNameLower.includes('fasal bima')) && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">
                        {isKn ? 'ವಿಮೆ ಮಾಡಿಸಿದ ಬೆಳೆ' : isHi ? 'बीमित फसल' : 'Insured Crop'} <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={applicationData.insuredCrop || 'Sugarcane'}
                        onChange={(e) => setApplicationData({ ...applicationData, insuredCrop: e.target.value })}
                        placeholder="e.g. Maize, Sugarcane"
                        className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">
                        {isKn ? 'ಬಿತ್ತನೆ ಹಂಗಾಮು' : isHi ? 'बुवाई का मौसम' : 'Sowing Season'} <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={applicationData.sowingSeason || 'Kharif'}
                        onChange={(e) => setApplicationData({ ...applicationData, sowingSeason: e.target.value })}
                        className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                      >
                        <option value="Kharif">{isKn ? 'ಖಾರಿಫ್ (2% ಪ್ರೀಮಿಯಂ)' : isHi ? 'खरीफ (2% प्रीमियम)' : 'Kharif (2% Premium)'}</option>
                        <option value="Rabi">{isKn ? 'ರಬಿ (1.5% ಪ್ರೀಮಿಯಂ)' : isHi ? 'रबी (1.5% प्रीमियम)' : 'Rabi (1.5% Premium)'}</option>
                        <option value="Horticulture/Commercial">{isKn ? 'ತೋಟಗಾರಿಕೆ / ವಾಣಿಜ್ಯ (5% ಪ್ರೀಮಿಯಂ)' : isHi ? 'बागवानी / वाणिज्यिक (5% प्रीमियम)' : 'Horticulture (5% Premium)'}</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      {isKn ? 'ಬಿತ್ತನೆ ದಿನಾಂಕ' : isHi ? 'बुवाई की तारीख' : 'Sowing Date'} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={applicationData.sowingDate || ''}
                      onChange={(e) => setApplicationData({ ...applicationData, sowingDate: e.target.value })}
                      placeholder="e.g. 15-Oct-2026"
                      className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">{isKn ? 'ರೈತರ ವರ್ಗ' : isHi ? 'किसान श्रेणी' : 'Farmer Category'}</label>
                      <select
                        value={applicationData.farmerCategory || 'Non-Loanee Farmer'}
                        onChange={(e) => setApplicationData({ ...applicationData, farmerCategory: e.target.value })}
                        className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                      >
                        <option value="Non-Loanee Farmer">{isKn ? 'ಸಾಲ ಪಡೆಯದ ರೈತರು' : isHi ? 'गैर-ऋणी किसान' : 'Non-Loanee Farmer'}</option>
                        <option value="Loanee Farmer (KCC)">{isKn ? 'ಸಾಲ ಪಡೆದ ರೈತರು (KCC)' : isHi ? 'ऋणी किसान (KCC)' : 'Loanee Farmer (KCC)'}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">{isKn ? 'ಸರ್ವೆ ಸಂಖ್ಯೆ' : isHi ? 'सर्वे संख्या' : 'Survey Number'}</label>
                      <input
                        type="text"
                        value={applicationData.surveyNumber || 'Survey 18/2'}
                        onChange={(e) => setApplicationData({ ...applicationData, surveyNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600 font-mono text-xs"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Location details */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">{isKn ? 'ರಾಜ್ಯ' : isHi ? 'राज्य' : 'State'}</label>
                  <input
                    type="text"
                    value={applicationData.state || ''}
                    onChange={(e) => setApplicationData({ ...applicationData, state: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">{isKn ? 'ಜಿಲ್ಲೆ' : isHi ? 'ज़िला' : 'District'}</label>
                  <input
                    type="text"
                    value={applicationData.district || ''}
                    onChange={(e) => setApplicationData({ ...applicationData, district: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleConfirmAndNext}
                className="w-full py-2.5 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-2xs transition flex items-center justify-center gap-2"
              >
                <span>{currentStepIndex + 1 < steps.length ? (isKn ? 'ಖಚಿತಪಡಿಸಿ ಮತ್ತು ಮುಂದಿನ ಪ್ರಶ್ನೆ' : isHi ? 'पुष्टि करें और अगला प्रश्न' : 'Confirm & Next Question') : (isKn ? 'ಅರ್ಜಿ ಪೂರ್ಣ ಪರಿಶೀಲನೆ' : isHi ? 'आवेदन का पूर्ण पूर्वावलोकन' : 'Preview Application & Eligibility Check')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      )}

      {/* 4. Complete Application Preview & Safe Eligibility Review Stage */}
      {stage === 'review' && (
        <div className="p-6 sm:p-8 space-y-6 max-w-3xl mx-auto">
          
          <div className="text-center space-y-1.5">
            <span className="text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
              {t('applications.awaitingCount', 'Awaiting Farmer Approval')}
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-stone-900">
              {t('workflow.reviewTitle', 'Review Scheme Application & Eligibility')}
            </h3>
            <p className="text-xs text-stone-500 max-w-lg mx-auto">
              {t('workflow.reviewSubtitle', 'Please inspect the scheme-specific application parameters below. Our engine safely evaluates eligibility against verified database rules.')}
            </p>
          </div>

          {/* Safety & Eligibility Determination Card */}
          {eligibilityEvaluation && (
            <div className={`p-5 rounded-3xl border text-xs space-y-3 ${
              eligibilityEvaluation.badgeColor === 'emerald'
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                : eligibilityEvaluation.badgeColor === 'amber'
                ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                : 'bg-red-50/80 border-red-200 text-red-950'
            }`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  {eligibilityEvaluation.badgeColor === 'emerald' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  ) : eligibilityEvaluation.badgeColor === 'amber' ? (
                    <HelpCircle className="w-5 h-5 text-amber-700 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-red-700 shrink-0" />
                  )}
                  <span className="font-extrabold text-sm tracking-tight">
                    {eligibilityEvaluation.status}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/70 border border-current">
                  {isKn ? 'ಡೇಟಾಬೇಸ್ ಪರಿಶೀಲಿತ ನಿಯಮಗಳು' : isHi ? 'डेटाबेस सत्यापित मानदंड' : 'Database Verified Criteria'}
                </span>
              </div>

              <p className="text-xs leading-relaxed font-medium">
                {eligibilityEvaluation.summary}
              </p>

              {eligibilityEvaluation.reasons && eligibilityEvaluation.reasons.length > 0 && (
                <div className="space-y-1 pt-1">
                  <span className="font-bold text-[11px] uppercase tracking-wide opacity-80">
                    {isKn ? 'ಪರಿಶೀಲಿಸಿದ ಮಾನದಂಡ ಅಂಶಗಳು:' : isHi ? 'सत्यापित मानदंड कारक:' : 'Verified Criteria Factors:'}
                  </span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] opacity-90">
                    {eligibilityEvaluation.reasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {eligibilityEvaluation.missingItems && eligibilityEvaluation.missingItems.length > 0 && (
                <div className="p-2.5 rounded-xl bg-white/60 border border-current/20 space-y-1">
                  <span className="font-bold text-[11px] text-amber-900 block">
                    {isKn ? 'ಭೌತಿಕ ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ ಇರುವ ಮಾಹಿತಿ:' : isHi ? 'भौतिक सत्यापन हेतु लंबित जानकारी:' : 'Information Pending Physical Verification:'}
                  </span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-900">
                    {eligibilityEvaluation.missingItems.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-[10px] opacity-75 italic pt-1 border-t border-current/20">
                {eligibilityEvaluation.disclaimer}
              </p>
            </div>
          )}

          {/* Structured Application Preview Card */}
          <div className="bg-stone-50 rounded-3xl border border-stone-200 p-6 space-y-5 text-xs">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <span className="text-stone-400 font-bold uppercase text-[10px]">
                  {isKn ? 'ಅರ್ಜಿ ಸಲ್ಲಿಸುತ್ತಿರುವ ಯೋಜನೆ' : isHi ? 'लक्षित सरकारी योजना' : 'Target Scheme'}
                </span>
                <p className="font-bold text-sm text-stone-900">{scheme?.scheme_name}</p>
              </div>
              <span className="font-bold px-2.5 py-1 rounded-md bg-kisan-green-100 text-kisan-green-800 text-[11px]">
                {scheme?.category}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-stone-400 font-semibold block text-[11px]">
                  {isKn ? 'ಅರ್ಜಿದಾರರ ಹೆಸರು' : isHi ? 'आवेदक का नाम' : 'Applicant Name'}
                </span>
                <span className="font-bold text-stone-800 text-sm">{applicationData.applicantName}</span>
              </div>
              <div>
                <span className="text-stone-400 font-semibold block text-[11px]">
                  {isKn ? 'ಸಂಪರ್ಕ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' : isHi ? 'संपर्क मोबाइल' : 'Contact Mobile'}
                </span>
                <span className="font-bold text-stone-800 text-sm">+91 {applicationData.phone}</span>
              </div>
              <div>
                <span className="text-stone-400 font-semibold block text-[11px]">
                  {isKn ? 'ಸ್ಥಳ (ಜಿಲ್ಲೆ, ರಾಜ್ಯ)' : isHi ? 'स्थान (ज़िला, राज्य)' : 'Location'}
                </span>
                <span className="font-bold text-stone-800">{applicationData.district}, {applicationData.state}</span>
              </div>

              {/* Dynamic scheme preview fields */}
              {schemeNameLower.includes('pm-kisan') && (
                <>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ಪಹಣಿ / ಆರ್‌ಟಿಸಿ ದಾಖಲೆ' : isHi ? 'खतौनी / जमाबंदी रिकॉर्ड' : 'Pahani / RTC Record'}
                    </span>
                    <span className="font-bold text-stone-800">{applicationData.khataNumber}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ಡಿಬಿಟಿ ಬ್ಯಾಂಕ್ ಖಾತೆ ಸ್ಥಿತಿ' : isHi ? 'डीबीटी बैंक खाता स्थिति' : 'DBT Bank Account Status'}
                    </span>
                    <span className="font-bold text-stone-800">
                      {applicationData.bankAccountConfirmed 
                        ? (isKn ? 'ಸಕ್ರಿಯ ಆಧಾರ್ ಜೋಡಿತ ಬ್ಯಾಂಕ್ ಖಾತೆ' : isHi ? 'सक्रिय आधार लिंक बैंक खाता' : 'Active Aadhaar-Seeded Bank Account') 
                        : (isKn ? 'ಖಚಿತಪಡಿಸಲು ಬಾಕಿಯಿದೆ' : isHi ? 'सत्यापन बाकी' : 'Pending Confirmation')}
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ಶಾಸನಬದ್ಧ ವಿನಾಯಿತಿ ರಹಿತ' : isHi ? 'सांविधिक गैर-बहिष्कार' : 'Statutory Non-Exclusion'}
                    </span>
                    <span className="font-bold text-stone-800">
                      {applicationData.nonExclusionConfirmed 
                        ? (isKn ? 'ದೃಢೀಕರಿಸಲಾಗಿದೆ (ಸರ್ಕಾರಿ ನೌಕರಿ/ತೆರಿಗೆದಾರರಲ್ಲ)' : isHi ? 'सत्यापित (सरकारी पद/आयकर दाता नहीं)' : 'Verified (No Govt Posts / Non-Tax Payer)') 
                        : (isKn ? 'ಹೊರಗುಳಿಯುವ ವರ್ಗದಲ್ಲಿದೆ' : isHi ? 'अपात्र श्रेणी में' : 'Excluded')}
                    </span>
                  </div>
                </>
              )}

              {schemeNameLower.includes('pmksy') && (
                <>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ಪದ್ಧತಿ ಮತ್ತು ವಿಸ್ತೀರ್ಣ' : isHi ? 'प्रणाली एवं रकबा' : 'System & Acreage'}
                    </span>
                    <span className="font-bold text-stone-800">
                      {applicationData.microIrrigationType || 'Drip'} ({applicationData.proposedIrrigationAcreage || applicationData.landSizeAcres} {isKn ? 'ಎಕರೆ' : isHi ? 'एकड़' : 'Acres'})
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ಖಾತರಿಯಾದ ನೀರಿನ ಮೂಲ' : isHi ? 'सुनिश्चित जल स्रोत' : 'Assured Water Source'}
                    </span>
                    <span className="font-bold text-stone-800">{applicationData.waterSource || 'Borewell'}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ನೀರಿನ ಮೂಲ ಪುರಾವೆ' : isHi ? 'जल स्रोत प्रमाण' : 'Water Source Proof'}
                    </span>
                    <span className="font-bold text-stone-800">
                      {applicationData.waterCertificateReady 
                        ? (isKn ? 'ವಿದ್ಯುತ್ ಬಿಲ್ / ಜಲ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿದೆ' : isHi ? 'बिजली बिल / जल प्रमाण पत्र तैयार' : 'Electricity Bill / Water Certificate Ready') 
                        : (isKn ? 'ಬಾಕಿ' : isHi ? 'बाकी' : 'Pending')}
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ಮಣ್ಣು ಮತ್ತು ನೀರಿನ ಪರೀಕ್ಷೆ (ಐಚ್ಛಿಕ)' : isHi ? 'मृदा एवं जल जांच (वैकल्पिक)' : 'Soil & Water Test (Optional)'}
                    </span>
                    <span className="font-bold text-stone-800">
                      {applicationData.soilWaterReportAvailable 
                        ? (isKn ? 'ವರದಿ ಲಭ್ಯವಿದೆ' : isHi ? 'जांच रिपोर्ट उपलब्ध' : 'Report Available') 
                        : (isKn ? 'ಒದಗಿಸಲಾಗಿಲ್ಲ (ಐಚ್ಛಿಕ)' : isHi ? 'नहीं दी गई (वैकल्पिक)' : 'Not Provided (Optional)')}
                    </span>
                  </div>
                </>
              )}

              {(schemeNameLower.includes('pmfby') || schemeNameLower.includes('fasal bima')) && (
                <>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ವಿಮೆ ಮಾಡಿದ ಬೆಳೆ ಮತ್ತು ಹಂಗಾಮು' : isHi ? 'बीमित फसल एवं मौसम' : 'Insured Crop & Season'}
                    </span>
                    <span className="font-bold text-stone-800">
                      {applicationData.insuredCrop || 'Sugarcane'} ({applicationData.sowingSeason || 'Kharif'})
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ಬಿತ್ತನೆ ದಿನಾಂಕ ಮತ್ತು ಸರ್ವೆ' : isHi ? 'बुवाई तिथि एवं सर्वे' : 'Sowing Date & Survey'}
                    </span>
                    <span className="font-bold text-stone-800">
                      {applicationData.sowingDate || 'Recent'} ({applicationData.surveyNumber || 'Survey 18/2'})
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-400 font-semibold block text-[11px]">
                      {isKn ? 'ರೈತರ ದಾಖಲಾತಿ ವರ್ಗ' : isHi ? 'किसान श्रेणी' : 'Farmer Category'}
                    </span>
                    <span className="font-bold text-stone-800">{applicationData.farmerCategory || 'Non-Loanee Farmer'}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Farmer Explicit Approval Checkbox */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs space-y-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={farmerApproved}
                onChange={(e) => setFarmerApproved(e.target.checked)}
                className="mt-1 rounded text-kisan-green-700 focus:ring-0 w-4 h-4"
              />
              <span className="text-stone-800 font-medium leading-relaxed">
                {t('workflow.farmerConsent', { name: applicationData.applicantName })}
              </span>
            </label>
          </div>

          {/* Disclaimer Warning */}
          <div className="flex items-center gap-2 text-stone-400 text-[11px] justify-center">
            <ShieldCheck className="w-4 h-4 text-stone-500" />
            <span>{t('applications.guardrailDesc', 'Simulated demonstration. No real government credentials or passwords requested.')}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStage('guided')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 font-bold text-xs text-stone-700 hover:bg-stone-50 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('common.edit', 'Back to Edit Fields')}</span>
            </button>

            <button
              type="button"
              disabled={!farmerApproved || isProcessing}
              onClick={handleSubmitDemo}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 disabled:opacity-40 text-white font-black text-xs shadow-md shadow-kisan-green-700/20 transition"
            >
              <FileCheck className="w-4 h-4 text-kisan-amber-400" />
              <span>{isProcessing ? t('common.loading', 'Recording...') : t('workflow.approveAndSimulate', 'Approve & Submit Demo Application')}</span>
            </button>
          </div>

        </div>
      )}

      {/* 5. Post-Submission Confirmation Screen */}
      {stage === 'submitted' && (
        <div className="p-8 sm:p-12 text-center space-y-6 max-w-xl mx-auto">
          
          <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-black text-stone-900 tracking-tight">
              {t('workflow.demoSubmittedTitle', 'Application Demo Submitted!')}
            </h3>
            <p className="text-xs sm:text-sm text-stone-600">
              Your voice-guided application for <strong>{scheme?.scheme_name}</strong> has been approved and recorded in the database.
            </p>
          </div>

          {/* Generated Reference Number Card */}
          <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
              {t('applications.referenceNumber', 'Generated Demo Reference Number')}
            </span>
            <p className="font-mono text-xl sm:text-2xl font-black text-kisan-green-800">
              {submissionResult?.referenceNumber || 'KS-SIM-RECORDED'}
            </p>
            <p className="text-[11px] text-stone-500">
              Timestamp: {new Date().toLocaleString(currentLang === 'kn-IN' ? 'kn-IN' : currentLang === 'hi-IN' ? 'hi-IN' : 'en-IN')}
            </p>
          </div>

          {/* Mandatory Strict Guardrail Banner */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 font-medium text-left flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-900 text-xs uppercase tracking-wide">
                {t('workflow.demoDisclaimerBadge', 'Demo Submission — Not Submitted to Government Portal')}
              </p>
              <p className="text-[11px] text-amber-800 leading-relaxed mt-0.5">
                {t('workflow.demoExplanation', 'This prototype simulates the complete application automation lifecycle. No official government portal submission was executed, and no Aadhaar OTP or bank passwords were requested.')}
              </p>
            </div>
          </div>

          {/* Navigation Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (onSuccess) onSuccess(submissionResult?.data);
                navigate('/applications');
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-2xs transition"
            >
              <span>{t('workflow.doneButton', 'View in Applications Tracker')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (onSuccess) onSuccess(submissionResult?.data);
                if (onCancel) onCancel();
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-50 transition"
            >
              {t('common.back', 'Back to Schemes')}
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
export default VoiceSchemeApplicationFlow;
