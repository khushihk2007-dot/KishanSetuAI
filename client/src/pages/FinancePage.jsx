import React from 'react';
import { 
  IndianRupee, 
  TrendingUp, 
  TrendingDown, 
  Receipt, 
  BarChart3, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';

export default function FinancePage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={IndianRupee}
        title="Farm Financial Assistant & Ledger"
        subtitle="Voice-driven bookkeeping with strict deterministic backend calculations. No hallucinated arithmetic."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-amber-100 text-kisan-amber-800 border border-kisan-amber-200">
            System B
          </span>
        }
      />

      {/* Financial Metrics Summary Area */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Income */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Total Farm Income</span>
            <div className="p-1.5 rounded-lg bg-kisan-green-50 text-kisan-green-700">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-stone-900 tracking-tight">₹0.00</p>
          <p className="text-[11px] text-stone-400">Crop sales and received subsidies</p>
        </div>

        {/* Total Expense */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Total Cultivation Cost</span>
            <div className="p-1.5 rounded-lg bg-stone-100 text-stone-700">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-stone-900 tracking-tight">₹0.00</p>
          <p className="text-[11px] text-stone-400">Seeds, fertilizer, labor, and diesel</p>
        </div>

        {/* Net Profit */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Net Farm Profit</span>
            <div className="p-1.5 rounded-lg bg-kisan-amber-50 text-kisan-amber-700">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-stone-900 tracking-tight">₹0.00</p>
          <p className="text-[11px] text-stone-400">Deterministic calculation (Income - Expense)</p>
        </div>
      </div>

      {/* Deterministic Engine Guarantee Notice */}
      <div className="p-4 rounded-xl bg-kisan-green-50/70 border border-kisan-green-200 text-xs text-kisan-green-900 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-kisan-green-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Guaranteed Accounting Accuracy</p>
          <p className="text-kisan-green-800 leading-relaxed">
            All arithmetic totals, category breakdowns, and profit margins are calculated by pure backend functions. The AI model only extracts entities (e.g. ₹1,200 for fertilizer) and is prohibited from inventing totals.
          </p>
        </div>
      </div>

      {/* Visualizations Placeholder Area (Prepared for Recharts) */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-2xs space-y-3">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-stone-600" />
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">Monthly Cash Flow & Crop Breakdown</h3>
          </div>
          <span className="text-[11px] font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
            Recharts Ready
          </span>
        </div>
        
        {/* Placeholder container reserving layout space */}
        <div className="h-44 rounded-xl border border-dashed border-stone-200 bg-stone-50/60 flex flex-col items-center justify-center text-center p-4">
          <BarChart3 className="w-8 h-8 text-stone-400 mb-2" />
          <p className="text-xs font-bold text-stone-700">Interactive Visualizations Awaiting Data</p>
          <p className="text-[11px] text-stone-500 max-w-sm mt-0.5">
            Cash-flow comparison bar charts and expense category donuts will render here once transactions are recorded.
          </p>
        </div>
      </div>

      {/* Recent Transactions List - Empty State */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-stone-700" />
            <h3 className="font-bold text-stone-900 text-base">Transaction Ledger</h3>
          </div>
          <span className="text-xs font-bold text-stone-400 bg-stone-100 px-2 py-0.5 rounded">0 Entries</span>
        </div>

        <EmptyState
          icon={Receipt}
          title="No Financial Transactions Recorded"
          description="Say things like 'Spent ₹1,500 on fertilizer' or 'Sold 10 quintals of wheat for ₹22,000' in the voice assistant to record transactions."
          hint="Voice transaction extractor connects in Phase 10"
        />
      </div>
    </div>
  );
}
