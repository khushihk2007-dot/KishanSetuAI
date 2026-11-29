import React from 'react';
import { LogIn, UserPlus, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto py-10 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight flex items-center justify-center gap-2">
          <LogIn className="w-6 h-6 text-kisan-green-700" />
          Farmer Registration & Sign In
        </h1>
        <p className="text-sm text-stone-500">
          Supabase Authentication & Shared Farmer Profile
        </p>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-600">
          <strong>Authentication Placeholder:</strong> Supabase Auth will be wired during <strong>Phase 4</strong> (Farmer Registration & Shared Profile).
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">Mobile Number / Email</label>
          <input
            type="text"
            placeholder="e.g. 9876543210"
            disabled
            className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 text-stone-400 cursor-not-allowed"
          />
        </div>

        <button
          disabled
          className="w-full py-2.5 rounded-lg text-sm font-semibold bg-kisan-green-700 text-white opacity-50 cursor-not-allowed"
        >
          Sign In / Register (Coming in Phase 4)
        </button>
      </div>
    </div>
  );
}
