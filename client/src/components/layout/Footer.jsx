import React from 'react';
import { Sprout, ShieldCheck, HeartHandshake, Mic } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white/90 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-kisan-green-700 text-white flex items-center justify-center">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-stone-900 tracking-tight">KisanSetu AI</span>
            </div>
            <p className="text-xs text-stone-600 max-w-sm leading-relaxed">
              A multilingual, voice-first agricultural assistance platform designed for Indian farmers. Bridging government services and farm management with transparent technology.
            </p>
            <div className="flex items-center gap-3 text-xs text-stone-500 pt-1">
              <span className="inline-flex items-center gap-1 font-semibold text-kisan-green-800">
                <Mic className="w-3.5 h-3.5" /> Voice-First Architecture
              </span>
              <span>•</span>
              <span>Indian English (`en-IN`)</span>
            </div>
          </div>

          {/* Core Modules Links */}
          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-stone-800 uppercase tracking-wider text-[11px]">Core Systems</h4>
            <ul className="space-y-1.5 text-stone-600">
              <li><Link to="/schemes" className="hover:text-kisan-green-800 transition">Government Scheme Discovery</Link></li>
              <li><Link to="/applications" className="hover:text-kisan-green-800 transition">Voice Application Automation</Link></li>
              <li><Link to="/farm" className="hover:text-kisan-green-800 transition">Farm & Crop Records</Link></li>
              <li><Link to="/finance" className="hover:text-kisan-green-800 transition">Financial Ledger & P&L</Link></li>
              <li><Link to="/intelligence" className="hover:text-kisan-green-800 transition">Mandi Rates & Weather</Link></li>
            </ul>
          </div>

          {/* Trust & Transparency */}
          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-stone-800 uppercase tracking-wider text-[11px]">Transparency</h4>
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 text-[11px] text-stone-600 space-y-1">
              <div className="font-semibold text-stone-800 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-kisan-green-700" />
                Hackathon Prototype
              </div>
              <p className="leading-normal">
                All government scheme applications and submissions are simulated. We do not store OTPs, passwords, or sensitive national credentials.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimer & Copyright */}
        <div className="pt-6 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-3">
          <p>© 2026 KisanSetu AI – Built with React, Tailwind CSS, Express, and Google Gemini.</p>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-stone-800 transition">Home</Link>
            <Link to="/dashboard" className="hover:text-stone-800 transition">Dashboard</Link>
            <Link to="/login" className="hover:text-stone-800 transition">Sign In</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
