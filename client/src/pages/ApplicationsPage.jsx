import React from 'react';
import { 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';

export default function ApplicationsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={ClipboardList}
        title="Application Automation & Tracking"
        subtitle="Manage voice-drafted scheme applications, inspect verification audit logs, and track reference numbers."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
            System A
          </span>
        }
      />

      {/* Application Workflow Status Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Drafts in Progress</span>
          <p className="text-2xl font-black text-stone-800">0</p>
          <p className="text-[11px] text-stone-400">Applications being collected via voice</p>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Submitted Applications</span>
          <p className="text-2xl font-black text-stone-800">0</p>
          <p className="text-[11px] text-stone-400">Awaiting simulated verification</p>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Approved Subsidies</span>
          <p className="text-2xl font-black text-stone-800">0</p>
          <p className="text-[11px] text-stone-400">Eligible disbursements credited</p>
        </div>
      </div>

      {/* Transparency Banner */}
      <div className="p-4 rounded-xl bg-kisan-amber-50/80 border border-kisan-amber-200 text-xs text-stone-700 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-kisan-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-stone-900">Simulated Application Guardrail</p>
          <p className="text-stone-600 leading-relaxed">
            All applications prepared on this prototype generate genuine verifiable drafts with transparent <code className="font-mono text-stone-800 bg-stone-100 px-1 py-0.5 rounded">KS-SIM-</code> reference numbers. No real government credentials or passwords are ever requested.
          </p>
        </div>
      </div>

      {/* Application List Empty State */}
      <EmptyState
        icon={ClipboardList}
        title="No Applications Submitted"
        description="You have not started any scheme applications yet. Browse eligible government schemes and tap 'Apply with Voice' to begin an interactive one-question-at-a-time application."
        action={
          <Link
            to="/schemes"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-xs transition"
          >
            <span>Explore Schemes to Apply</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
        hint="Voice-guided drafting connects in Phase 7"
      />
    </div>
  );
}
