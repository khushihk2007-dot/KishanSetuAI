import React from 'react';
import { CloudSun, CloudRain, TrendingUp, PhoneCall } from 'lucide-react';

export default function AgriIntelligencePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
          <CloudSun className="w-6 h-6 text-kisan-green-700" />
          Agricultural Intelligence
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Hyperlocal district weather, APMC mandi market commodity prices, and crop protection advisories.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 p-8 text-center shadow-sm">
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center mx-auto">
            <CloudSun className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-stone-800 text-lg">Agri Intelligence Ready</h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            This module will be integrated in <strong>Phase 11</strong> connecting Open-Meteo weather APIs, verified APMC Mandi rates, and agronomic risk advisories.
          </p>
          <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-600">
            Route: /intelligence (Phase 2 Scaffolding)
          </div>
        </div>
      </div>
    </div>
  );
}
