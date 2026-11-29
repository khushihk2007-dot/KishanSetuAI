import React, { useState } from 'react';
import { 
  ScrollText, 
  Search, 
  Filter, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';

const SCHEME_CATEGORIES = [
  'All Categories',
  'Direct Financial Support',
  'Irrigation & Water',
  'Crop Insurance',
  'Farm Mechanization',
  'Seeds & Soil'
];

export default function SchemesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={ScrollText}
        title="Government Scheme Discovery"
        subtitle="Discover verified central and state agricultural subsidies matched against your landholding size and crops."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
            System A
          </span>
        }
      />

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-stone-200/90 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search schemes (e.g., drip irrigation, PM-KISAN, crop insurance)..."
              className="w-full bg-stone-50 border border-stone-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:border-kisan-green-600 focus:ring-2 focus:ring-kisan-green-600/10 transition"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <Filter className="w-3.5 h-3.5 text-stone-400 shrink-0 mr-1" />
          {SCHEME_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-kisan-green-700 text-white shadow-2xs font-bold'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80 hover:text-stone-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Eligibility Information Notice Card */}
      <div className="p-4 rounded-xl bg-kisan-green-50/70 border border-kisan-green-200 text-xs text-kisan-green-900 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-kisan-green-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Transparent Profile Matching</p>
          <p className="text-kisan-green-800 leading-relaxed">
            Schemes are evaluated deterministically using your registered state, land acreage, and crop cycles. You will see clear explanations of qualification criteria before applying.
          </p>
        </div>
      </div>

      {/* Scheme Listing Area - Helpful Empty State */}
      <EmptyState
        icon={ScrollText}
        title="No Schemes Loaded Yet"
        description="Verified government schemes will be seeded into the database in Phase 6. You will then be able to audit your eligibility and initiate voice-guided applications."
        hint="Phase 6 — Government Scheme Discovery"
      />
    </div>
  );
}
