import React, { useEffect, useState } from 'react';
import { Sprout, Server, Database, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { fetchHealth, fetchDbHealth } from '../services/api.js';

export default function DashboardPage() {
  const [healthStatus, setHealthStatus] = useState({ loading: true, data: null, error: null });
  const [dbStatus, setDbStatus] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    fetchHealth()
      .then((data) => setHealthStatus({ loading: false, data, error: null }))
      .catch((err) => setHealthStatus({ loading: false, data: null, error: err.message }));

    fetchDbHealth()
      .then((data) => setDbStatus({ loading: false, data, error: null }))
      .catch((err) => setDbStatus({ loading: false, data: null, error: err.message }));
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-kisan-green-800 to-kisan-green-700 text-white rounded-2xl p-6 sm:p-8 shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-kisan-amber-500 text-stone-900">
            Phase 2 Setup
          </span>
          <span className="text-xs text-kisan-green-100">Architecture Foundation Active</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Welcome to KisanSetu AI
        </h1>
        <p className="mt-2 text-kisan-green-100 max-w-2xl text-sm sm:text-base leading-relaxed">
          A voice-first agricultural platform integrating Government Scheme Automation with Farmer Management & Agricultural Intelligence.
        </p>
      </div>

      {/* Backend & Database Connection Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* API Server Health */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-kisan-green-50 text-kisan-green-700">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-800">Express API Gateway</h3>
                <p className="text-xs text-stone-500">Node.js REST Server</p>
              </div>
            </div>
            {healthStatus.loading ? (
              <span className="text-xs text-stone-400">Checking...</span>
            ) : healthStatus.error ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-full">
                <AlertCircle className="w-3.5 h-3.5" /> Offline
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-kisan-green-700 bg-kisan-green-50 px-2 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Healthy
              </span>
            )}
          </div>
          <p className="text-xs text-stone-600">
            {healthStatus.loading
              ? 'Pinging /api/health endpoint...'
              : healthStatus.error
              ? `Unable to connect: ${healthStatus.error}`
              : `Service: ${healthStatus.data.service} (Uptime: ${healthStatus.data.uptimeSeconds}s)`}
          </p>
        </div>

        {/* Supabase Database Health */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-kisan-amber-50 text-kisan-amber-600">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-800">Supabase Database</h3>
                <p className="text-xs text-stone-500">PostgreSQL with RLS</p>
              </div>
            </div>
            {dbStatus.loading ? (
              <span className="text-xs text-stone-400">Checking...</span>
            ) : dbStatus.data?.connected ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-kisan-green-700 bg-kisan-green-50 px-2 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-full">
                <AlertCircle className="w-3.5 h-3.5" /> Pending Config
              </span>
            )}
          </div>
          <p className="text-xs text-stone-600">
            {dbStatus.loading
              ? 'Checking database connectivity...'
              : dbStatus.data?.message || dbStatus.error}
          </p>
        </div>
      </div>

      {/* Module Overview Placeholders */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-stone-900 mb-2">Platform Modules Ready for Development</h2>
        <p className="text-xs text-stone-500 mb-4">
          All major system routes have been established as per the Phase 2 specification.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { title: 'Government Schemes', desc: 'Eligibility matching & scheme discovery', to: '/schemes' },
            { title: 'Application Automation', desc: 'Voice-guided draft filling & tracking', to: '/applications' },
            { title: 'Farm Management', desc: 'Landholdings, parcels & active crops', to: '/farm' },
            { title: 'Financial Assistant', desc: 'Voice ledger & deterministic P&L math', to: '/finance' },
            { title: 'Agri Intelligence', desc: 'Live weather, mandi rates & advisories', to: '/intelligence' },
            { title: 'Farmer Registration', desc: 'Shared profile & Supabase Auth', to: '/login' },
          ].map((item) => (
            <a
              key={item.to}
              href={item.to}
              className="p-4 rounded-xl border border-stone-200/80 hover:border-kisan-green-500 hover:bg-kisan-green-50/30 transition group flex flex-col justify-between"
            >
              <div>
                <h4 className="font-semibold text-stone-800 text-sm group-hover:text-kisan-green-800">
                  {item.title}
                </h4>
                <p className="text-xs text-stone-500 mt-1">{item.desc}</p>
              </div>
              <div className="flex items-center gap-1 text-xs text-kisan-green-700 font-semibold mt-3">
                <span>View Route</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
