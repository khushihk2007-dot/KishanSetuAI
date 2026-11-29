import React, { useState } from 'react';
import { 
  LogIn, 
  UserPlus, 
  Phone, 
  ShieldCheck, 
  Lock, 
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';
import { Link } from 'react-router-dom';

export function LoginPage() {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  const [phone, setPhone] = useState('');

  return (
    <div className="max-w-md mx-auto py-8 sm:py-12 space-y-6">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-kisan-green-100 text-kisan-green-800 flex items-center justify-center mx-auto shadow-2xs">
          <LogIn className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
          {activeTab === 'login' ? 'Farmer Sign In' : 'Farmer Registration'}
        </h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Access your shared profile, scheme applications, and farm ledger
        </p>
      </div>

      {/* Auth Card */}
      <div className="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-6">
        
        {/* Tab Toggle */}
        <div className="grid grid-cols-2 p-1 bg-stone-100 rounded-xl text-xs font-bold text-stone-600">
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className={`py-2 rounded-lg transition-all ${
              activeTab === 'login'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'hover:text-stone-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className={`py-2 rounded-lg transition-all ${
              activeTab === 'register'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'hover:text-stone-900'
            }`}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
          {activeTab === 'register' && (
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Full Legal Name
              </label>
              <input
                type="text"
                placeholder="e.g. Ramesh Kumar"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600 focus:ring-2 focus:ring-kisan-green-600/10 transition"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              Mobile Number (10 digits)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-xs font-bold text-stone-400">
                +91
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98765 43210"
                className="w-full pl-12 pr-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600 focus:ring-2 focus:ring-kisan-green-600/10 transition"
              />
            </div>
          </div>

          {/* Action Button */}
          <Link
            to="/dashboard"
            className="w-full py-3 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-sm shadow-md shadow-kisan-green-700/20 transition flex items-center justify-center gap-2 group"
          >
            <span>{activeTab === 'login' ? 'Continue with Mobile' : 'Create Farmer Account'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </form>

        {/* Phase 4 Integration Note */}
        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-500 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-stone-700 text-[11px]">
            <Info className="w-3.5 h-3.5 text-kisan-amber-600" />
            Supabase Auth Connection
          </div>
          <p className="text-[11px] leading-relaxed">
            Real SMS / OTP authentication and shared profile database creation connects in <strong>Phase 4</strong>. Clicking continue currently navigates directly to the dashboard prototype.
          </p>
        </div>

        {/* Security Assurance */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-400 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-kisan-green-600" />
          <span>Secured with Supabase Row Level Security</span>
        </div>

      </div>

    </div>
  );
}

export default LoginPage;
