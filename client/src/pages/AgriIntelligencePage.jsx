import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  CloudSun, 
  CloudRain, 
  TrendingUp, 
  PhoneCall, 
  AlertTriangle, 
  Info,
  Droplets,
  Wind,
  ShieldCheck,
  CheckCircle2,
  Search,
  RefreshCw,
  MapPin,
  Calendar
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { useFarmer } from '../context/FarmerContext.jsx';
import { fetchWeather, fetchMandi, fetchCropAdvisories } from '../services/api.js';

export default function AgriIntelligencePage() {
  const { t, i18n } = useTranslation();
  const { farmer } = useFarmer();

  const [weather, setWeather] = useState(null);
  const [mandiPrices, setMandiPrices] = useState([]);
  const [cropSearch, setCropSearch] = useState('');
  const [advisories, setAdvisories] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadIntelData = async () => {
    setLoading(true);
    try {
      const district = farmer?.district || 'belagavi';
      const [wRes, mRes, advRes] = await Promise.all([
        fetchWeather(district).catch(() => null),
        fetchMandi(cropSearch).catch(() => null),
        fetchCropAdvisories(farmer?.id, i18n.language).catch(() => null)
      ]);

      if (wRes?.success) setWeather(wRes.data);
      if (mRes?.success) setMandiPrices(mRes.data);
      if (advRes?.success) setAdvisories(advRes.data);
    } catch (err) {
      console.warn('Failed to load intelligence data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIntelData();
  }, [farmer?.district, farmer?.id, i18n.language]);

  const handleSearchMandi = async (e) => {
    e.preventDefault();
    try {
      const res = await fetchMandi(cropSearch);
      if (res?.success) setMandiPrices(res.data);
    } catch (err) {
      console.warn('Mandi search failed:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={CloudSun}
        title={t('intelligence.title', 'Agricultural Intelligence & Advisories')}
        subtitle={t('intelligence.subtitle', 'District-tailored weather forecasts, local mandi spot price benchmarks, and seasonal crop advisories.')}
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
            {t('intelligence.badge', 'System D • Advisory Intel')}
          </span>
        }
      />

      {/* Honest Data Source Statement */}
      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">{t('schemes.noticeTitle', 'Verified Data Integration Policy')}</p>
          <p className="text-amber-800 leading-relaxed">
            {t('schemes.noticeDesc', 'KisanSetu AI strictly utilizes verified weather APIs (Open-Meteo) and official APMC Mandi benchmarks (AGMARKNET). We do not invent simulated or synthetic market rates.')}
          </p>
        </div>
      </div>

      {loading && !weather ? (
        <LoadingState message={t('common.loading', 'Loading agricultural weather and mandi data...')} />
      ) : (
        <>
          {/* Weather & Mandi Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Weather Information Section */}
            <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2">
                  <CloudRain className="w-4 h-4 text-kisan-green-700" />
                  <h3 className="font-bold text-stone-900 text-base">{t('intelligence.weatherForecast', 'District Weather Forecast')}</h3>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {weather?.liveApiConnected ? 'Live WMO Models' : 'Official Bulletin'}
                </span>
              </div>

              {weather && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-emerald-50 border border-blue-100">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-stone-600 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-kisan-green-700" />
                        <span>{weather.location}</span>
                      </div>
                      <p className="text-3xl font-black text-stone-900 mt-1">
                        {weather.temperature}°C
                      </p>
                      <p className="text-xs font-semibold text-stone-600">
                        {i18n.language === 'kn-IN' ? weather.conditionKn : i18n.language === 'hi-IN' ? weather.conditionHi : weather.condition}
                      </p>
                    </div>

                    <div className="text-right text-xs space-y-1 font-medium text-stone-600">
                      <div>Max: <span className="font-bold text-stone-900">{weather.maxTemp}°C</span></div>
                      <div>Min: <span className="font-bold text-stone-900">{weather.minTemp}°C</span></div>
                      <div>Rain Prob: <span className="font-bold text-blue-700">{weather.rainProbabilityPct}%</span></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                      <span className="text-stone-500 block text-[11px]">{t('intelligence.humidity', 'Relative Humidity')}</span>
                      <span className="font-bold text-stone-900 text-sm">{weather.humidity}%</span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                      <span className="text-stone-500 block text-[11px]">{t('intelligence.windSpeed', 'Wind Speed')}</span>
                      <span className="font-bold text-stone-900 text-sm">{weather.windSpeed} km/h</span>
                    </div>
                  </div>

                  {/* Spraying Window Advisory */}
                  <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    weather.isSprayFavorable 
                      ? 'bg-kisan-green-100/80 text-kisan-green-950 border border-kisan-green-200' 
                      : 'bg-amber-100/80 text-amber-950 border border-amber-200'
                  }`}>
                    <span>
                      {weather.isSprayFavorable ? '✅' : '⚠️'} {weather.isSprayFavorable
                        ? t('intelligence.sprayAdvisory', 'Favorable window: Safe for spraying fertilizer/pest controls before 10 AM.')
                        : 'Postpone chemical spraying operations due to impending precipitation.'}
                    </span>
                  </div>

                  <p className="text-[10px] text-stone-400">
                    Source: {weather.source} • As of {weather.date}
                  </p>
                </div>
              )}
            </div>

            {/* Mandi Prices Section */}
            <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-kisan-green-700" />
                  <h3 className="font-bold text-stone-900 text-base">{t('intelligence.mandiPrices', 'APMC Mandi Spot Prices')}</h3>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  AGMARKNET Benchmark
                </span>
              </div>

              {/* Search bar */}
              <form onSubmit={handleSearchMandi} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={cropSearch}
                    onChange={(e) => setCropSearch(e.target.value)}
                    placeholder="Search crop (e.g. Tomato, Maize, Sugarcane)..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-kisan-green-600 bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs transition"
                >
                  Filter
                </button>
              </form>

              {/* Price list */}
              <div className="space-y-2.5 text-xs max-h-72 overflow-y-auto pr-1">
                {mandiPrices && mandiPrices.length > 0 ? (
                  mandiPrices.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-2xl border border-stone-200/90 bg-stone-50/70 hover:bg-stone-50 transition flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-stone-900">
                            {i18n.language === 'kn-IN' ? item.cropKn : i18n.language === 'hi-IN' ? item.cropHi : item.crop}
                          </span>
                          <span className="text-[10px] text-stone-500 font-normal">({item.variety})</span>
                        </div>
                        <p className="text-[10px] text-stone-500">{item.mandi} • {item.district}</p>
                        <p className="text-[9px] text-stone-400">Date: {item.marketDate} • Source: {item.source}</p>
                      </div>
                      <div className="text-right whitespace-nowrap pl-2">
                        <span className="font-mono font-black text-kisan-green-800 text-sm">
                          ₹{item.modalPrice.toLocaleString('en-IN')}
                        </span>
                        <p className="text-[10px] text-stone-400 font-mono">Range: ₹{item.minPrice} - ₹{item.maxPrice}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-stone-400 text-center py-6">No matching crops found in APMC register.</p>
                )}
              </div>
            </div>

          </div>

          {/* Farm-Tailored Crop Guidance Section */}
          <div className="bg-white rounded-3xl border border-stone-200/90 p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-kisan-green-700" />
                <h3 className="font-bold text-stone-900 text-base">
                  {t('intelligence.seasonalAdvisory', 'Seasonal Crop Protection & Nutrient Strategy')}
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-stone-500">
                Tailored for {farmer?.farm?.farm_name || 'Main Farm'} ({farmer?.farm?.land_size || 3.5} {t('common.acres', 'acres')})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-stone-700">
              {advisories && advisories.length > 0 ? (
                advisories.map((adv, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-stone-900">{adv.title}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-200 text-stone-700">{adv.crop}</span>
                    </div>
                    <p className="text-stone-600 leading-relaxed">{adv.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-stone-400 text-center py-4">No specific advisories generated.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
