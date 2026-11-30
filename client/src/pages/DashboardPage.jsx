import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Sprout, 
  ScrollText, 
  ClipboardList, 
  Tractor, 
  IndianRupee, 
  CloudSun, 
  ArrowRight, 
  Info, 
  AlertCircle, 
  Sparkles, 
  Calendar, 
  Layers, 
  CheckCircle2,
  TrendingUp,
  Droplet,
  MapPin,
  PhoneCall,
  Clock,
  Wheat
} from 'lucide-react';
import { VoiceAssistantPanel } from '../components/voice/VoiceAssistantPanel.jsx';
import { fetchFinanceSummary, fetchApplications, fetchDbHealth } from '../services/api.js';
import { useFarmer } from '../context/FarmerContext.jsx';
import { formatCurrency, formatDate } from '../utils/formatters.js';

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const { farmer } = useFarmer();
  const [dbState, setDbState] = useState({ configured: false, connected: false, message: 'Checking...' });
  const [financeStats, setFinanceStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loadingOverview, setLoadingOverview] = useState(true);

  useEffect(() => {
    fetchDbHealth()
      .then((res) => setDbState(res))
      .catch(() => setDbState({ configured: false, connected: false, message: 'Backend unreachable' }));

    Promise.all([
      fetchFinanceSummary(farmer?.id, i18n.language).catch(() => null),
      fetchApplications(farmer?.id).catch(() => null)
    ]).then(([finRes, appRes]) => {
      if (finRes?.success) setFinanceStats(finRes.stats);
      if (appRes?.success) setRecentApps(appRes.data || []);
      setLoadingOverview(false);
    });
  }, [farmer?.id, i18n.language]);

  const crops = Array.isArray(farmer?.farm?.crops) ? farmer.farm.crops : [
    { name: 'Sugarcane' },
    { name: 'Maize' }
  ];

  return (
    <div className="space-y-8">
      
      {/* 1. Welcoming Farmer Banner */}
      <div className="bg-gradient-to-br from-kisan-green-800 to-kisan-green-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 text-white/5 pointer-events-none">
          <Sprout className="w-56 h-56" />
        </div>

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-kisan-amber-500 text-stone-900 shadow-2xs">
              {t('dashboard.farmerHome', 'Farmer Home')}
            </span>
            <span className="text-xs text-kisan-green-200">{t('common.appName', 'KisanSetu AI')}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {farmer?.full_name 
              ? t('dashboard.welcomeFarmer', { name: farmer.full_name })
              : t('dashboard.welcomeDefault', 'Namaste, Farmer Friend')}
          </h1>
          <p className="text-sm sm:text-base text-kisan-green-100 font-normal leading-relaxed">
            {farmer ? (
              <span>
                {t('dashboard.managingFarm', {
                  farmName: farmer.farm?.farm_name || 'Main Farm',
                  size: farmer.farm?.land_size || 3.5,
                  unit: farmer.farm?.land_unit || t('common.acres', 'acres'),
                  district: farmer.district || 'Belagavi',
                  state: farmer.state || 'Karnataka',
                })}
              </span>
            ) : (
              t('landing.heroSubtitle')
            )}
          </p>

          {/* Quick Farm Profile Badges */}
          <div className="flex flex-wrap gap-2 pt-2 text-xs font-semibold">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 backdrop-blur-xs text-white">
              <MapPin className="w-3.5 h-3.5 text-kisan-amber-400" />
              <span>{farmer?.district || 'Belagavi'}, {farmer?.state || 'Karnataka'}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 backdrop-blur-xs text-white">
              <Tractor className="w-3.5 h-3.5 text-kisan-amber-400" />
              <span>{farmer?.farm?.land_size || 3.5} {t('common.acres', 'acres')}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 backdrop-blur-xs text-white">
              <Droplet className="w-3.5 h-3.5 text-blue-300" />
              <span>{farmer?.farm?.irrigation_type || 'Borewell & Sprinkler'}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 backdrop-blur-xs text-white">
              <Wheat className="w-3.5 h-3.5 text-kisan-amber-400" />
              <span>{crops.map(c => typeof c === 'object' ? c.name : c).join(', ')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Deterministic Financial Snapshot Area */}
      {financeStats && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
              <span>{t('finance.totalIncome', 'Total Farm Income')}</span>
              <span className="p-1 rounded-lg bg-kisan-green-100 text-kisan-green-800 text-[10px] font-bold">
                Crop Sales
              </span>
            </div>
            <p className="text-2xl font-black text-stone-900 tracking-tight">
              {formatCurrency(financeStats.totalIncome, i18n.language)}
            </p>
            <p className="text-[11px] text-stone-400">Exact decimal arithmetic</p>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
              <span>{t('finance.totalExpense', 'Total Farm Expenses')}</span>
              <span className="p-1 rounded-lg bg-amber-100 text-amber-800 text-[10px] font-bold">
                Input Costs
              </span>
            </div>
            <p className="text-2xl font-black text-stone-900 tracking-tight">
              {formatCurrency(financeStats.totalExpense, i18n.language)}
            </p>
            <p className="text-[11px] text-stone-400">Seeds, fertilizer, labour, diesel</p>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
              <span>{t('finance.netProfit', 'Net Farm Profit')}</span>
              <span className={`p-1 rounded-lg text-[10px] font-bold ${
                financeStats.netProfit >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}>
                {financeStats.profitMarginPct}% ROI
              </span>
            </div>
            <p className={`text-2xl font-black tracking-tight ${
              financeStats.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}>
              {formatCurrency(financeStats.netProfit, i18n.language)}
            </p>
            <p className="text-[11px] text-stone-400">Income minus expenses</p>
          </div>
        </section>
      )}

      {/* 3. Prominent Central Voice Assistant Interaction Area */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-stone-900 tracking-tight">
              {t('dashboard.voiceSectionTitle', 'Central Voice & Text Assistant')}
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200">
              Multilingual (EN, KN, HI)
            </span>
          </div>
        </div>
        <VoiceAssistantPanel />
      </section>

      {/* 4. Application Follow-ups & Human Assistance Section */}
      <section className="bg-white rounded-3xl border border-stone-200/90 p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-kisan-green-700" />
            <div>
              <h3 className="font-bold text-stone-900 text-base">
                {t('applications.title', 'Application Follow-ups & Reminders')}
              </h3>
              <p className="text-xs text-stone-500">
                Track active subsidy filings and regional agricultural officer support.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Human Handoff Quick Action */}
            <a
              href="tel:18001801551"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold transition shadow-2xs"
              title="Official Government Kisan Call Centre"
            >
              <PhoneCall className="w-3.5 h-3.5 text-amber-700" />
              <span>Kisan Call Centre (1800-180-1551)</span>
            </a>

            <Link
              to="/applications"
              className="text-xs font-bold text-kisan-green-700 hover:underline flex items-center gap-1"
            >
              <span>{t('common.viewAll', 'View All')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {recentApps && recentApps.length > 0 ? (
          <div className="space-y-3">
            {recentApps.slice(0, 2).map((app) => (
              <div
                key={app.id}
                className="p-4 rounded-2xl border border-stone-200/90 bg-stone-50/70 hover:bg-stone-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900 text-sm">
                      {app.government_schemes?.scheme_name || 'Government Subsidy'}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-kisan-green-100 text-kisan-green-800">
                      {app.application_status}
                    </span>
                  </div>
                  <p className="text-stone-500 font-mono text-[11px]">
                    Demo Ref: {app.demo_reference_number || 'Under Draft Review'} • Updated: {formatDate(app.updated_at || app.created_at, i18n.language)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-stone-500 font-medium">
                    {app.application_status === 'Awaiting Farmer Approval' 
                      ? '⚠️ Requires approval' 
                      : app.application_status === 'Demo Submitted' 
                      ? '✅ Field officer verification scheduled' 
                      : '📝 Complete questions'}
                  </span>
                  <Link
                    to="/applications"
                    className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 font-bold text-stone-700 hover:bg-stone-100 transition shadow-2xs"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-stone-400 text-center py-4">
            No active applications. Select a government scheme to start a voice-guided application.
          </p>
        )}
      </section>

      {/* 5. Core Navigation Cards */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-stone-900 tracking-tight px-1">
          {t('dashboard.quickAccessTitle', 'Integrated Agricultural Services')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Government Schemes */}
          <Link
            to="/schemes"
            className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-2xs hover:border-kisan-green-500 hover:shadow-sm transition-all group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-kisan-green-50 text-kisan-green-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ScrollText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-base group-hover:text-kisan-green-800 transition-colors">
                  {t('dashboard.cardSchemesTitle', 'Govt Schemes')}
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  {t('dashboard.cardSchemesDesc', 'Search central and state agricultural subsidies matched against land size.')}
                </p>
              </div>
            </div>
            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-kisan-green-700">
              <span>{t('dashboard.cardSchemesAction', 'View Schemes')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 2: Applications */}
          <Link
            to="/applications"
            className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-2xs hover:border-kisan-green-500 hover:shadow-sm transition-all group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-kisan-green-50 text-kisan-green-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-base group-hover:text-kisan-green-800 transition-colors">
                  {t('dashboard.cardAppsTitle', 'My Applications')}
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  {t('dashboard.cardAppsDesc', 'Track voice-drafted submissions, verify status codes, and review audits.')}
                </p>
              </div>
            </div>
            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-kisan-green-700">
              <span>{t('dashboard.cardAppsAction', 'Track Status')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 3: Farm Management */}
          <Link
            to="/farm"
            className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-2xs hover:border-kisan-amber-500 hover:shadow-sm transition-all group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-kisan-amber-50 text-kisan-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Tractor className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-base group-hover:text-kisan-amber-800 transition-colors">
                  {t('dashboard.cardFarmTitle', 'Farm Management')}
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  {t('dashboard.cardFarmDesc', 'Manage land parcels, soil types, irrigation sources, and active seasons.')}
                </p>
              </div>
            </div>
            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-kisan-amber-700">
              <span>{t('dashboard.cardFarmAction', 'Manage Farm')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 4: Financial Records */}
          <Link
            to="/finance"
            className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-2xs hover:border-kisan-amber-500 hover:shadow-sm transition-all group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-kisan-amber-50 text-kisan-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                <IndianRupee className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-base group-hover:text-kisan-amber-800 transition-colors">
                  {t('dashboard.cardFinanceTitle', 'Farm Finance')}
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  {t('dashboard.cardFinanceDesc', 'Log seeds, labor, and fertilizer expenses to compute true crop profitability.')}
                </p>
              </div>
            </div>
            <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-kisan-amber-700">
              <span>{t('dashboard.cardFinanceAction', 'View Ledger')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

        </div>
      </section>

    </div>
  );
}
