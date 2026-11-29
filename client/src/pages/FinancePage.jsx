import React from 'react';
import { IndianRupee, TrendingUp, Mic } from 'lucide-react';

export default function FinancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
          <IndianRupee className="w-6 h-6 text-kisan-green-700" />
          Farm Financial Assistant & Ledger
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Conversational voice transaction logging with deterministic backend accounting and P&L charts.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 p-8 text-center shadow-sm">
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-kisan-amber-100 text-kisan-amber-700 flex items-center justify-center mx-auto">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-stone-800 text-lg">Financial Ledger Ready</h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            This module will be implemented in <strong>Phase 10</strong> featuring voice logging, Recharts cash-flow charts, and crop-wise profitability calculations.
          </p>
          <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-600">
            Route: /finance (Phase 2 Scaffolding)
          </div>
        </div>
      </div>
    </div>
  );
}
