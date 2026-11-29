import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Sprout, 
  ScrollText, 
  ClipboardList, 
  Tractor, 
  IndianRupee, 
  CloudSun, 
  Mic,
  LogIn 
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Sprout },
  { to: '/schemes', label: 'Govt Schemes', icon: ScrollText },
  { to: '/applications', label: 'Applications', icon: ClipboardList },
  { to: '/farm', label: 'My Farm', icon: Tractor },
  { to: '/finance', label: 'Finance', icon: IndianRupee },
  { to: '/intelligence', label: 'Agri Intel', icon: CloudSun },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-kisan-green-700 flex items-center justify-center text-white shadow-md shadow-kisan-green-700/20 group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold text-kisan-green-800 tracking-tight flex items-center gap-1">
                KisanSetu <span className="text-kisan-amber-600 font-extrabold text-sm px-1.5 py-0.5 rounded bg-kisan-amber-50 border border-kisan-amber-100">AI</span>
              </span>
              <p className="text-xs text-stone-500 font-medium hidden sm:block">Empowering Indian Farmers</p>
            </div>
          </NavLink>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-kisan-green-100/70 text-kisan-green-900 shadow-sm'
                        : 'text-stone-600 hover:text-kisan-green-800 hover:bg-stone-100'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Voice Status Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-kisan-green-50 border border-kisan-green-200 text-xs font-semibold text-kisan-green-800">
              <Mic className="w-3.5 h-3.5 text-kisan-green-600 animate-pulse" />
              <span>Voice Ready</span>
            </div>

            {/* Login / Profile */}
            <NavLink
              to="/login"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Sign In</span>
            </NavLink>
          </div>

        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-stone-200 shadow-lg px-2 py-1">
      <div className="grid grid-cols-6 gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-[10px] font-semibold transition-colors ${
                  isActive
                    ? 'text-kisan-green-700 bg-kisan-green-50'
                    : 'text-stone-500 hover:text-stone-800'
                }`
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="truncate w-full text-center">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
