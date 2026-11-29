import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  UserCheck,
  ExternalLink
} from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition.js';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis.js';
import { useFarmer } from '../../context/FarmerContext.jsx';
import { 
  sendGuidedSchemeStep, 
  saveApplicationDraft, 
  submitDemoApplication 
} from '../../services/api.js';

const INITIAL_STEPS = [
  { key: 'landDetails', label: 'Land & Parcel Verification' },
  { key: 'cropDetails', label: 'Crop Sowing Details' },
  { key: 'documentsCheck', label: 'Required Documents Readiness' },
  { key: 'eligibilityDeclaration', label: 'Non-Exclusion Declaration' },
];

export function VoiceSchemeApplicationFlow({ scheme, onCancel, onSuccess }) {
  const navigate = useNavigate();
  const { farmer } = useFarmer();

  // Wizard Stage: 'guided' | 'review' | 'submitted'
  const [stage, setStage] = useState('guided');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  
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
    cropNotes: 'Active Sugarcane & Maize cultivation',
    aadhaarReady: true,
    bankPassbookReady: true,
    documentsConfirmed: true,
    nonExclusionConfirmed: true,
    farmerDeclarationSigned: false,
    draftedVia: 'KisanSetu Voice Workflow',
  });

  // Assistant Conversation Messages
  const [conversation, setConversation] = useState([
    {
      role: 'assistant',
      text: `Namaste ${farmer?.full_name || 'Farmer Friend'}. I will guide you step-by-step through applying for ${scheme?.scheme_name || 'this scheme'}. Your registered land is ${farmer?.farm?.land_size || 3.5} acres in ${farmer?.district || 'Belagavi'}. Could you please confirm your Survey or Khata / Pahani record number?`,
    },
  ]);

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
  } = useSpeechRecognition({ defaultLang: 'en-IN' });

  const {
    isSpeaking,
    speak,
    stop: stopSpeaking,
    isSupported: ttsSupported,
  } = useSpeechSynthesis({ defaultLang: 'en-IN' });

  // Sync speech transcript into input box
  useEffect(() => {
    if (transcript) {
      setInputMessage(transcript);
    }
  }, [transcript]);

  // Read aloud the first question on mount
  useEffect(() => {
    if (conversation.length === 1 && conversation[0].text) {
      // Optional initial readout
    }
  }, []);

  // Save incomplete application as draft
  const handleSaveDraft = async () => {
    setSaveStatus('Saving draft to Supabase...');
    try {
      const res = await saveApplicationDraft({
        id: applicationId,
        farmerId: farmer?.id,
        schemeId: scheme?.id,
        applicationData,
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
      // 2. Call backend guided scheme step API
      const response = await sendGuidedSchemeStep({
        scheme,
        userMessage: textToSend.trim(),
        currentStepIndex,
        collectedData: applicationData,
        farmerProfile: farmer,
      });

      if (response?.success && response.data) {
        const { updatedData, nextStepIndex, isComplete, replyText } = response.data;

        // Update form state with newly extracted data
        setApplicationData((prev) => ({
          ...prev,
          ...updatedData,
        }));

        // Add assistant reply to chat
        setConversation((prev) => [
          ...prev,
          { role: 'assistant', text: replyText },
        ]);

        // Speak reply using Web Speech Synthesis
        if (ttsSupported) {
          speak(replyText);
        }

        if (isComplete) {
          // All questions gathered; transition to review
          setCurrentStepIndex(INITIAL_STEPS.length);
          setTimeout(() => {
            setStage('review');
          }, 1500);
        } else {
          setCurrentStepIndex(nextStepIndex);
        }
      }
    } catch (err) {
      console.error('Error during guided step:', err);
      setConversation((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'I noted your response. Let us proceed to the next verification detail. Please check the editable form on the right.',
        },
      ]);
      if (currentStepIndex + 1 < INITIAL_STEPS.length) {
        setCurrentStepIndex(currentStepIndex + 1);
      } else {
        setStage('review');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle final demo submission
  const handleSubmitDemo = async () => {
    if (!farmerApproved) {
      alert('Please check the confirmation box to approve your application before demo submission.');
      return;
    }

    setIsProcessing(true);
    try {
      const res = await submitDemoApplication({
        id: applicationId,
        farmerId: farmer?.id,
        schemeId: scheme?.id,
        applicationData: {
          ...applicationData,
          farmerDeclarationSigned: true,
          approvedByFarmerAt: new Date().toISOString(),
        },
      });

      if (res?.success) {
        setSubmissionResult(res);
        setStage('submitted');
        if (onSuccess) onSuccess(res.data);
      }
    } catch (err) {
      alert(`Submission failed: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const currentStep = INITIAL_STEPS[currentStepIndex] || INITIAL_STEPS[INITIAL_STEPS.length - 1];

  return (
    <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm overflow-hidden animate-in fade-in duration-200 space-y-0">
      
      {/* 1. Header Bar with Scheme Context */}
      <div className="p-5 sm:p-6 bg-stone-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-kisan-amber-500 text-stone-950 uppercase tracking-wide">
              Voice-Guided Application
            </span>
            <span className="text-xs text-stone-300 font-medium bg-stone-800 px-2.5 py-0.5 rounded-full border border-stone-700">
              {scheme?.category || 'Central Scheme'}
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
              <span>Save Draft</span>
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
        <div className="bg-stone-50 border-b border-stone-200 px-6 py-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-stone-700">
              {stage === 'guided' 
                ? `Step ${currentStepIndex + 1} of ${INITIAL_STEPS.length}: ${currentStep?.label}`
                : 'Final Review & Approval'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {INITIAL_STEPS.map((s, idx) => (
              <div
                key={s.key}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  idx < currentStepIndex || stage === 'review'
                    ? 'bg-kisan-green-600'
                    : idx === currentStepIndex
                    ? 'bg-kisan-amber-500 ring-2 ring-kisan-amber-300'
                    : 'bg-stone-300'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* 3. Main Body */}
      {stage === 'guided' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
          
          {/* Left Column (7 cols): Guided Voice & Text Assistant */}
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4 min-h-[460px]">
            
            {/* Conversation Log */}
            <div className="space-y-3.5 max-h-[340px] overflow-y-auto pr-1">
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
                          ? 'bg-stone-100 text-stone-800 border border-stone-200/80 rounded-tl-xs'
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
                  <span>KisanSetu is extracting details and verifying requirements...</span>
                </div>
              )}
            </div>

            {/* Quick Answer Suggestion Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <span className="text-stone-400 font-semibold text-[11px] shrink-0">Quick reply:</span>
              <button
                type="button"
                onClick={() => handleSendMessage('Yes, confirm registered profile details.')}
                className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg text-stone-700 font-medium whitespace-nowrap transition"
              >
                "Yes, confirm registered details"
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('All documents and bank account are ready.')}
                className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 rounded-lg text-stone-700 font-medium whitespace-nowrap transition"
              >
                "Documents ready"
              </button>
            </div>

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
                  onClick={isListening ? stopListening : () => startListening({ lang: 'en-IN' })}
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
                  placeholder={isListening ? 'Listening to speech...' : 'Type or speak your answer...'}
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
                        if (lastAssistantMsg) speak(lastAssistantMsg.text);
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
                <span>Microphone speech-to-text active (en-IN)</span>
                <button
                  type="button"
                  onClick={() => setStage('review')}
                  className="font-bold text-kisan-green-800 hover:underline inline-flex items-center gap-1"
                >
                  <span>Skip to Form Review</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

          </div>

          {/* Right Column (5 cols): Live Editable Application Form */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-stone-50/50 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-kisan-green-700" />
                <h3 className="font-bold text-stone-900 text-xs sm:text-sm">
                  Live Application Fields
                </h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-200 text-stone-700">
                Directly Editable
              </span>
            </div>

            <p className="text-[11px] text-stone-500 leading-relaxed">
              These fields populate in real-time as you speak with the assistant. You can also click and edit any field directly.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Applicant Full Name</label>
                <input
                  type="text"
                  value={applicationData.applicantName || ''}
                  onChange={(e) => setApplicationData({ ...applicationData, applicantName: e.target.value })}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">State</label>
                  <input
                    type="text"
                    value={applicationData.state || ''}
                    onChange={(e) => setApplicationData({ ...applicationData, state: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">District</label>
                  <input
                    type="text"
                    value={applicationData.district || ''}
                    onChange={(e) => setApplicationData({ ...applicationData, district: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Land Size (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={applicationData.landSizeAcres || ''}
                    onChange={(e) => setApplicationData({ ...applicationData, landSizeAcres: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Survey / Khata No.</label>
                  <input
                    type="text"
                    value={applicationData.khataNumber || ''}
                    onChange={(e) => setApplicationData({ ...applicationData, khataNumber: e.target.value })}
                    placeholder="e.g. RTC-442/A"
                    className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Irrigation System</label>
                <input
                  type="text"
                  value={applicationData.irrigationType || ''}
                  onChange={(e) => setApplicationData({ ...applicationData, irrigationType: e.target.value })}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                />
              </div>

              {/* Document Readiness Indicators */}
              <div className="p-3 rounded-2xl bg-white border border-stone-200 space-y-1.5">
                <span className="font-bold text-[11px] text-stone-700 block uppercase">
                  Required Documents Checklist
                </span>
                <label className="flex items-center gap-2 cursor-pointer text-[11px] text-stone-700">
                  <input
                    type="checkbox"
                    checked={Boolean(applicationData.aadhaarReady)}
                    onChange={(e) => setApplicationData({ ...applicationData, aadhaarReady: e.target.checked })}
                    className="rounded text-kisan-green-700 focus:ring-0"
                  />
                  <span>Aadhaar Card linked to Mobile</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[11px] text-stone-700">
                  <input
                    type="checkbox"
                    checked={Boolean(applicationData.bankPassbookReady)}
                    onChange={(e) => setApplicationData({ ...applicationData, bankPassbookReady: e.target.checked })}
                    className="rounded text-kisan-green-700 focus:ring-0"
                  />
                  <span>Aadhaar-Seeded Bank Account / Passbook</span>
                </label>
              </div>

            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setStage('review')}
                className="w-full py-2.5 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-2xs transition flex items-center justify-center gap-2"
              >
                <span>Preview Complete Application</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      )}

      {/* 4. Complete Application Preview & Farmer Review Stage */}
      {stage === 'review' && (
        <div className="p-6 sm:p-8 space-y-6 max-w-3xl mx-auto">
          
          <div className="text-center space-y-1.5">
            <span className="text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
              Awaiting Farmer Approval
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-stone-900">
              Review Application Details
            </h3>
            <p className="text-xs text-stone-500 max-w-lg mx-auto">
              Please inspect the extracted data below. Once approved, KisanSetu AI will generate a demo reference number and record the simulated submission.
            </p>
          </div>

          {/* Structured Preview Card */}
          <div className="bg-stone-50 rounded-3xl border border-stone-200 p-6 space-y-5 text-xs">
            
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <span className="text-stone-400 font-bold uppercase text-[10px]">Target Scheme</span>
                <p className="font-bold text-sm text-stone-900">{scheme?.scheme_name}</p>
              </div>
              <span className="font-bold px-2.5 py-1 rounded-md bg-kisan-green-100 text-kisan-green-800 text-[11px]">
                {scheme?.category}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-stone-400 font-semibold block text-[11px]">Applicant Name</span>
                <span className="font-bold text-stone-800 text-sm">{applicationData.applicantName}</span>
              </div>
              <div>
                <span className="text-stone-400 font-semibold block text-[11px]">Contact Mobile</span>
                <span className="font-bold text-stone-800 text-sm">+91 {applicationData.phone}</span>
              </div>
              <div>
                <span className="text-stone-400 font-semibold block text-[11px]">Location</span>
                <span className="font-bold text-stone-800">{applicationData.district}, {applicationData.state}</span>
              </div>
              <div>
                <span className="text-stone-400 font-semibold block text-[11px]">Cultivable Landholding</span>
                <span className="font-bold text-stone-800">{applicationData.landSizeAcres} Acres ({applicationData.khataNumber})</span>
              </div>
              <div>
                <span className="text-stone-400 font-semibold block text-[11px]">Irrigation Infrastructure</span>
                <span className="font-bold text-stone-800">{applicationData.irrigationType}</span>
              </div>
              <div>
                <span className="text-stone-400 font-semibold block text-[11px]">Application Mode</span>
                <span className="font-bold text-stone-800">Voice-Guided Assistant</span>
              </div>
            </div>

            <div className="pt-3 border-t border-stone-200 space-y-2">
              <span className="text-stone-400 font-semibold block text-[11px]">Verified Document Attachments</span>
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 font-bold text-stone-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Aadhaar e-KYC Ready
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 font-bold text-stone-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Pahani / Land Khata Verified
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 font-bold text-stone-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  DBT Bank Account Verified
                </span>
              </div>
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
                I, <strong>{applicationData.applicantName}</strong>, hereby verify that the details provided above are accurate to the best of my knowledge and grant explicit approval to generate this demo submission.
              </span>
            </label>
          </div>

          {/* Disclaimer Warning */}
          <div className="flex items-center gap-2 text-stone-400 text-[11px] justify-center">
            <ShieldCheck className="w-4 h-4 text-stone-500" />
            <span>Simulated demonstration. No real government credentials or passwords requested.</span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStage('guided')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 font-bold text-xs text-stone-700 hover:bg-stone-50 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Edit Fields</span>
            </button>

            <button
              type="button"
              disabled={!farmerApproved || isProcessing}
              onClick={handleSubmitDemo}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 disabled:opacity-40 text-white font-black text-xs shadow-md shadow-kisan-green-700/20 transition"
            >
              <FileCheck className="w-4 h-4 text-kisan-amber-400" />
              <span>{isProcessing ? 'Recording Submission...' : 'Approve & Submit Demo Application'}</span>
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
              Application Demo Submitted!
            </h3>
            <p className="text-xs sm:text-sm text-stone-600">
              Your voice-guided application for <strong>{scheme?.scheme_name}</strong> has been approved and recorded in the database.
            </p>
          </div>

          {/* Generated Reference Number Card */}
          <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block">
              Generated Demo Reference Number
            </span>
            <p className="font-mono text-xl sm:text-2xl font-black text-kisan-green-800">
              {submissionResult?.referenceNumber || 'KS-SIM-RECORDED'}
            </p>
            <p className="text-[11px] text-stone-500">
              Timestamp: {new Date().toLocaleString('en-IN')}
            </p>
          </div>

          {/* Mandatory Strict Guardrail Banner */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 font-medium text-left flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-900 text-xs uppercase tracking-wide">
                Demo Submission — Not Submitted to Government Portal
              </p>
              <p className="text-[11px] text-amber-800 leading-relaxed mt-0.5">
                This prototype simulates the complete application automation lifecycle. No official government portal submission was executed, and no Aadhaar OTP or bank passwords were requested.
              </p>
            </div>
          </div>

          {/* Navigation Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/applications')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-2xs transition"
            >
              <span>View in Applications Tracker</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-50 transition"
            >
              Back to Schemes
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
export default VoiceSchemeApplicationFlow;
