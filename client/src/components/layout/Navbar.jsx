import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useFarmer } from '../../context/FarmerContext.jsx';
import { 
  Sprout, 
  ScrollText, 
  ClipboardList, 
  Tractor, 
  IndianRupee, 
  CloudSun, 
  Mic,
  LogIn,
  Languages,
  User,
  ChevronDown,
  LayoutDashboard,
  Check
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/schemes', label: 'Govt Schemes', icon: ScrollText },
  { to: '/applications', label: 'Applications', icon: ClipboardList },
  { to: '/farm', label: 'My Farm', icon: Tractor },
  { to: '/finance', label: 'Finance', icon: IndianRupee },
  { to: '/intelligence', label: 'Agri Intel', icon: CloudSun },
];

export function Navbar() {
  const { farmer } = useFarmer();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Wordmark */}
          <Link to="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="w-10 h-10 rounded-xl bg-kisan-green-700 flex items-center justify-center text-white shadow-md shadow-kisan-green-700/25 group-hover:bg-kisan-green-800 transition-colors">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black text-stone-900 tracking-tight">
                  KisanSetu
                </span>
                <span className="text-xs font-bold text-kisan-amber-700 bg-kisan-amber-100/80 px-1.5 py-0.5 rounded border border-kisan-amber-200">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium hidden sm:block">
                Voice-First Agricultural Assistant
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-kisan-green-50 text-kisan-green-800 shadow-2xs font-bold'
                        : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/80'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 text-stone-500" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Header Area: Language, Voice Pill, Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Language Selector Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50/80 hover:bg-stone-100 text-xs font-semibold text-stone-700 transition"
                aria-label="Select language"
              >
                <Languages className="w-3.5 h-3.5 text-stone-500" />
                <span className="hidden sm:inline">English (en-IN)</span>
                <span className="sm:hidden">EN</span>
                <ChevronDown className="w-3 h-3 text-stone-400" />
              </button>

              {langMenuOpen && (
                <div 
                  className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-stone-200 py-1.5 z-50 text-xs"
                  onMouseLeave={() => setLangMenuOpen(false)}
                >
                  <div className="px-3 py-1 font-bold text-stone-400 uppercase text-[10px] tracking-wider">
                    Interface Language
                  </div>
                  <button
                    type="button"
                    onClick={() => setLangMenuOpen(false)}
                    className="w-full flex items-center justify-between px-3 py-2 text-left font-bold text-kisan-green-800 bg-kisan-green-50"
                  >
                    <span>English (en-IN)</span>
                    <Check className="w-3.5 h-3.5 text-kisan-green-700" />
                  </button>
                  <div className="px-3 py-2 text-stone-400 flex items-center justify-between">
                    <span>ಕನ್ನಡ (Kannada)</span>
                    <span className="text-[10px] bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded">Phase 5</span>
                  </div>
                  <div className="px-3 py-2 text-stone-400 flex items-center justify-between">
                    <span>हिन्दी (Hindi)</span>
                    <span className="text-[10px] bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded">Phase 5</span>
                  </div>
                </div>
              )}
            </div>

            {/* Voice Status Pill */}
            <Link
              to="/dashboard"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-kisan-green-50 border border-kisan-green-200/80 text-xs font-semibold text-kisan-green-800 hover:bg-kisan-green-100/70 transition"
            >
              <Mic className="w-3.5 h-3.5 text-kisan-green-600 animate-pulse" />
              <span>Voice Ready</span>
            </Link>

            {/* Farmer Profile Badge */}
            <Link
              to="/farm"
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-stone-200/80 hover:border-kisan-green-300 hover:bg-stone-50 transition"
              title="Farmer Profile & Farm Settings"
            >
              <div className="w-7 h-7 rounded-full bg-kisan-green-100 border border-kisan-green-300 flex items-center justify-center text-kisan-green-800 text-xs font-black">
                {farmer?.full_name ? farmer.full_name[0] : <User className="w-4 h-4 text-stone-600" />}
              </div>
              <div className="text-left hidden md:block">
                <p className="text-xs font-bold text-stone-900 leading-tight">
                  {farmer?.full_name || 'Farmer Profile'}
                </p>
                <p className="text-[10px] text-stone-500 leading-tight">
                  {farmer ? `${farmer.district || farmer.state} • ${farmer.farm?.land_size || 0} ac` : 'Sign In / Register'}
                </p>
              </div>
            </Link>

          </div>

        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  const location = useLocation();
  if (location.pathname === '/') return null; // Don't show bottom nav on landing page

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 shadow-lg px-2 py-1">
      <div className="grid grid-cols-6 gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-semibold transition-colors ${
                  isActive
                    ? 'text-kisan-green-800 bg-kisan-green-50 font-bold'
                    : 'text-stone-500 hover:text-stone-800'
                }`
              }
            >
              <Icon className="w-4 h-4 mb-1" />
              <span className="truncate w-full text-center">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
