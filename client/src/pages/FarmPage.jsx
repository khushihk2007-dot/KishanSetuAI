import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Tractor, 
  MapPin, 
  Layers, 
  Droplet, 
  Sprout, 
  Plus,
  Calendar,
  AlertCircle,
  Edit3,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Save,
  X
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { useFarmer } from '../context/FarmerContext.jsx';

export default function FarmPage() {
  const { t } = useTranslation();
  const { farmer, loading, loadDemoProfile, updateProfile } = useFarmer();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [farmName, setFarmName] = useState(farmer?.farm?.farm_name || 'Main Farm');
  const [location, setLocation] = useState(farmer?.farm?.location || 'Belagavi, Karnataka');
  const [landSize, setLandSize] = useState(farmer?.farm?.land_size || 3.5);
  const [irrigationType, setIrrigationType] = useState(farmer?.farm?.irrigation_type || 'Borewell & Sprinkler');

  const crops = Array.isArray(farmer?.farm?.crops) ? farmer.farm.crops : [
    { name: 'Sugarcane', season: 'Annual', variety: 'Co 86032' },
    { name: 'Maize', season: 'Kharif', variety: 'Hybrid 42' },
  ];

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        fullName: farmer?.full_name || 'Ramesh Patil',
        phone: farmer?.phone || '9876543210',
        state: farmer?.state || 'Karnataka',
        district: farmer?.district || 'Belagavi',
        farmName,
        location,
        landSize: Number(landSize),
        irrigationType,
        crops,
      });
      setIsEditing(false);
    } catch (err) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={Tractor}
        title={t('farm.title', 'Farm Profile & Land Records')}
        subtitle={t('farm.subtitle', 'Keep your land parcel boundaries, soil types, irrigation sources, and active crop varieties up to date.')}
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-amber-100 text-kisan-amber-800 border border-kisan-amber-200">
            {t('farm.badge', 'System B • Live Profile')}
          </span>
        }
      />

      {/* Farmer Summary Banner */}
      <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-kisan-green-100 border border-kisan-green-200 flex items-center justify-center text-kisan-green-800 font-black text-xl shadow-2xs">
            {farmer?.full_name ? farmer.full_name[0] : 'K'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-stone-900">{farmer?.full_name || t('nav.farmerProfile', 'Farmer Member')}</h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-600">
                {t('common.verified', 'Aadhaar e-KYC Verified')}
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              📞 +91 {farmer?.phone || '9876543210'} • 📍 {farmer?.district || 'Belagavi'}, {farmer?.state || 'Karnataka'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-50 transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditing ? t('common.cancel', 'Cancel') : t('common.edit', 'Edit Farm Details')}</span>
          </button>
          <button
            type="button"
            onClick={loadDemoProfile}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition"
            title="Reload Demo Profile"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t('common.refresh', 'Reset Demo')}</span>
          </button>
        </div>
      </div>

      {/* Edit Form Modal/Drawer */}
      {isEditing && (
        <form onSubmit={handleSave} className="bg-white rounded-3xl border border-kisan-green-300 p-6 shadow-sm space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="font-bold text-stone-900 text-sm">{t('farm.farmDetails', 'Update Primary Farm Attributes')}</h3>
            <button type="button" onClick={() => setIsEditing(false)} className="text-stone-400 hover:text-stone-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-stone-700 mb-1">{t('farm.farmName', 'Farm Name')}</label>
              <input
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">{t('farm.location', 'Land Location')}</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">{t('farm.landSize', 'Total Acreage (Acres)')}</label>
              <input
                type="number"
                step="0.1"
                value={landSize}
                onChange={(e) => setLandSize(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
              />
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">{t('farm.irrigationType', 'Irrigation System')}</label>
              <input
                type="text"
                value={irrigationType}
                onChange={(e) => setIrrigationType(e.target.value)}
                placeholder="e.g. Borewell & Drip"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-600"
            >
              {t('common.cancel', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-kisan-green-700 text-white font-bold text-xs hover:bg-kisan-green-800 transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? t('common.saving', 'Saving...') : t('common.save', 'Save to Supabase')}</span>
            </button>
          </div>
        </form>
      )}

      {/* Grid: Farm Parcels Section & Crop Cycles Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Section 1: Land Parcel Details */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-kisan-green-700" />
              <h3 className="font-bold text-stone-900 text-base">{t('farm.farmDetails', 'Registered Land Parcel')}</h3>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              1 {t('common.verified', 'Active Parcel')}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-800">{farmer?.farm?.farm_name || 'Main Farm'}</span>
              <span className="text-xs font-black text-kisan-green-800 bg-kisan-green-100 px-2 py-0.5 rounded">
                {farmer?.farm?.land_size || 3.5} {farmer?.farm?.land_unit || t('common.acres', 'acres')}
              </span>
            </div>
            <div className="text-xs text-stone-600 space-y-1">
              <p>📍 <strong>{t('farm.location', 'Location')}:</strong> {farmer?.farm?.location || 'Belagavi, Karnataka'}</p>
              <p>💧 <strong>{t('farm.irrigationType', 'Irrigation')}:</strong> {farmer?.farm?.irrigation_type || 'Borewell & Sprinkler'}</p>
              <p>📜 <strong>{t('farm.soilHealth', 'Status')}:</strong> {t('schemes.eligibleMatch', 'Cultivable Agricultural Land')}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-kisan-green-50/60 border border-kisan-green-200 text-xs text-kisan-green-900 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-kisan-green-700 shrink-0 mt-0.5" />
            <p>
              {t('schemes.noticeDesc', 'Landholding size meets small & marginal farmer criteria (< 5 acres), qualifying for maximum PMKSY irrigation subsidies.')}
            </p>
          </div>
        </div>

        {/* Section 2: Active Crops */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <Sprout className="w-4 h-4 text-kisan-green-700" />
              <h3 className="font-bold text-stone-900 text-base">{t('farm.activeCrops', 'Cultivated Crops')}</h3>
            </div>
            <span className="text-xs font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded">
              {crops.length} {t('intelligence.crop', 'Notified Crops')}
            </span>
          </div>

          <div className="space-y-2.5">
            {crops.map((crop, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl border border-stone-200 bg-white hover:border-kisan-green-300 transition flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-stone-900">{crop.name}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                      {crop.season || 'Current Season'}
                    </span>
                  </div>
                  {crop.variety && (
                    <p className="text-xs text-stone-500">Variety: {crop.variety}</p>
                  )}
                </div>
                <span className="text-[11px] font-bold text-kisan-green-700 bg-kisan-green-50 px-2 py-1 rounded-lg">
                  PMFBY Covered
                </span>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-500 flex items-start gap-2">
            <Calendar className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
            <p>
              {t('intelligence.seasonalAdvisory', 'Crop sowing dates and area coverage are referenced when computing inputs in the voice financial ledger.')}
            </p>
          </div>
        </div>

      </div>

      {/* Integration Notice */}
      <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs text-stone-600 flex items-start gap-2.5">
        <Droplet className="w-4 h-4 text-kisan-green-700 shrink-0 mt-0.5" />
        <p>
          <strong>{t('common.systemA', 'Single Shared Database Record')}:</strong> {t('farm.profileSavedSuccess', 'Changes saved to this farm parcel update Supabase in real-time and dynamically affect your eligibility in the Government Scheme Discovery catalog.')}
        </p>
      </div>
    </div>
  );
}
