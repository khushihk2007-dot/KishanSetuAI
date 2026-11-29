import React from 'react';
import { ScrollText, Search, Filter } from 'lucide-react';

export default function SchemesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-kisan-green-700" />
            Government Scheme Discovery
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Verified central and state agricultural schemes with profile-based eligibility matching.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search schemes..."
              disabled
              className="pl-9 pr-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 text-stone-400 cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 p-8 text-center shadow-sm">
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-kisan-green-100 text-kisan-green-800 flex items-center justify-center mx-auto">
            <ScrollText className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-stone-800 text-lg">Scheme Catalog Ready</h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            This module will be fully populated in <strong>Phase 6</strong> (Government Scheme Discovery) with automated eligibility audits and verified scheme cards.
          </p>
          <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-600">
            Route: /schemes (Phase 2 Scaffolding)
          </div>
        </div>
      </div>
    </div>
  );
}
