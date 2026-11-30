import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFarmer } from '../../context/FarmerContext.jsx';
import { SUPPORTED_LANGUAGES } from '../../i18n.js';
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
  Check,
  PhoneCall
} from 'lucide-react';
import { TelephoneAccessibilityModal } from '../telephony/TelephoneAccessibilityModal.jsx';

const NAV_ITEMS_DEF = [
  { to: '/dashboard', key: 'nav.dashboard', defaultLabel: 'Dashboard', icon: LayoutDashboard },
  { to: '/schemes', key: 'nav.schemes', defaultLabel: 'Govt Schemes', icon: ScrollText },
  { to: '/applications', key: 'nav.applications', defaultLabel: 'Applications', icon: ClipboardList },
  { to: '/farm', key: 'nav.farm', defaultLabel: 'My Farm', icon: Tractor },
  { to: '/finance', key: 'nav.finance', defaultLabel: 'Finance', icon: IndianRupee },
  { to: '/intelligence', key: 'nav.intelligence', defaultLabel: 'Agri Intel', icon: CloudSun },
];

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { farmer } = useFarmer();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [telephonyModalOpen, setTelephonyModalOpen] = useState(false);
  const location = useLocation();

  const currentLangCode = i18n.language || 'en-IN';
  const currentLangObj = SUPPORTED_LANGUAGES.find(
    (l) => l.code === currentLangCode || l.code.startsWith(currentLangCode.slice(0, 2))
  ) || SUPPORTED_LANGUAGES[0];

  const handleLanguageChange = (langCode) => {
    i18n.changeLanguage(langCode);
    setLangMenuOpen(false);
  };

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
                  {t('common.appName', 'KisanSetu')}
                </span>
                <span className="text-xs font-bold text-kisan-amber-700 bg-kisan-amber-100/80 px-1.5 py-0.5 rounded border border-kisan-amber-200">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium hidden sm:block">
                {t('common.appTagline', 'Voice-First Agricultural Assistant')}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS_DEF.map((item) => {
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
                  <Icon className="w-4 h-4 text-stone-500 shrink-0" />
                  <span className="whitespace-nowrap">{t(item.key, item.defaultLabel)}</span>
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
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-300 bg-stone-50 hover:bg-stone-100 text-xs font-bold text-stone-800 transition shadow-2xs"
                aria-label="Select language"
              >
                <Languages className="w-3.5 h-3.5 text-kisan-green-700" />
                <span>{currentLangObj.nativeName}</span>
                <ChevronDown className="w-3 h-3 text-stone-400" />
              </button>

              {langMenuOpen && (
                <div 
                  className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-stone-200 py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-150"
                  onMouseLeave={() => setLangMenuOpen(false)}
                >
                  <div className="px-3 py-1.5 font-bold text-stone-400 uppercase text-[10px] tracking-wider border-b border-stone-100">
                    {t('nav.language', 'Interface Language')}
                  </div>
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isSelected = currentLangObj.code === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => handleLanguageChange(lang.code)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 text-left font-bold transition ${
                          isSelected
                            ? 'text-kisan-green-800 bg-kisan-green-50'
                            : 'text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="text-xs">{lang.nativeName}</span>
                          <span className="text-[10px] text-stone-400 font-normal">{lang.name} ({lang.code})</span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-kisan-green-700" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Keypad Phone Accessibility Button */}
            <button
              type="button"
              onClick={() => setTelephonyModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200/90 hover:border-kisan-green-300 hover:bg-stone-50 text-xs font-bold text-stone-700 transition shadow-2xs"
              title="Keypad Phone Mode (Simulated IVR Call)"
            >
              <PhoneCall className="w-3.5 h-3.5 text-stone-600" />
              <span>{t('nav.keypadPhone', 'Keypad Call')}</span>
            </button>

            {/* Voice Status Pill */}
            <Link
              to="/dashboard"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-kisan-green-50 border border-kisan-green-200/80 text-xs font-semibold text-kisan-green-800 hover:bg-kisan-green-100/70 transition"
            >
              <Mic className="w-3.5 h-3.5 text-kisan-green-600 animate-pulse" />
              <span className="whitespace-nowrap">Voice AI</span>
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
                  {farmer?.full_name || t('nav.farmerProfile', 'Farmer Profile')}
                </p>
                <p className="text-[10px] text-stone-500 leading-tight">
                  {farmer ? `${farmer.district || farmer.state} • ${farmer.farm?.land_size || 0} ${t('common.acres', 'ac')}` : t('nav.portal', 'Portal')}
                </p>
              </div>
            </Link>

          </div>

        </div>
      </div>

      <TelephoneAccessibilityModal
        isOpen={telephonyModalOpen}
        onClose={() => setTelephonyModalOpen(false)}
      />
    </header>
  );
}

export function MobileBottomNav() {
  const { t } = useTranslation();
  const location = useLocation();
  if (location.pathname === '/') return null;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 shadow-lg px-2 py-1">
      <div className="grid grid-cols-6 gap-1">
        {NAV_ITEMS_DEF.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2 px-0.5 rounded-xl text-[9px] font-semibold transition-colors ${
                  isActive
                    ? 'text-kisan-green-800 bg-kisan-green-50 font-bold'
                    : 'text-stone-500 hover:text-stone-800'
                }`
              }
            >
              <Icon className="w-4 h-4 mb-1 shrink-0" />
              <span className="truncate w-full text-center">{t(item.key, item.defaultLabel)}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
