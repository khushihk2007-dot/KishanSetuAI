import React from 'react';
import { 
  Tractor, 
  MapPin, 
  Layers, 
  Droplet, 
  Sprout, 
  Plus,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';

export default function FarmPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={Tractor}
        title="Farm & Crop Management"
        subtitle="Maintain your registered land parcels, soil attributes, water infrastructure, and seasonal crop cycles."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-amber-100 text-kisan-amber-800 border border-kisan-amber-200">
            System B
          </span>
        }
      />

      {/* Grid: Farm Parcels Section & Crop Cycles Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Section 1: Land Parcels */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-kisan-green-700" />
              <h3 className="font-bold text-stone-900 text-base">Registered Land Parcels</h3>
            </div>
            <span className="text-xs font-bold text-stone-400 bg-stone-100 px-2 py-0.5 rounded">0 Parcels</span>
          </div>

          <EmptyState
            icon={Layers}
            title="No Farm Parcels Recorded"
            description="Add your land parcels, total acreage, soil type, and irrigation sources. This profile will automatically determine scheme eligibility and crop costs."
            hint="Parcels connect to Supabase in Phase 4"
          />
        </div>

        {/* Section 2: Active Crops */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <Sprout className="w-4 h-4 text-kisan-green-700" />
              <h3 className="font-bold text-stone-900 text-base">Cultivated Crops</h3>
            </div>
            <span className="text-xs font-bold text-stone-400 bg-stone-100 px-2 py-0.5 rounded">0 Active</span>
          </div>

          <EmptyState
            icon={Calendar}
            title="No Active Crops Logged"
            description="Track current season crops (Kharif, Rabi, Zaid), seed varieties, sowing dates, and harvest projections."
            hint="Crop management connects in Phase 4"
          />
        </div>

      </div>

      {/* Integration Notice */}
      <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 text-xs text-stone-600 flex items-start gap-2.5">
        <Droplet className="w-4 h-4 text-kisan-green-700 shrink-0 mt-0.5" />
        <p>
          <strong>Single Shared Profile:</strong> Changes made here reflect immediately in government scheme eligibility algorithms (System A) and crop-wise cost attribution (System B).
        </p>
      </div>
    </div>
  );
}
