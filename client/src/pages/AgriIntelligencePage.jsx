import React from 'react';
import { 
  CloudSun, 
  CloudRain, 
  TrendingUp, 
  PhoneCall, 
  AlertTriangle, 
  Info,
  Droplets,
  Wind,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';

export default function AgriIntelligencePage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={CloudSun}
        title="Agricultural Intelligence & Advisories"
        subtitle="Hyperlocal district weather forecasts, APMC mandi rates, and crop protection guidance from verified sources."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
            System B
          </span>
        }
      />

      {/* Honest Data Source Statement */}
      <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Verified Data Integration Policy</p>
          <p className="text-amber-800 leading-relaxed">
            KisanSetu AI strictly utilizes verified weather APIs (Open-Meteo) and APMC Mandi rates. We do not invent simulated or synthetic market numbers. Live feeds will activate in Phase 11.
          </p>
        </div>
      </div>

      {/* Weather & Mandi Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Weather Information Section */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <CloudRain className="w-4 h-4 text-kisan-green-700" />
              <h3 className="font-bold text-stone-900 text-base">District Weather Forecast</h3>
            </div>
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              API Disconnected
            </span>
          </div>

          <EmptyState
            icon={CloudSun}
            title="Weather Feed Inactive"
            description="Hyperlocal 7-day temperature, rainfall probability, and wind metrics will stream live once external APIs connect in Phase 11."
            hint="Open-Meteo Integration — Phase 11"
          />
        </div>

        {/* Mandi Prices Section */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-kisan-green-700" />
              <h3 className="font-bold text-stone-900 text-base">APMC Mandi Commodity Prices</h3>
            </div>
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              API Disconnected
            </span>
          </div>

          <EmptyState
            icon={TrendingUp}
            title="Mandi Rates Feed Inactive"
            description="Minimum, maximum, and modal market rates for your registered crops from nearby district APMCs will appear here."
            hint="Data.gov.in Agmarknet — Phase 11"
          />
        </div>

      </div>

      {/* Crop Guidance & Emergency Expert Section */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-kisan-green-700" />
            <h3 className="font-bold text-stone-900 text-base">Agronomic Guidance & Expert Helpline</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-stone-700">
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
            <h4 className="font-bold text-stone-900">Crop Health Advisory</h4>
            <p className="text-stone-500 leading-relaxed">
              Seasonal agronomic recommendations (e.g. fertilizer split doses, pest thresholds, weed management) will be tailored to your active crops.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-kisan-green-50/60 border border-kisan-green-200 space-y-2">
            <h4 className="font-bold text-kisan-green-900 flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-kisan-green-700" />
              Government Kisan Call Center Helpline
            </h4>
            <p className="text-kisan-green-800 leading-relaxed">
              Toll-free agricultural support from government agronomists: <strong className="text-kisan-green-950 font-bold">1800-180-1551</strong> (6:00 AM – 10:00 PM, all Indian languages).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
