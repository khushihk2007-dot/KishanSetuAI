import React from 'react';
import { Tractor, MapPin, Layers } from 'lucide-react';

export default function FarmPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
          <Tractor className="w-6 h-6 text-kisan-green-700" />
          Farm & Crop Management
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Manage land parcels, soil types, water sources, and active crop cycles.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 p-8 text-center shadow-sm">
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-kisan-green-100 text-kisan-green-800 flex items-center justify-center mx-auto">
            <Tractor className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-stone-800 text-lg">Farm Operations Ready</h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            This module will be built in <strong>Phase 4 & 9</strong> connecting farmer landholdings to both government eligibility rules and financial ledgers.
          </p>
          <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-600">
            Route: /farm (Phase 2 Scaffolding)
          </div>
        </div>
      </div>
    </div>
  );
}
