import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sprout, 
  ScrollText, 
  ClipboardList, 
  Tractor, 
  IndianRupee, 
  CloudSun, 
  ArrowRight, 
  Info, 
  AlertCircle, 
  Sparkles,
  Calendar,
  Layers,
  CheckCircle2
} from 'lucide-react';
import { VoiceAssistantPanel } from '../components/voice/VoiceAssistantPanel.jsx';
import { fetchHealth, fetchDbHealth } from '../services/api.js';
import { useFarmer } from '../context/FarmerContext.jsx';

export default function DashboardPage() {
  const { farmer } = useFarmer();
  const [dbState, setDbState] = useState({ configured: false, connected: false, message: 'Checking...' });

  useEffect(() => {
    fetchDbHealth()
      .then((res) => setDbState(res))
      .catch(() => setDbState({ configured: false, connected: false, message: 'Backend unreachable' }));
  }, []);

  return (
    <div className="space-y-8">
      
      {/* 1. Welcoming Farmer Banner */}
      <div className="bg-gradient-to-br from-kisan-green-800 to-kisan-green-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        {/* Subtle decorative leaf watermark */}
        <div className="absolute -right-6 -bottom-6 text-white/5 pointer-events-none">
          <Sprout className="w-56 h-56" />
        </div>

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-kisan-amber-500 text-stone-900 shadow-2xs">
              Farmer Home
            </span>
            <span className="text-xs text-kisan-green-200">KisanSetu AI Platform</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {farmer?.full_name ? `Namaste, ${farmer.full_name}` : 'Namaste, Farmer Friend'}
          </h1>
          <p className="text-sm sm:text-base text-kisan-green-100 font-normal leading-relaxed">
            {farmer ? (
              <span>
                Managing <strong>{farmer.farm?.farm_name || 'Main Farm'}</strong> ({farmer.farm?.land_size || 3.5} {farmer.farm?.land_unit || 'acres'}) in {farmer.district}, {farmer.state}. Discover eligible government subsidies, draft applications with your voice, and track farm profits with exact arithmetic.
              </span>
            ) : (
              'Welcome to your integrated agricultural assistant. Discover eligible government subsidies, fill applications with your voice, and record farm finances with exact arithmetic.'
            )}
          </p>
        </div>
      </div>

      {/* 2. Prominent Voice Assistant Interaction Area */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-stone-900 tracking-tight">
              Voice & Text Assistant
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200">
              Central Interface
            </span>
          </div>
        </div>
        <VoiceAssistantPanel />
      </section>

      {/* 3. Four Core Quick Access Cards */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-stone-900 tracking-tight px-1">
          Quick Access Systems
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Government Schemes */}
          <Link
            to="/schemes"
            className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs hover:border-kisan-green-500 hover:shadow-sm transition-all group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-kisan-green-50 text-kisan-green-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ScrollText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-base group-hover:text-kisan-green-800 transition-colors">
                  Govt Schemes
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  Search central and state agricultural subsidies matched against land size.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-kisan-green-700">
              <span>View Schemes</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 2: Applications */}
          <Link
            to="/applications"
            className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs hover:border-kisan-green-500 hover:shadow-sm transition-all group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-kisan-green-50 text-kisan-green-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-base group-hover:text-kisan-green-800 transition-colors">
                  My Applications
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  Track voice-drafted submissions, verify status codes, and review audits.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-kisan-green-700">
              <span>Track Status</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 3: Farm Management */}
          <Link
            to="/farm"
            className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs hover:border-kisan-amber-500 hover:shadow-sm transition-all group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-kisan-amber-50 text-kisan-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Tractor className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-base group-hover:text-kisan-amber-800 transition-colors">
                  My Farm & Crops
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  Manage land parcels, soil types, irrigation sources, and active seasons.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-kisan-amber-700">
              <span>Manage Farm</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 4: Financial Records */}
          <Link
            to="/finance"
            className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs hover:border-kisan-amber-500 hover:shadow-sm transition-all group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-kisan-amber-50 text-kisan-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <IndianRupee className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-base group-hover:text-kisan-amber-800 transition-colors">
                  Farm Finance
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  Log seeds, labor, and fertilizer expenses to compute true crop profitability.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-kisan-amber-700">
              <span>View Ledger</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

        </div>
      </section>

      {/* 4. Agricultural Updates & System Readiness Section */}
      <section className="bg-white rounded-2xl border border-stone-200/90 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <CloudSun className="w-5 h-5 text-kisan-green-700" />
            <h3 className="font-bold text-stone-900 text-base">Agricultural Guidance & Updates</h3>
          </div>
          <Link to="/intelligence" className="text-xs font-bold text-kisan-green-700 hover:underline">
            View Live Intel →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-stone-600">
          
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/70 space-y-2">
            <span className="font-bold text-stone-900 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-kisan-green-700" />
              Seasonal Crop Calendar
            </span>
            <p className="leading-relaxed text-stone-500">
              Rabi sowing season is active. Soil preparation for wheat, gram, and mustard requires moisture checking.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/70 space-y-2">
            <span className="font-bold text-stone-900 flex items-center gap-1.5">
              <ScrollText className="w-4 h-4 text-kisan-green-700" />
              Scheme Deadlines
            </span>
            <p className="leading-relaxed text-stone-500">
              Check PM-KISAN e-KYC status and horticulture drip subsidy enrollment before season cut-offs.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/70 space-y-2">
            <span className="font-bold text-stone-900 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-kisan-amber-700" />
              Backend Connection
            </span>
            <p className="leading-relaxed text-stone-500">
              {dbState.connected
                ? 'Supabase database verified connected.'
                : 'Supabase database pending credentials (server running on port 5001).'}
            </p>
          </div>

        </div>
      </section>

    </div>
  );
}
