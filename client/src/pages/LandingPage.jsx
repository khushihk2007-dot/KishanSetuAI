import React from 'react';
import { Link } from 'react-router-dom';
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
  return (
    <div className="space-y-16 sm:space-y-24 py-4 sm:py-8">
      
      {/* 1. Hero Section */}
      <section className="relative text-center max-w-4xl mx-auto space-y-6 px-4">
        {/* Top Announcement Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-kisan-green-100/70 border border-kisan-green-300 text-xs font-bold text-kisan-green-900 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-kisan-amber-600" />
          <span>Multilingual Voice-First Agricultural Assistance</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-stone-900 tracking-tight leading-[1.15]">
          Bridging Government Services & Farm Intelligence for <span className="text-kisan-green-700 underline decoration-kisan-amber-500 decoration-wavy decoration-2">Every Indian Farmer</span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-xl text-stone-600 max-w-2xl mx-auto leading-relaxed font-normal">
          No complex web forms or confusing portal paperwork. Speak naturally in your own words to discover subsidies, fill application drafts, log farm expenses, and check mandi rates.
        </p>

        {/* CTA Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-base shadow-lg shadow-kisan-green-700/25 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
          >
            <span>Start with KisanSetu</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <a
            href="#assistant-preview"
            className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-stone-700 font-bold text-base transition flex items-center justify-center gap-2 shadow-2xs"
          >
            <Mic className="w-5 h-5 text-kisan-green-700" />
            <span>Try Voice Assistant</span>
          </a>
        </div>

        {/* Trust Badges */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-stone-500 font-medium">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-kisan-green-600" />
            Deterministic Financial Math
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-kisan-green-600" />
            Voice Draft Readback Verification
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-kisan-green-600" />
            Zero Secret Key Exposure
          </span>
        </div>
      </section>

      {/* 2. Interactive Voice Assistant Preview */}
      <section id="assistant-preview" className="max-w-3xl mx-auto px-4">
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Designed for Spoken Conversations
          </h2>
          <p className="text-sm text-stone-600 max-w-lg mx-auto">
            Experience our voice-first interaction design. Farmers tap the microphone, speak their intent, and review confirmed records.
          </p>
        </div>
        <VoiceAssistantPanel />
      </section>

      {/* 3. The Two Core Capabilities */}
      <section className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Two Essential Systems in One Unified Platform
          </h2>
          <p className="text-sm text-stone-600 max-w-xl mx-auto">
            Both systems share one unified farmer profile, eliminating redundant data entry across landholdings, crop cycles, and subsidies.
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
                <span className="text-xs font-bold uppercase tracking-wider text-kisan-green-700">System A</span>
                <h3 className="text-xl font-bold text-stone-900 mt-0.5">Government Services & Application Automation</h3>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                Demystify agricultural welfare schemes. The assistant matches your land size and crops to scheme rules, guides voice form filling, reads back the draft, and issues a traceable reference number.
              </p>
              <ul className="space-y-2 pt-2 text-xs text-stone-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-green-600 shrink-0 mt-0.5" />
                  <span><strong>Eligibility Audit:</strong> Clear explanations of why you qualify or what is missing.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-green-600 shrink-0 mt-0.5" />
                  <span><strong>Voice Draft Generation:</strong> Answers converted into structured official fields.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-green-600 shrink-0 mt-0.5" />
                  <span><strong>Readback & Consent:</strong> Assistant reads draft back before simulated submission.</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100">
              <Link
                to="/schemes"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-kisan-green-700 hover:text-kisan-green-800 transition group"
              >
                <span>Explore Government Schemes</span>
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
                <h3 className="text-xl font-bold text-stone-900 mt-0.5">Farmer Management & Agricultural Intelligence</h3>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                A conversational financial ledger and agronomic advisory. Say <em>"Spent ₹2,000 on seeds"</em> and let server math calculate your true crop-wise profit and loss without hallucinated calculations.
              </p>
              <ul className="space-y-2 pt-2 text-xs text-stone-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-amber-600 shrink-0 mt-0.5" />
                  <span><strong>Voice Ledger:</strong> Extract amount, category, and crop from everyday speech.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-amber-600 shrink-0 mt-0.5" />
                  <span><strong>Deterministic Math:</strong> Pure server arithmetic ensures 100% accounting accuracy.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-kisan-amber-600 shrink-0 mt-0.5" />
                  <span><strong>Agri Intelligence:</strong> Verified district weather forecasts and APMC mandi rates.</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100">
              <Link
                to="/finance"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-kisan-amber-700 hover:text-kisan-amber-800 transition group"
              >
                <span>View Financial Assistant</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 4. Three-Step How It Works */}
      <section className="max-w-5xl mx-auto px-4 bg-stone-100/70 rounded-3xl p-8 sm:p-12 border border-stone-200">
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-kisan-green-800">Intuitive Workflow</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            How KisanSetu AI Works
          </h2>
          <p className="text-sm text-stone-600 max-w-lg mx-auto">
            A simple three-step process built to respect your time and digital literacy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          
          {/* Step 1 */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-full bg-kisan-green-700 text-white font-bold text-base flex items-center justify-center">
              1
            </div>
            <h3 className="font-bold text-stone-900 text-base">Speak or Type</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Press the large microphone and talk about your needs: asking about a scheme, logging farm costs, or checking weather warnings.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-full bg-kisan-green-700 text-white font-bold text-base flex items-center justify-center">
              2
            </div>
            <h3 className="font-bold text-stone-900 text-base">Get Assistance</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Our backend AI parses your intent, checks your landholding profile, and fetches verified scheme rules or mandi data.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-full bg-kisan-green-700 text-white font-bold text-base flex items-center justify-center">
              3
            </div>
            <h3 className="font-bold text-stone-900 text-base">Review & Approve</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              The assistant reads back summaries for verification. No application or transaction is recorded without your explicit approval.
            </p>
          </div>

        </div>
      </section>

      {/* 5. Accessibility & Multilingual Roadmap */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-kisan-amber-50 text-kisan-amber-800 text-xs font-semibold border border-kisan-amber-200">
          <Languages className="w-3.5 h-3.5" />
          <span>Accessibility & Language Architecture</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
          Built for All Indian Farmers
        </h2>
        <p className="text-sm text-stone-600 max-w-xl mx-auto leading-relaxed">
          KisanSetu AI begins with an Indian English voice interface with oversized touch targets (&gt;48px) and high-contrast styling. Our architecture is designed for plug-and-play expansion to <strong>Kannada, Hindi, Telugu, and Tamil</strong> via BHASHINI in future iterations.
        </p>

        <div className="pt-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-sm shadow-md transition"
          >
            <span>Open Farmer Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

    </div>
  );
}
