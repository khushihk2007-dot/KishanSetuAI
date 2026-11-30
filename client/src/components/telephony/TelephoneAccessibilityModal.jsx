import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  PhoneCall, 
  PhoneOff, 
  Volume2, 
  X, 
  ShieldCheck, 
  Info, 
  Check, 
  Bell, 
  Key,
  Smartphone
} from 'lucide-react';
import { 
  simulateTelephonyCall, 
  sendTelephonyKeypadPress, 
  fetchTelephonyConsent, 
  updateTelephonyConsent 
} from '../../services/api.js';
import { useFarmer } from '../../context/FarmerContext.jsx';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis.js';

export function TelephoneAccessibilityModal({ isOpen, onClose }) {
  const { t, i18n } = useTranslation();
  const { farmer } = useFarmer();
  const { speak, stop: stopSpeaking, isSpeaking, isSupported: isTtsSupported } = useSpeechSynthesis();

  const [callState, setCallState] = useState('IDLE'); // IDLE | CONNECTED | ENDED
  const [audioPrompt, setAudioPrompt] = useState('');
  const [lastKeyPressed, setLastKeyPressed] = useState(null);
  const [actionResult, setActionResult] = useState(null);
  const [consent, setConsent] = useState(true);
  const [consentSaving, setConsentSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchTelephonyConsent(farmer?.id)
        .then(res => {
          if (res?.success) setConsent(res.data.outboundCallsConsent);
        })
        .catch(() => {});
    } else {
      stopSpeaking();
      setCallState('IDLE');
      setAudioPrompt('');
      setActionResult(null);
    }
  }, [isOpen, farmer?.id]);

  if (!isOpen) return null;

  const handleStartSimulatedCall = async () => {
    try {
      const res = await simulateTelephonyCall({
        farmerId: farmer?.id,
        phone: farmer?.phone || '9876543210',
        language: i18n.language,
      });

      if (res?.success) {
        setCallState('CONNECTED');
        setAudioPrompt(res.data.audioPrompt);
        setActionResult(null);

        // Optional read prompt aloud via browser TTS for true telephone simulation feel
        if (isTtsSupported) {
          speak({
            text: res.data.audioPrompt,
            lang: i18n.language,
          });
        }
      }
    } catch (err) {
      alert(`Simulation failed: ${err.message}`);
    }
  };

  const handleKeyPress = async (key) => {
    if (callState !== 'CONNECTED') return;
    setLastKeyPressed(key);

    try {
      const res = await sendTelephonyKeypadPress({
        key,
        language: i18n.language,
        farmerId: farmer?.id,
      });

      if (res?.success) {
        setAudioPrompt(res.data.responsePrompt);
        setActionResult(res.data);

        if (isTtsSupported) {
          speak({
            text: res.data.responsePrompt,
            lang: i18n.language,
          });
        }
      }
    } catch (err) {
      console.warn('Keypad press failed:', err);
    }
  };

  const handleEndCall = () => {
    stopSpeaking();
    setCallState('ENDED');
    setAudioPrompt(
      i18n.language === 'kn-IN'
        ? 'ಕರೆ ಮುಕ್ತಾಯಗೊಂಡಿದೆ. ಧನ್ಯವಾದಗಳು.'
        : i18n.language === 'hi-IN'
        ? 'कॉल समाप्त हो गया है। धन्यवाद।'
        : 'Call disconnected. Thank you.'
    );
  };

  const handleToggleConsent = async (e) => {
    const val = e.target.checked;
    setConsent(val);
    setConsentSaving(true);
    try {
      await updateTelephonyConsent(farmer?.id, val);
    } catch (err) {
      console.warn('Failed to update consent:', err);
    } finally {
      setConsentSaving(false);
    }
  };

  const KEYPAD_BUTTONS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-stone-200 max-w-lg w-full shadow-2xl p-6 sm:p-7 space-y-5 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-kisan-green-100 text-kisan-green-800">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-base">
                {t('telephony.modalTitle', 'Keypad Phone Accessibility Prototype')}
              </h3>
              <p className="text-[11px] text-stone-500">
                {t('telephony.modalSubtitle', 'Simulated IVR voice service for basic keypad phones')}
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Prototype Disclaimer */}
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Architecture Notice:</strong> In production deployment, this IVR flow connects to telecom PRI/SIP trunks via Twilio/Exotel. This interactive panel demonstrates how a farmer with an ordinary keypad mobile phone accesses KisanSetu via DTMF.
          </p>
        </div>

        {/* Simulated Phone Display Screen */}
        <div className="rounded-2xl bg-stone-900 text-white p-5 space-y-3 font-mono shadow-inner border border-stone-800">
          <div className="flex items-center justify-between text-xs text-stone-400 border-b border-stone-800 pb-2">
            <span className="flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-stone-400" />
              <span>{farmer?.phone || '9876543210'}</span>
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              callState === 'CONNECTED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800 animate-pulse' : 'text-stone-500'
            }`}>
              {callState}
            </span>
          </div>

          <div className="min-h-24 py-2 flex flex-col justify-center">
            {callState === 'IDLE' ? (
              <p className="text-stone-400 text-xs text-center">
                Press "Dial Simulated Call" below to test IVR menu.
              </p>
            ) : (
              <div className="space-y-2">
                <p className="text-stone-200 text-xs leading-relaxed font-sans">
                  {audioPrompt}
                </p>
                {lastKeyPressed && (
                  <p className="text-[10px] text-kisan-green-400">
                    Pressed Key: [ {lastKeyPressed} ]
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Call Control Buttons */}
          <div className="pt-2 border-t border-stone-800 flex justify-center gap-3">
            {callState !== 'CONNECTED' ? (
              <button
                type="button"
                onClick={handleStartSimulatedCall}
                className="py-2 px-5 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white text-xs font-bold font-sans flex items-center gap-2 shadow-2xs transition"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Dial Simulated 1800-KISAN</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleEndCall}
                className="py-2 px-5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold font-sans flex items-center gap-2 shadow-2xs transition"
              >
                <PhoneOff className="w-4 h-4" />
                <span>Disconnect Call</span>
              </button>
            )}
          </div>
        </div>

        {/* 12-Key Simulated Phone Keypad */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-stone-700 text-center">
            Keypad (Click number during call):
          </p>
          <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
            {KEYPAD_BUTTONS.map((key) => (
              <button
                key={key}
                type="button"
                disabled={callState !== 'CONNECTED'}
                onClick={() => handleKeyPress(key)}
                className={`py-3 rounded-xl border text-sm font-mono font-bold transition flex flex-col items-center justify-center ${
                  callState === 'CONNECTED'
                    ? 'bg-stone-50 hover:bg-kisan-green-50 hover:border-kisan-green-500 border-stone-300 text-stone-800 active:scale-95'
                    : 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                }`}
              >
                <span>{key}</span>
                {key === '1' && <span className="text-[8px] font-sans text-stone-500 font-normal">Schemes</span>}
                {key === '2' && <span className="text-[8px] font-sans text-stone-500 font-normal">Finance</span>}
                {key === '3' && <span className="text-[8px] font-sans text-stone-500 font-normal">Mandi/Rain</span>}
                {key === '4' && <span className="text-[8px] font-sans text-stone-500 font-normal">Support</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Outbound Calls Consent Setting (Section 7 & 8) */}
        <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-stone-700" />
              <span className="text-xs font-bold text-stone-800">
                {t('telephony.consentTitle', 'Consent for Automated Reminders')}
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={handleToggleConsent}
                disabled={consentSaving}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-kisan-green-700"></div>
            </label>
          </div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            {t('telephony.consentDesc', 'Consent to receive automated telephone reminder calls and SMS alerts regarding application status deadlines and weather alerts.')}
          </p>
        </div>

      </div>
    </div>
  );
}
