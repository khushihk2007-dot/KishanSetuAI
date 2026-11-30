import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ScrollText, 
  Search, 
  Filter, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  ExternalLink, 
  FileText, 
  Sparkles, 
  Mic, 
  MicOff,
  Volume2,
  VolumeX,
  X, 
  Info, 
  RefreshCw, 
  Building2,
  Check,
  User,
  MapPin,
  Tractor,
  Layers,
  Send,
  Languages
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { fetchSchemes, createApplicationDraft, submitDemoApplication } from '../services/api.js';
import { useFarmer } from '../context/FarmerContext.jsx';
import { VoiceSchemeApplicationFlow } from '../components/schemes/VoiceSchemeApplicationFlow.jsx';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition.js';
import { SCHEMES_CATALOG, SCHEME_CATEGORIES, ELIGIBILITY_FILTERS } from '../data/schemesData.js';

export default function SchemesPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { farmer } = useFarmer();

  const isKannada = i18n.language && i18n.language.startsWith('kn');
  const activeLangCode = isKannada ? 'kn-IN' : 'en-IN';

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedEligibility, setSelectedEligibility] = useState('All Eligibilities');

  // Modal states
  const [activeModalScheme, setActiveModalScheme] = useState(null);
  const [applyModalScheme, setApplyModalScheme] = useState(null);
  const [activeVoiceFlowScheme, setActiveVoiceFlowScheme] = useState(null);

  // Prefilled Form state for "Apply Now"
  const [prefilledForm, setPrefilledForm] = useState({
    farmerName: '',
    phone: '',
    aadhaarNumber: '',
    district: '',
    state: '',
    crop: '',
    landSize: '',
    surveyNumber: '',
  });
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [applicationSuccessData, setApplicationSuccessData] = useState(null);

  // Audio & Speech hooks
  const { isSpeaking, activeMessageId, speak, stopSpeaking } = useSpeechSynthesis();
  const { isListening, transcript, startListening, stopListening, isSupported: isVoiceSupported } = useSpeechRecognition();

  // Populate prefilled form when farmer or applyModalScheme changes
  useEffect(() => {
    if (applyModalScheme) {
      setPrefilledForm({
        farmerName: farmer?.full_name || 'Ramesh Patil',
        phone: farmer?.phone || '9876543210',
        aadhaarNumber: 'XXXX-XXXX-4812',
        district: farmer?.district || 'Belagavi',
        state: farmer?.state || 'Karnataka',
        crop: farmer?.farm?.crops?.[0]?.name || 'Sugarcane (ಕಬ್ಬು)',
        landSize: farmer?.farm?.land_size ? `${farmer.farm.land_size} acres` : '3.5 acres',
        surveyNumber: 'RTC-241/B (Survey 18/2)',
      });
      setApplicationSuccessData(null);
    }
  }, [applyModalScheme, farmer]);

  // Voice recognition transcript updates search bar automatically
  useEffect(() => {
    if (transcript && transcript.trim() !== '') {
      setSearchQuery(transcript);
    }
  }, [transcript]);

  // Persist language toggle in localStorage
  const handleLanguageToggle = (langCode) => {
    i18n.changeLanguage(langCode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('kisansetu_language', langCode);
    }
    stopSpeaking();
  };

  // Filter schemes based on search, category, and eligibility
  const filteredSchemes = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return SCHEMES_CATALOG.filter((scheme) => {
      const en = scheme.en || {};
      const kn = scheme.kn || {};

      // 1. Category Filter
      if (selectedCategory !== 'All Categories' && scheme.category !== selectedCategory) {
        return false;
      }

      // 2. Eligibility Filter
      if (selectedEligibility !== 'All Eligibilities' && scheme.eligibilityGroup !== selectedEligibility) {
        return false;
      }

      // 3. Search Query Filter (matches across EN and KN titles, descriptions, benefits, and tags)
      if (q !== '') {
        const matchesEn = 
          en.title?.toLowerCase().includes(q) ||
          en.benefit?.toLowerCase().includes(q) ||
          en.description?.toLowerCase().includes(q) ||
          en.tag?.toLowerCase().includes(q);

        const matchesKn = 
          kn.title?.toLowerCase().includes(q) ||
          kn.benefit?.toLowerCase().includes(q) ||
          kn.description?.toLowerCase().includes(q) ||
          kn.tag?.toLowerCase().includes(q);

        const matchesCat = scheme.category.toLowerCase().includes(q);

        if (!matchesEn && !matchesKn && !matchesCat) {
          return false;
        }
      }

      return true;
    });
  }, [searchQuery, selectedCategory, selectedEligibility]);

  // Handle Play/Stop Audio for a scheme
  const handlePlayVoice = (scheme, messageId = null) => {
    const mId = messageId || scheme.id;
    if (isSpeaking && activeMessageId === mId) {
      stopSpeaking();
      return;
    }

    const langData = isKannada ? (scheme.kn || scheme.en) : scheme.en;
    const voiceText = isKannada
      ? `${langData.title}. ಮುಖ್ಯ ಪ್ರಯೋಜನ: ${langData.benefit}. ಅರ್ಹತೆ: ${langData.eligibility}. ವಿವರ: ${langData.description}`
      : `${langData.title}. Core benefit: ${langData.benefit}. Eligibility: ${langData.eligibility}. ${langData.description}`;

    speak({
      text: voiceText,
      messageId: mId,
      lang: activeLangCode,
    });
  };

  // Toggle voice search listening
  const handleToggleVoiceSearch = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening({ lang: activeLangCode });
    }
  };

  // Handle "Apply Now" Prefilled Form Submission
  const handleSubmitPrefilledApplication = async (e) => {
    e.preventDefault();
    setIsSubmittingForm(true);

    try {
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
      const rand = Math.floor(1000 + Math.random() * 9000);
      const generatedRef = `KS-SIM-${dateStr}-${rand}`;

      // Save application submission to storage and backend
      const schemeTitle = isKannada ? (applyModalScheme.kn?.title || applyModalScheme.en?.title) : applyModalScheme.en?.title;
      const payload = {
        scheme_id: applyModalScheme.id,
        farmer_id: farmer?.id || '00000000-0000-0000-0000-000000000001',
        application_status: 'Demo Submitted',
        status: 'Demo Submitted',
        reference_number: generatedRef,
        government_schemes: {
          scheme_name: schemeTitle,
          category: applyModalScheme.category || 'Central Scheme',
          department: 'Department of Agriculture & Farmers Welfare',
        },
        farmers: {
          full_name: prefilledForm.farmerName,
          phone: prefilledForm.phone,
          state: prefilledForm.state,
          district: prefilledForm.district,
        },
        application_data: {
          ...prefilledForm,
          schemeName: schemeTitle,
          submittedAt: now.toISOString(),
          submissionMode: 'Prefilled Fast Application',
        },
      };

      await submitDemoApplication(payload).catch((err) => {
        console.warn('Backend draft storage fallback active:', err.message);
      });

      setApplicationSuccessData({
        referenceNumber: generatedRef,
        schemeName: isKannada ? applyModalScheme.kn?.title : applyModalScheme.en?.title,
        applicantName: prefilledForm.farmerName,
      });

      // Speak confirmation audio in chosen language
      const confirmationAudio = isKannada
        ? `ಅಭಿನಂದನೆಗಳು ${prefilledForm.farmerName}! ನಿಮ್ಮ ${applyModalScheme.kn?.title} ಯೋಜನೆ ಅರ್ಜಿ ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ. ನಿಮ್ಮ ಅರ್ಜಿ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ: ${generatedRef}.`
        : `Congratulations ${prefilledForm.farmerName}! Your application for ${applyModalScheme.en?.title} has been successfully recorded. Your reference number is ${generatedRef}.`;

      speak({
        text: confirmationAudio,
        messageId: 'apply-confirmation',
        lang: activeLangCode,
      });

    } catch (err) {
      console.error('Failed to submit application:', err);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Page Header & Language Persistence Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          icon={ScrollText}
          title={isKannada ? 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಅನ್ವೇಷಣೆ' : 'Government Scheme Discovery'}
          subtitle={isKannada 
            ? 'ನಿಮ್ಮ ಭೂಮಿ ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಬೆಳೆಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಪರಿಶೀಲಿಸಿದ ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಕೃಷಿ ಸಬ್ಸಿಡಿಗಳು ಹಾಗೂ ಯೋಜನೆಗಳು.'
            : 'Discover verified central and Karnataka state agricultural subsidies matched against your landholding size and crops.'}
          badge={
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
              {SCHEMES_CATALOG.length} Verified Schemes
            </span>
          }
        />

        {/* 1-Tap Quick Language Persistence Switcher (saved in localStorage) */}
        <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-stone-200 shadow-2xs self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => handleLanguageToggle('en-IN')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              !isKannada
                ? 'bg-kisan-green-700 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <span>🇬🇧 English</span>
          </button>
          <button
            type="button"
            onClick={() => handleLanguageToggle('kn-IN')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              isKannada
                ? 'bg-kisan-green-700 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <span>🇮🇳 ಕನ್ನಡ</span>
          </button>
        </div>
      </div>

      {/* 2. Interactive Search & Real-Time Voice Search Toolbar */}
      <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-4">
        
        {/* Search Bar with Microphone Voice Input */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isKannada 
                ? 'ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ (ಉದಾ: ಬೆಳೆ ವಿಮೆ, ಸೌರ ಪಂಪ್, ಪಿಎಂ ಕಿಸಾನ್, ಡ್ರೋನ್, ಹಾಲು)...'
                : 'Search schemes by keyword (e.g. insurance, solar, PM-KISAN, drone, dairy, tractor)...'}
              className="w-full bg-stone-50 border border-stone-300 rounded-2xl pl-11 pr-24 py-3 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-kisan-green-600 focus:ring-3 focus:ring-kisan-green-600/10 transition shadow-inner"
            />
            
            {/* Real-Time Voice Search Button */}
            <div className="absolute right-2.5 top-2 flex items-center gap-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1.5 rounded-xl text-stone-400 hover:text-stone-600 hover:bg-stone-200"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleToggleVoiceSearch}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition shadow-2xs ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-kisan-green-100 text-kisan-green-800 hover:bg-kisan-green-200 border border-kisan-green-300'
                }`}
                title={isKannada ? 'ಕನ್ನಡ ಧ್ವನಿ ಹುಡುಕಾಟ (ಮಾತನಾಡಿ)' : 'Voice Search (Speak in Kannada or English)'}
              >
                <Mic className={`w-3.5 h-3.5 ${isListening ? 'animate-bounce' : ''}`} />
                <span className="hidden md:inline">
                  {isListening ? (isKannada ? 'ಕೇಳಿಸಿಕೊಳ್ಳಲಾಗುತ್ತಿದೆ...' : 'Listening...') : (isKannada ? 'ಧ್ವನಿ' : 'Voice')}
                </span>
              </button>
            </div>
          </div>

          {/* Reset Filters Button */}
          {(selectedCategory !== 'All Categories' || selectedEligibility !== 'All Eligibilities' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory('All Categories');
                setSelectedEligibility('All Eligibilities');
                setSearchQuery('');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-100 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isKannada ? 'ಮರುಹೊಂದಿಸಿ' : 'Reset Filters'}</span>
            </button>
          )}
        </div>

        {/* 3. Category & Eligibility Filter Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 border-t border-stone-100">
          
          {/* Category Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-stone-400" />
              <span>{isKannada ? 'ವರ್ಗದ ಪ್ರಕಾರ ಫಿಲ್ಟರ್' : 'Scheme Category'}</span>
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-xs font-bold text-stone-800 focus:outline-none focus:border-kisan-green-600"
            >
              {SCHEME_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Eligibility Criteria Dropdown */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-stone-400" />
              <span>{isKannada ? 'ಅರ್ಹತೆಯ ಪ್ರಕಾರ ಫಿಲ್ಟರ್' : 'Eligibility Filter'}</span>
            </label>
            <select
              value={selectedEligibility}
              onChange={(e) => setSelectedEligibility(e.target.value)}
              className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-xs font-bold text-stone-800 focus:outline-none focus:border-kisan-green-600"
            >
              {ELIGIBILITY_FILTERS.map((elig) => (
                <option key={elig} value={elig}>
                  {elig}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Horizontal Quick Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs pt-1">
          {SCHEME_CATEGORIES.slice(0, 7).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all shadow-2xs ${
                selectedCategory === cat
                  ? 'bg-kisan-green-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notice Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-kisan-green-50 to-emerald-50 border border-kisan-green-200 text-xs text-kisan-green-950 flex items-start gap-3 shadow-2xs">
        <ShieldCheck className="w-5 h-5 text-kisan-green-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-sm">
            {isKannada ? 'ನೈಜ ಹಾಗೂ ಅಧಿಕೃತ ಕೃಷಿ ಯೋಜನೆಗಳ ವಿವರ' : 'Verified Central & State Government Agricultural Assistance'}
          </p>
          <p className="text-kisan-green-800 leading-relaxed">
            {isKannada 
              ? 'ಪ್ರತಿಯೊಂದು ಯೋಜನೆಯ ವಿವರಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ಆಲಿಸಬಹುದು, ಅರ್ಹತೆಗಳನ್ನು ಪರಿಶೀಲಿಸಬಹುದು ಮತ್ತು ನಿಮ್ಮ ಜಮೀನಿನ ವಿವರಗಳೊಂದಿಗೆ ತಕ್ಷಣವೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು.'
              : 'Listen to instructions in Kannada or English, review statutory eligibility criteria, and submit prefilled applications instantly.'}
          </p>
        </div>
      </div>

      {/* Results Count Banner */}
      <div className="flex items-center justify-between text-xs text-stone-500 px-1">
        <span>
          {isKannada 
            ? `ಒಟ್ಟು ${filteredSchemes.length} ಯೋಜನೆಗಳು ಲಭ್ಯವಿವೆ`
            : `Showing ${filteredSchemes.length} matching government schemes`}
        </span>
        {searchQuery && (
          <span>
            {isKannada ? `ಫಲಿತಾಂಶಗಳು: "${searchQuery}"` : `Keyword: "${searchQuery}"`}
          </span>
        )}
      </div>

      {/* Empty State */}
      {filteredSchemes.length === 0 && (
        <EmptyState
          icon={ScrollText}
          title={isKannada ? 'ಯಾವುದೇ ಯೋಜನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ' : 'No Schemes Match Your Filter'}
          description={isKannada 
            ? 'ದಯವಿಟ್ಟು ಬೇರೆ ಕೀವರ್ಡ್‌ನೊಂದಿಗೆ ಹುಡುಕಿ ಅಥವಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಮರುಹೊಂದಿಸಿ.'
            : 'Try clearing your search terms or selecting "All Categories" to view available schemes.'}
          hint="Try searching for: insurance, PM-KISAN, solar, dairy, drone"
        />
      )}

      {/* 4. Schemes Grid Cards */}
      {filteredSchemes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSchemes.map((scheme) => {
            const data = isKannada ? (scheme.kn || scheme.en) : scheme.en;
            const isItemSpeaking = isSpeaking && activeMessageId === scheme.id;

            return (
              <div
                key={scheme.id}
                className="bg-white rounded-3xl border border-stone-200/90 hover:border-kisan-green-400 p-6 shadow-2xs hover:shadow-md transition flex flex-col justify-between group relative overflow-hidden"
              >
                <div className="space-y-3.5">
                  {/* Top Bar: Icon, Tag & Category */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl p-2 rounded-2xl bg-stone-100/80 border border-stone-200">
                        {scheme.icon || data.icon || '🌾'}
                      </span>
                      <div>
                        <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-300">
                          {data.tag || scheme.category}
                        </span>
                        <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider mt-0.5">
                          {scheme.category}
                        </p>
                      </div>
                    </div>

                    {/* Instant Audio Listen Button */}
                    <button
                      type="button"
                      onClick={() => handlePlayVoice(scheme)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition shadow-2xs ${
                        isItemSpeaking
                          ? 'bg-amber-500 text-white animate-pulse'
                          : 'bg-stone-100 text-stone-700 hover:bg-kisan-green-100 hover:text-kisan-green-900 border border-stone-200'
                      }`}
                      title={isKannada ? 'ಕನ್ನಡದಲ್ಲಿ ಆಲಿಸಿ' : 'Listen aloud'}
                    >
                      {isItemSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-kisan-green-700" />}
                      <span>{isItemSpeaking ? (isKannada ? 'ನಿಲ್ಲಿಸಿ' : 'Stop') : (isKannada ? 'ಕೇಳಿ' : 'Listen')}</span>
                    </button>
                  </div>

                  {/* Scheme Title */}
                  <h3 className="text-lg font-black text-stone-900 group-hover:text-kisan-green-800 transition leading-snug">
                    {data.title}
                  </h3>

                  {/* Core Benefit Highlight Box */}
                  <div className="p-3.5 bg-gradient-to-br from-kisan-green-50/80 to-emerald-50/50 rounded-2xl border border-kisan-green-200/80 space-y-1">
                    <span className="text-[10px] font-bold text-kisan-green-700 uppercase tracking-wider block">
                      {isKannada ? 'ಮುಖ್ಯ ಪ್ರಯೋಜನ' : 'Core Benefit'}
                    </span>
                    <p className="text-sm font-extrabold text-kisan-green-950">
                      {data.benefit}
                    </p>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                    {data.description}
                  </p>

                  {/* Eligibility Pill */}
                  <div className="flex items-center gap-2 pt-1 text-xs">
                    <span className="text-[11px] font-semibold text-stone-500">
                      {isKannada ? 'ಅರ್ಹತೆ:' : 'Eligibility:'}
                    </span>
                    <span className="text-xs font-bold text-stone-800 truncate">
                      {data.eligibility}
                    </span>
                  </div>
                </div>

                {/* Bottom Actions: View Details & Apply Now */}
                <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveModalScheme(scheme)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 hover:text-kisan-green-800 px-3.5 py-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 transition"
                  >
                    <Info className="w-4 h-4 text-stone-400" />
                    <span>{isKannada ? 'ವಿವರಗಳನ್ನು ನೋಡಿ' : 'View Details'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setApplyModalScheme(scheme)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-kisan-green-700 text-white hover:bg-kisan-green-800 shadow-sm transition hover:shadow group-hover:scale-[1.02]"
                  >
                    <span>{isKannada ? 'ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ' : 'Apply Now'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================================================================ */}
      {/* 5. VIEW DETAILS MODAL (With Full Kannada/English Voice Guidance) */}
      {/* ================================================================ */}
      {activeModalScheme && (() => {
        const modalData = isKannada ? (activeModalScheme.kn || activeModalScheme.en) : activeModalScheme.en;
        const isModalSpeaking = isSpeaking && activeMessageId === `modal-${activeModalScheme.id}`;

        const handleModalVoicePlay = () => {
          if (isModalSpeaking) {
            stopSpeaking();
          } else {
            const stepsText = Array.isArray(modalData.steps) ? modalData.steps.join('. ') : '';
            const fullVoiceText = isKannada
              ? `${modalData.title}. ಮುಖ್ಯ ಪ್ರಯೋಜನ: ${modalData.benefit}. ಅರ್ಹತಾ ವಿವರ: ${modalData.eligibility}. ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಹಂತಗಳು: ${stepsText}`
              : `${modalData.title}. Financial Benefit: ${modalData.benefit}. Eligibility: ${modalData.eligibility}. Application steps: ${stepsText}`;

            speak({
              text: fullVoiceText,
              messageId: `modal-${activeModalScheme.id}`,
              lang: activeLangCode,
            });
          }
        };

        return (
          <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-200">
              
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{activeModalScheme.icon || '🌾'}</span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-kisan-green-100 text-kisan-green-900">
                      {modalData.tag || activeModalScheme.category}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-stone-900 mt-2">
                    {modalData.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setActiveModalScheme(null);
                  }}
                  className="p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Real-Time Kannada Voice Instructions Player */}
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    isModalSpeaking ? 'bg-amber-600 text-white animate-bounce' : 'bg-amber-200 text-amber-900'
                  }`}>
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-amber-950">
                      {isKannada ? 'ಕನ್ನಡ ಧ್ವನಿ ವಿವರಣೆ ಕೇಳಿ' : 'Listen to Voice Instructions'}
                    </p>
                    <p className="text-[11px] text-amber-800">
                      {isKannada ? 'ಯೋಜನೆಯ ಪ್ರಯೋಜನಗಳು ಮತ್ತು ಅರ್ಜಿ ವಿಧಾನವನ್ನು ಆಲಿಸಿ' : 'Real-time text-to-speech reading in selected language'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleModalVoicePlay}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-2xs flex items-center gap-2 ${
                    isModalSpeaking
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-amber-600 text-white hover:bg-amber-700'
                  }`}
                >
                  {isModalSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>{isModalSpeaking ? (isKannada ? 'ನಿಲ್ಲಿಸಿ' : 'Stop Audio') : (isKannada ? 'ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ' : 'Listen Aloud')}</span>
                </button>
              </div>

              {/* Benefit & Eligibility Callouts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-kisan-green-50/70 p-4 rounded-2xl border border-kisan-green-200/80 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-kisan-green-700">
                    {isKannada ? 'ಪ್ರಯೋಜನ' : 'Financial Benefit'}
                  </span>
                  <p className="text-sm font-extrabold text-kisan-green-950">
                    {modalData.benefit}
                  </p>
                </div>

                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                    {isKannada ? 'ಅರ್ಹತಾ ಮಾನದಂಡ' : 'Eligibility'}
                  </span>
                  <p className="text-sm font-extrabold text-stone-900">
                    {modalData.eligibility}
                  </p>
                </div>
              </div>

              {/* Overview Description */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500">
                  {isKannada ? 'ಯೋಜನೆಯ ಸಾರಾಂಶ' : 'Scheme Description'}
                </h4>
                <p className="text-sm text-stone-700 leading-relaxed">
                  {modalData.description}
                </p>
              </div>

              {/* Step-by-Step Application Steps in Selected Language */}
              {Array.isArray(modalData.steps) && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500">
                    {isKannada ? 'ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಹಂತಗಳು (ಹಂತ ಹಂತವಾಗಿ)' : 'Step-by-Step Application Workflow'}
                  </h4>
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2 text-xs text-stone-800">
                    {modalData.steps.map((st, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-kisan-green-700 shrink-0 mt-0.5" />
                        <span className="leading-relaxed font-medium">{st}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Required Documents */}
              {Array.isArray(modalData.documents) && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500">
                    {isKannada ? 'ಅಗತ್ಯವಿರುವ ದಾಖಲೆಗಳು' : 'Required Documents'}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {modalData.documents.map((doc, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-800 shadow-2xs">
                        <FileText className="w-3.5 h-3.5 text-kisan-green-700" />
                        <span>{doc}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                {activeModalScheme.officialUrl && (
                  <a
                    href={activeModalScheme.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-kisan-green-700 hover:underline font-bold"
                  >
                    <span>{isKannada ? 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ' : 'Open Official Government Portal'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setActiveModalScheme(null);
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-300 font-bold text-stone-700 hover:bg-stone-50"
                  >
                    {isKannada ? 'ಮುಚ್ಚಿ' : 'Close'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      const current = activeModalScheme;
                      setActiveModalScheme(null);
                      setApplyModalScheme(current);
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-kisan-green-700 text-white hover:bg-kisan-green-800 shadow-sm"
                  >
                    <span>{isKannada ? 'ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ' : 'Apply Now'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        );
      })()}

      {/* ================================================================ */}
      {/* 6. "APPLY NOW" PREFILLED FORM MODAL (Fast Verifiable Submission)  */}
      {/* ================================================================ */}
      {applyModalScheme && (() => {
        const applyData = isKannada ? (applyModalScheme.kn || applyModalScheme.en) : applyModalScheme.en;

        return (
          <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border border-stone-200 max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-200">
              
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{applyModalScheme.icon || '📝'}</span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800">
                      {isKannada ? 'ಪೂರ್ವ-ಭರ್ತಿ ಅರ್ಜಿ' : 'Prefilled Application Form'}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-stone-900 mt-2">
                    {applyData.title}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {isKannada 
                      ? 'ನಿಮ್ಮ ನೋಂದಾಯಿತ ಪ್ರೊಫೈಲ್‌ನಿಂದ ವಿವರಗಳನ್ನು ಮುಂಚಿತವಾಗಿ ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ.'
                      : 'Verified application parameters prefilled from your farm records.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setApplyModalScheme(null)}
                  className="p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Success View */}
              {applicationSuccessData ? (
                <div className="p-6 rounded-3xl bg-kisan-green-50 border border-kisan-green-200 text-center space-y-4 animate-in zoom-in-95">
                  <div className="w-16 h-16 rounded-full bg-kisan-green-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-kisan-green-600/30">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-kisan-green-950">
                      {isKannada ? 'ಅರ್ಜಿ ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ!' : 'Application Draft Recorded Successfully!'}
                    </h3>
                    <p className="text-xs text-kisan-green-800">
                      {isKannada 
                        ? `${applicationSuccessData.applicantName} ಅವರ ${applicationSuccessData.schemeName} ಯೋಜನೆ ಅರ್ಜಿ ಸಿದ್ಧವಾಗಿದೆ.`
                        : `Application draft for ${applicationSuccessData.schemeName} created for ${applicationSuccessData.applicantName}.`}
                    </p>
                  </div>

                  {/* Reference Number Box */}
                  <div className="p-4 bg-white rounded-2xl border border-kisan-green-300 shadow-2xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      {isKannada ? 'ಅರ್ಜಿ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ (Ref No)' : 'Simulated Reference Number'}
                    </span>
                    <p className="text-lg font-mono font-black text-stone-900 tracking-wider">
                      {applicationSuccessData.referenceNumber}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => navigate('/applications')}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold bg-kisan-green-700 text-white hover:bg-kisan-green-800 text-xs shadow-sm"
                    >
                      {isKannada ? 'ಅರ್ಜಿಗಳ ಟ್ರ್ಯಾಕರ್‌ಗೆ ಹೋಗಿ' : 'Go to Applications Tracker'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplyModalScheme(null)}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl font-bold border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs"
                    >
                      {isKannada ? 'ಮುಕ್ತಾಯ' : 'Done'}
                    </button>
                  </div>
                </div>
              ) : (
                /* Form Fields */
                <form onSubmit={handleSubmitPrefilledApplication} className="space-y-4">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    
                    {/* Farmer Full Name */}
                    <div className="space-y-1">
                      <label className="font-bold text-stone-700">
                        {isKannada ? 'ರೈತರ ಹೆಸರು (Farmer Name)' : 'Farmer Full Name'}
                      </label>
                      <input
                        type="text"
                        value={prefilledForm.farmerName}
                        onChange={(e) => setPrefilledForm({ ...prefilledForm, farmerName: e.target.value })}
                        required
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 font-semibold focus:outline-none focus:border-kisan-green-600"
                      />
                    </div>

                    {/* Aadhaar / FID */}
                    <div className="space-y-1">
                      <label className="font-bold text-stone-700">
                        {isKannada ? 'ಆಧಾರ್ / FID ಸಂಖ್ಯೆ' : 'Aadhaar / FID Number'}
                      </label>
                      <input
                        type="text"
                        value={prefilledForm.aadhaarNumber}
                        onChange={(e) => setPrefilledForm({ ...prefilledForm, aadhaarNumber: e.target.value })}
                        required
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 font-semibold focus:outline-none focus:border-kisan-green-600"
                      />
                    </div>

                    {/* District & State */}
                    <div className="space-y-1">
                      <label className="font-bold text-stone-700">
                        {isKannada ? 'ಜಿಲ್ಲೆ ಮತ್ತು ರಾಜ್ಯ (Location)' : 'Farm Location'}
                      </label>
                      <input
                        type="text"
                        value={`${prefilledForm.district}, ${prefilledForm.state}`}
                        onChange={(e) => setPrefilledForm({ ...prefilledForm, district: e.target.value })}
                        required
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 font-semibold focus:outline-none focus:border-kisan-green-600"
                      />
                    </div>

                    {/* Primary Crop */}
                    <div className="space-y-1">
                      <label className="font-bold text-stone-700">
                        {isKannada ? 'ಪ್ರಮುಖ ಬೆಳೆ (Primary Crop)' : 'Cultivated Crop'}
                      </label>
                      <input
                        type="text"
                        value={prefilledForm.crop}
                        onChange={(e) => setPrefilledForm({ ...prefilledForm, crop: e.target.value })}
                        required
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 font-semibold focus:outline-none focus:border-kisan-green-600"
                      />
                    </div>

                    {/* Land Size */}
                    <div className="space-y-1">
                      <label className="font-bold text-stone-700">
                        {isKannada ? 'ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (Land Size)' : 'Landholding Size'}
                      </label>
                      <input
                        type="text"
                        value={prefilledForm.landSize}
                        onChange={(e) => setPrefilledForm({ ...prefilledForm, landSize: e.target.value })}
                        required
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 font-semibold focus:outline-none focus:border-kisan-green-600"
                      />
                    </div>

                    {/* Khata / Survey */}
                    <div className="space-y-1">
                      <label className="font-bold text-stone-700">
                        {isKannada ? 'ಪಹಣಿ / ಸರ್ವೆ ನಂಬರ್' : 'Khata / Survey Number'}
                      </label>
                      <input
                        type="text"
                        value={prefilledForm.surveyNumber}
                        onChange={(e) => setPrefilledForm({ ...prefilledForm, surveyNumber: e.target.value })}
                        required
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 font-semibold focus:outline-none focus:border-kisan-green-600"
                      />
                    </div>

                  </div>

                  {/* Switch to Full Conversational Voice Assistant Option */}
                  <div className="p-3 bg-kisan-green-50/60 rounded-2xl border border-kisan-green-200 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <Mic className="w-4 h-4 text-kisan-green-700" />
                      <span className="text-kisan-green-900 font-medium">
                        {isKannada ? 'ಪ್ರಶ್ನೋತ್ತರ ಮೂಲಕ ಅರ್ಜಿ ತುಂಬಲು ಬಯಸುವಿರಾ?' : 'Prefer speaking answers one-by-one?'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const schemeToApply = applyModalScheme;
                        setApplyModalScheme(null);
                        setActiveVoiceFlowScheme(schemeToApply);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white text-kisan-green-800 font-bold border border-kisan-green-300 hover:bg-kisan-green-100 transition shadow-2xs whitespace-nowrap"
                    >
                      {isKannada ? 'ಧ್ವನಿ ಸಹಾಯಕ ಬಳಸಿ' : 'Voice Assistant'}
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setApplyModalScheme(null)}
                      className="px-4 py-2.5 rounded-xl border border-stone-300 font-bold text-stone-700 hover:bg-stone-50"
                    >
                      {isKannada ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingForm}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold bg-kisan-green-700 text-white hover:bg-kisan-green-800 shadow-sm transition disabled:opacity-50"
                    >
                      {isSubmittingForm ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>{isKannada ? 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...' : 'Submitting...'}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>{isKannada ? 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿ' : 'Submit Application'}</span>
                        </>
                      )}
                    </button>
                  </div>

                </form>
              )}

            </div>
          </div>
        );
      })()}

      {/* ================================================================ */}
      {/* 7. CONVERSATIONAL VOICE APPLICATION FLOW OVERLAY                 */}
      {/* ================================================================ */}
      {activeVoiceFlowScheme && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="w-full max-w-5xl max-h-[95vh] overflow-y-auto rounded-3xl shadow-2xl">
            <VoiceSchemeApplicationFlow
              scheme={activeVoiceFlowScheme}
              onCancel={() => setActiveVoiceFlowScheme(null)}
              onSuccess={() => {
                setActiveVoiceFlowScheme(null);
                navigate('/applications');
              }}
            />
          </div>
        </div>
      )}

    </div>
  );
}
