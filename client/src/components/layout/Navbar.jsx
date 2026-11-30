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
  Languages, 
  User, 
  ChevronDown, 
  ChevronRight,
  LayoutDashboard, 
  Check, 
  PhoneCall,
  Menu,
  X,
  Sparkles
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

/**
 * Vertical Navigation Bar for KisanSetu AI
 * - Serves as a full-height vertical sidebar on desktop (lg:flex)
 * - Provides a responsive mobile header with slide-out drawer on small screens
 */
export function Navbar() {
  const { t, i18n } = useTranslation();
  const { farmer } = useFarmer();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // Reusable vertical navigation link list
  const renderNavList = () => (
    <div className="space-y-1">
      <div className="px-3 pb-2 text-[10px] font-bold tracking-wider text-stone-400 uppercase">
        {t('nav.navigation', 'Main Navigation')}
      </div>
      {NAV_ITEMS_DEF.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              `group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-kisan-green-700 text-white shadow-xs font-bold'
                  : 'text-stone-700 hover:text-stone-900 hover:bg-stone-100/90'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-5 h-5 shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-stone-400 group-hover:text-stone-700'
                    }`}
                  />
                  <span>{t(item.key, item.defaultLabel)}</span>
                </div>
                {isActive && (
                  <ChevronRight className="w-4 h-4 text-white/70 shrink-0" />
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </div>
  );

  // Reusable quick action buttons
  const renderQuickActions = () => (
    <div className="space-y-2 pt-4">
      <div className="px-3 pb-1 text-[10px] font-bold tracking-wider text-stone-400 uppercase">
        {t('nav.quickActions', 'Assistance & Tools')}
      </div>

      {/* Voice AI Assistant Link */}
      <Link
        to="/dashboard"
        onClick={closeMobileMenu}
        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-kisan-green-200/90 bg-kisan-green-50/80 hover:bg-kisan-green-100 text-xs font-bold text-kisan-green-900 transition shadow-2xs group"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-kisan-green-700 text-white flex items-center justify-center shrink-0">
            <Mic className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <p className="font-bold leading-tight">Voice AI Assistant</p>
            <p className="text-[10px] text-kisan-green-700 font-normal">Multilingual Voice Input</p>
          </div>
        </div>
        <Sparkles className="w-3.5 h-3.5 text-kisan-amber-600" />
      </Link>

      {/* Simulated Keypad Phone Call Mode */}
      <button
        type="button"
        onClick={() => {
          closeMobileMenu();
          setTelephonyModalOpen(true);
        }}
        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-stone-200 hover:border-kisan-green-300 hover:bg-stone-50 text-xs font-bold text-stone-700 transition shadow-2xs text-left"
        title="Keypad Phone Mode (Simulated IVR Call)"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-stone-100 border border-stone-200 text-stone-700 flex items-center justify-center shrink-0">
            <PhoneCall className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold leading-tight">{t('nav.keypadPhone', 'Keypad Call')}</p>
            <p className="text-[10px] text-stone-500 font-normal">Simulated IVR Dialing</p>
          </div>
        </div>
      </button>
    </div>
  );

  // Reusable Language Dropdown + Farmer Profile footer
  const renderSidebarFooter = () => (
    <div className="p-4 border-t border-stone-200/80 bg-stone-50/70 space-y-3">
      {/* Language Selector */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setLangMenuOpen(!langMenuOpen)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold text-stone-800 transition shadow-2xs"
          aria-label="Select language"
        >
          <div className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-kisan-green-700" />
            <span>{currentLangObj.nativeName}</span>
            <span className="text-[10px] text-stone-400 font-normal">({currentLangObj.name})</span>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
        </button>

        {langMenuOpen && (
          <div 
            className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-2xl shadow-xl border border-stone-200 py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-150"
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

      {/* Farmer Profile Badge */}
      <Link
        to="/farm"
        onClick={closeMobileMenu}
        className="flex items-center justify-between p-2.5 rounded-xl border border-stone-200/90 bg-white hover:border-kisan-green-400 hover:bg-kisan-green-50/40 transition shadow-2xs group"
        title="Farmer Profile & Farm Settings"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-kisan-green-100 border border-kisan-green-300 flex items-center justify-center text-kisan-green-800 text-xs font-black shrink-0">
            {farmer?.full_name ? farmer.full_name[0] : <User className="w-4 h-4 text-stone-600" />}
          </div>
          <div className="min-w-0 text-left">
            <p className="text-xs font-bold text-stone-900 leading-tight truncate">
              {farmer?.full_name || t('nav.farmerProfile', 'Farmer Profile')}
            </p>
            <p className="text-[10px] text-stone-500 leading-tight truncate">
              {farmer ? `${farmer.district || farmer.state} • ${farmer.farm?.land_size || 3.5} ${t('common.acres', 'ac')}` : t('nav.portal', 'Portal')}
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-kisan-green-700 shrink-0" />
      </Link>
    </div>
  );

  return (
    <>
      {/* ============================================================== */}
      {/* 1. DESKTOP VERTICAL NAVIGATION SIDEBAR (Fixed Left on lg+)      */}
      {/* ============================================================== */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 xl:w-72 bg-white/95 backdrop-blur-md border-r border-stone-200/90 flex-col justify-between z-40 shadow-xs">
        
        {/* Top: Brand Header & Tagline */}
        <div className="p-5 border-b border-stone-100">
          <Link to="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="w-10 h-10 rounded-xl bg-kisan-green-700 flex items-center justify-center text-white shadow-md shadow-kisan-green-700/25 group-hover:bg-kisan-green-800 transition-colors shrink-0">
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
              <p className="text-[11px] text-stone-500 font-medium">
                {t('common.appTagline', 'Voice-First Agricultural Assistant')}
              </p>
            </div>
          </Link>
        </div>

        {/* Middle: Scrollable Vertical Navigation & Tools */}
        <div className="flex-1 px-3 py-4 overflow-y-auto space-y-4">
          {renderNavList()}
          {renderQuickActions()}
        </div>

        {/* Bottom: Language Switcher & Farmer Profile */}
        {renderSidebarFooter()}
      </aside>

      {/* ============================================================== */}
      {/* 2. MOBILE TOP HEADER (Sticky top bar for small screens)        */}
      {/* ============================================================== */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 h-16 flex items-center justify-between shadow-2xs">
        {/* Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 -ml-2 rounded-xl text-stone-700 hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-kisan-green-500"
          aria-label="Open navigation menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Brand in Header */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-kisan-green-700 text-white flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="text-lg font-black text-stone-900 tracking-tight">
            {t('common.appName', 'KisanSetu')}
          </span>
          <span className="text-[10px] font-bold text-kisan-amber-700 bg-kisan-amber-100 px-1 rounded border border-kisan-amber-200">
            AI
          </span>
        </Link>

        {/* Mobile Header Right: Keypad call & Language */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTelephonyModalOpen(true)}
            className="p-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700"
            title="Keypad Phone Call"
          >
            <PhoneCall className="w-4 h-4" />
          </button>
          
          <Link
            to="/farm"
            className="w-8 h-8 rounded-full bg-kisan-green-100 border border-kisan-green-300 flex items-center justify-center text-kisan-green-800 text-xs font-black"
          >
            {farmer?.full_name ? farmer.full_name[0] : <User className="w-4 h-4 text-stone-600" />}
          </Link>
        </div>
      </header>

      {/* ============================================================== */}
      {/* 3. MOBILE OFF-CANVAS VERTICAL DRAWER                          */}
      {/* ============================================================== */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs transition-opacity"
            onClick={closeMobileMenu}
          />

          {/* Drawer Sidebar */}
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-200">
            
            {/* Drawer Header */}
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-kisan-green-700 text-white flex items-center justify-center">
                  <Sprout className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-base font-black text-stone-900">KisanSetu AI</span>
                  <p className="text-[10px] text-stone-500 font-medium">Agricultural Assistant</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeMobileMenu}
                className="p-1.5 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body (Vertical Nav list & tools) */}
            <div className="flex-1 px-3 py-4 overflow-y-auto space-y-4">
              {renderNavList()}
              {renderQuickActions()}
            </div>

            {/* Drawer Footer */}
            {renderSidebarFooter()}
          </div>
        </div>
      )}

      {/* Keypad Phone Modal */}
      <TelephoneAccessibilityModal
        isOpen={telephonyModalOpen}
        onClose={() => setTelephonyModalOpen(false)}
      />
    </>
  );
}

/**
 * Mobile bottom thumb navigation bar (retained for quick mobile access)
 */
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
