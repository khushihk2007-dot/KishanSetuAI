import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  LogIn, 
  UserPlus, 
  Phone, 
  ShieldCheck, 
  Lock, 
  ArrowRight,
  Sparkles,
  Info,
  CheckCircle2,
  RefreshCw,
  MapPin,
  Tractor
} from 'lucide-react';
import { useFarmer } from '../context/FarmerContext.jsx';

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { farmer, loadDemoProfile, updateProfile } = useFarmer();
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  
  // Registration form fields
  const [fullName, setFullName] = useState(farmer?.full_name || '');
  const [phone, setPhone] = useState(farmer?.phone || '');
  const [state, setState] = useState(farmer?.state || 'Karnataka');
  const [district, setDistrict] = useState(farmer?.district || 'Belagavi');
  const [landSize, setLandSize] = useState(farmer?.farm?.land_size || 3.5);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleQuickDemo = async () => {
    setLoading(true);
    setStatusMsg(null);
    try {
      await loadDemoProfile();
      setStatusMsg(t('login.quickDemoLogin', 'Demo profile loaded successfully!'));
      setTimeout(() => {
        navigate('/dashboard');
      }, 700);
    } catch (err) {
      setStatusMsg(`${t('common.error', 'Failed')}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone || phone.trim().length < 10) {
      alert(t('login.phonePlaceholder', 'Please enter a valid 10-digit mobile number'));
      return;
    }
    setLoading(true);
    setStatusMsg(null);
    try {
      await updateProfile({
        fullName: fullName || (activeTab === 'login' ? (farmer?.full_name || 'Farmer') : 'Farmer Member'),
        phone: phone.trim(),
        state,
        district,
        landSize: Number(landSize) || 2.5,
      });
      setStatusMsg(t('farm.profileSavedSuccess', 'Profile synchronized with Supabase!'));
      setTimeout(() => {
        navigate('/dashboard');
      }, 700);
    } catch (err) {
      setStatusMsg(`${t('common.error', 'Error')}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-6 sm:py-10 space-y-6">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-kisan-green-100 text-kisan-green-800 flex items-center justify-center mx-auto shadow-2xs">
          <LogIn className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black text-stone-900 tracking-tight">
          {activeTab === 'login' ? t('login.title', 'Farmer Sign In') : t('nav.farmerProfile', 'Farmer Registration')}
        </h1>
        <p className="text-xs sm:text-sm text-stone-500">
          {t('login.subtitle', 'Access your shared profile, scheme applications, and farm ledger')}
        </p>
      </div>

      {/* Active Session Card if already loaded */}
      {farmer && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{farmer.full_name}</span>
            </div>
            <p className="text-emerald-700">
              {farmer.district}, {farmer.state} • {farmer.farm?.land_size || 0} {t('common.acres', 'acres')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold text-xs hover:bg-emerald-800 transition shadow-2xs"
          >
            {t('nav.dashboard', 'Go to App')}
          </button>
        </div>
      )}

      {/* Auth Card */}
      <div className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-xs space-y-5">
        
        {/* Quick Demo Button for Hackathon Judges */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-kisan-green-50 to-amber-50 border border-kisan-green-200 text-xs space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-kisan-green-950">
            <Sparkles className="w-4 h-4 text-kisan-amber-600" />
            <span>{t('login.quickDemoLogin', '1-Click Hackathon Evaluator Profile')}</span>
          </div>
          <p className="text-stone-600 text-[11px] leading-relaxed">
            {t('login.demoNotice', 'Instantly load standard farmer test profile (Ramesh Patil • Karnataka • 3.5 acres • Sugarcane & Maize).')}
          </p>
          <button
            type="button"
            onClick={handleQuickDemo}
            disabled={loading}
            className="w-full py-2.5 px-3 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-2xs transition flex items-center justify-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t('login.quickDemoLogin', 'Load Demo Farmer Profile')}</span>
          </button>
        </div>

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
            {t('login.verifyLogin', 'Sign In with Phone')}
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
            {t('nav.farmerProfile', 'Register New Farmer')}
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'register' && (
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                {t('farm.farmName', 'Full Legal Name')}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ramesh Patil"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600 focus:ring-2 focus:ring-kisan-green-600/10 transition"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              {t('login.phoneLabel', 'Mobile Number (10 digits)')}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-xs font-bold text-stone-400">
                +91
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                maxLength={10}
                className="w-full pl-12 pr-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600 focus:ring-2 focus:ring-kisan-green-600/10 transition"
              />
            </div>
          </div>

          {activeTab === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    {t('farm.location', 'State')}
                  </label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Karnataka"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    {t('farm.location', 'District')}
                  </label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Belagavi"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  {t('farm.landSize', 'Cultivable Landholding (Acres)')}
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={landSize}
                  onChange={(e) => setLandSize(e.target.value)}
                  placeholder="3.5"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                />
              </div>
            </>
          )}

          {statusMsg && (
            <p className="text-xs font-semibold text-kisan-green-800 bg-kisan-green-50 p-2.5 rounded-xl border border-kisan-green-200">
              {statusMsg}
            </p>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-sm shadow-md shadow-kisan-green-700/20 transition flex items-center justify-center gap-2 group"
          >
            <span>{activeTab === 'login' ? t('nav.dashboard', 'Continue to Dashboard') : t('farm.saveChanges', 'Save & Register Profile')}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        {/* Security Assurance */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-400 font-medium pt-2">
          <ShieldCheck className="w-3.5 h-3.5 text-kisan-green-600" />
          <span>{t('dashboard.dbConnected', 'Secured with Supabase Database')}</span>
        </div>

      </div>

    </div>
  );
}
