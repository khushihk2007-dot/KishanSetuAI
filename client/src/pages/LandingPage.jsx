import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Mic, 
  ArrowRight, 
  ScrollText, 
  Tractor, 
  IndianRupee, 
  CloudSun, 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles, 
  Languages, 
  FileCheck2, 
  Volume2,
  Lock,
  Layers
} from 'lucide-react';
import { VoiceAssistantPanel } from '../components/voice/VoiceAssistantPanel.jsx';

export default function LandingPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-16 sm:space-y-24 py-4 sm:py-8">
      
      {/* 1. Hero Section */}
      <section className="relative text-center max-w-4xl mx-auto space-y-6 px-4">
        {/* Top Announcement Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-kisan-green-100/70 border border-kisan-green-300 text-xs font-bold text-kisan-green-900 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-kisan-amber-600" />
          <span>{t('landing.heroBadge', 'Empowering Indian Farmers with Voice AI')}</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-stone-900 tracking-tight leading-[1.15]">
          {t('landing.heroTitle', 'Bridging Farmers to Subsidies & Exact Farm Profits')}
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-xl text-stone-600 max-w-2xl mx-auto leading-relaxed font-normal">
          {t('landing.heroSubtitle', 'Speak in your native language to discover verified government schemes, draft applications automatically, and track every rupee of crop expenses.')}
        </p>

        {/* CTA Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-base shadow-lg shadow-kisan-green-700/25 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
          >
            <span>{t('landing.ctaDashboard', 'Open Farmer Dashboard')}</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <a
            href="#assistant-preview"
            className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-stone-700 font-bold text-base transition flex items-center justify-center gap-2 shadow-2xs"
          >
            <Mic className="w-5 h-5 text-kisan-green-700" />
            <span>{t('landing.ctaVoice', 'Start Voice Assistant')}</span>
          </a>
        </div>

        {/* Trust Badges */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-stone-500 font-medium">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-kisan-green-600" />
            {t('landing.feature3Title', 'Exact Profit Bookkeeping')}
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-kisan-green-600" />
            {t('landing.feature2Title', 'Voice-Guided Applications')}
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-kisan-green-600" />
            {t('landing.statLanguageLabel', 'Zero Literacy Barriers in 3 Languages')}
          </span>
        </div>
      </section>

      {/* 2. Interactive Voice Assistant Preview */}
      <section id="assistant-preview" className="max-w-3xl mx-auto px-4">
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            {t('dashboard.voiceSectionTitle', 'Voice & Text Assistant')}
          </h2>
          <p className="text-sm text-stone-600 max-w-lg mx-auto">
            {t('voice.subtitle', 'Agricultural guidance, scheme discovery & farm bookkeeping')}
          </p>
        </div>
        <VoiceAssistantPanel />
      </section>

      {/* 3. The Core Capabilities */}
      <section className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            {t('dashboard.quickAccessTitle', 'Quick Access Systems')}
          </h2>
          <p className="text-sm text-stone-600 max-w-xl mx-auto">
            {t('landing.feature1Desc', 'Schemes matched precisely to your landholding size, crop varieties, and irrigation methods with complete transparency.')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* System A Card */}
          <div className="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-8 shadow-xs flex flex-col justify-between hover:border-kisan-green-400 transition-colors">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-kisan-green-100 text-kisan-green-800 flex items-center justify-center shadow-xs">
                <ScrollText className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-kisan-green-700">{t('common.systemA', 'System A')}</span>
                <h3 className="text-xl font-bold text-stone-900 mt-0.5">{t('schemes.title', 'Government Scheme Discovery')}</h3>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                {t('schemes.subtitle', 'Discover verified central and state agricultural subsidies matched against your landholding size and crops.')}
              </p>
              <ul className="space-y-2 pt-2 text-xs text-stone-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-green-600 shrink-0 mt-0.5" />
                  <span><strong>{t('schemes.eligibilityRules', 'Eligibility Criteria')}:</strong> {t('schemes.noticeDesc')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-green-600 shrink-0 mt-0.5" />
                  <span><strong>{t('landing.feature2Title', 'Voice-Guided Applications')}:</strong> {t('landing.feature2Desc')}</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100">
              <Link
                to="/schemes"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-kisan-green-700 hover:text-kisan-green-800 transition group"
              >
                <span>{t('schemes.title', 'Explore Government Schemes')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* System B Card */}
          <div className="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-8 shadow-xs flex flex-col justify-between hover:border-kisan-amber-400 transition-colors">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-kisan-amber-100 text-kisan-amber-800 flex items-center justify-center shadow-xs">
                <Tractor className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-kisan-amber-700">System B</span>
                <h3 className="text-xl font-bold text-stone-900 mt-0.5">{t('finance.title', 'Farm Financial Ledger')}</h3>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                {t('finance.subtitle', 'Track season-wise income and expenses with exact decimal precision to calculate true farm profitability.')}
              </p>
              <ul className="space-y-2 pt-2 text-xs text-stone-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-amber-600 shrink-0 mt-0.5" />
                  <span><strong>{t('finance.recordTransaction', 'Record Transaction')}:</strong> {t('finance.exactArithmeticNotice')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-amber-600 shrink-0 mt-0.5" />
                  <span><strong>{t('intelligence.title', 'Agri Intel')}:</strong> {t('intelligence.subtitle')}</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100">
              <Link
                to="/finance"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-kisan-amber-700 hover:text-kisan-amber-800 transition group"
              >
                <span>{t('dashboard.cardFinanceAction', 'View Ledger')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 4. Three-Step How It Works */}
      <section className="max-w-5xl mx-auto px-4 bg-stone-100/70 rounded-3xl p-8 sm:p-12 border border-stone-200">
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-kisan-green-800">
            {t('workflow.headerTitle', 'Guided Scheme Application')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            {t('common.appName', 'KisanSetu AI')}
          </h2>
          <p className="text-sm text-stone-600 max-w-lg mx-auto">
            {t('workflow.headerSubtitle', 'One question at a time voice-assisted application with live field extraction.')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          
          {/* Step 1 */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-full bg-kisan-green-700 text-white font-bold text-base flex items-center justify-center">
              1
            </div>
            <h3 className="font-bold text-stone-900 text-base">{t('workflow.speakYourAnswer', 'Speak or Type')}</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {t('voice.tapToSpeak', 'Tap microphone to speak')}
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-full bg-kisan-green-700 text-white font-bold text-base flex items-center justify-center">
              2
            </div>
            <h3 className="font-bold text-stone-900 text-base">{t('landing.feature1Title', 'Dynamic Scheme Matching')}</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {t('landing.feature1Desc')}
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-full bg-kisan-green-700 text-white font-bold text-base flex items-center justify-center">
              3
            </div>
            <h3 className="font-bold text-stone-900 text-base">{t('workflow.reviewTitle', 'Review & Approve')}</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {t('workflow.reviewSubtitle')}
            </p>
          </div>

        </div>
      </section>

      {/* 5. Multilingual Roadmap & Language Selector Banner */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-kisan-amber-50 text-kisan-amber-800 text-xs font-semibold border border-kisan-amber-200">
          <Languages className="w-3.5 h-3.5" />
          <span>{t('nav.language', 'Language Support')}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
          {t('landing.statLanguageLabel', 'Zero Literacy Barriers in 3 Languages')}
        </h2>
        <p className="text-sm text-stone-600 max-w-xl mx-auto leading-relaxed">
          {t('landing.heroSubtitle')}
        </p>

        <div className="pt-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-sm shadow-md transition"
          >
            <span>{t('landing.ctaDashboard', 'Open Farmer Dashboard')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

    </div>
  );
}
