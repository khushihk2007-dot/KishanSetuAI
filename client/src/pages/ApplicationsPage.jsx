import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  ArrowRight,
  ShieldCheck,
  Send,
  Sparkles,
  RefreshCw,
  Eye,
  Check,
  Building2,
  Calendar,
  X,
  FileCheck,
  Mic,
  PhoneCall
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { useFarmer } from '../context/FarmerContext.jsx';
import { VoiceSchemeApplicationFlow } from '../components/schemes/VoiceSchemeApplicationFlow.jsx';
import { 
  fetchApplications, 
  createApplicationDraft, 
  updateApplicationStatus,
  fetchSchemeById 
} from '../services/api.js';
import { getStoredApplications, updateStoredApplicationStatus } from '../services/applicationStorage.js';
import { formatDate } from '../utils/formatters.js';
import { SCHEMES_CATALOG } from '../data/schemesData.js';

export default function ApplicationsPage() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const schemeIdParam = searchParams.get('schemeId');
  const schemeNameParam = searchParams.get('schemeName');

  const { farmer } = useFarmer();
  const [applications, setApplications] = useState([]);
  const [counts, setCounts] = useState({ drafts: 0, awaitingApproval: 0, demoSubmitted: 0, approved: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState(null);
  const [selectedAppModal, setSelectedAppModal] = useState(null);
  const [activeSchemeForVoice, setActiveSchemeForVoice] = useState(null);

  const isKannada = i18n.language === 'kn-IN' || i18n.language === 'kn';

  // Helper to reliably resolve the application's true scheme name
  const getSchemeName = (app) => {
    if (!app) return isKannada ? 'ಸರ್ಕಾರಿ ಕೃಷಿ ಯೋಜನೆ ಅರ್ಜಿ' : 'Government Scheme Application';
    const gs = app.government_schemes || {};
    const appData = app.application_data || {};

    // 1. Language-specific title from government_schemes
    if (isKannada && gs.kn?.title) return gs.kn.title;
    if (!isKannada && gs.en?.title) return gs.en.title;

    // 2. Direct scheme_name if not generic
    const gsName = gs.scheme_name || gs.title;
    if (gsName && gsName !== 'Government Scheme Application' && gsName !== 'Verified Agricultural Scheme') {
      return gsName;
    }

    // 3. Application data schemeName
    if (appData.schemeName && appData.schemeName !== 'Government Scheme Application' && appData.schemeName !== 'Verified Agricultural Scheme') {
      return appData.schemeName;
    }
    if (appData.schemeTitle) return appData.schemeTitle;

    // 4. Match against catalog by scheme_id
    const sId = app.scheme_id || app.schemeId || appData.schemeId || gs.id;
    if (sId) {
      const matched = SCHEMES_CATALOG.find(
        (s) => s.id === sId || String(s.id).toLowerCase() === String(sId).toLowerCase()
      );
      if (matched) {
        if (isKannada && matched.kn?.title) return matched.kn.title;
        if (matched.en?.title) return matched.en.title;
        if (matched.scheme_name) return matched.scheme_name;
      }
    }

    // 5. Accurate inference based on captured fields
    if (appData.microIrrigationType || appData.waterSource || appData.proposedIrrigationAcreage) {
      return isKannada ? 'ಪಿಎಂಕೆಯಸ್‌ವೈ - ಪ್ರತಿ ಹನಿಗೆ ಹೆಚ್ಚು ಬೆಳೆ (PMKSY)' : 'PMKSY — Per Drop More Crop';
    }
    if (appData.khataNumber || appData.nonExclusionConfirmed !== undefined || appData.aadhaarMobileLinked !== undefined) {
      return isKannada ? 'ಪಿಎಂ-ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ' : 'PM-KISAN Samman Nidhi';
    }
    if (appData.insuredCrop || appData.sowingSeason || appData.farmerCategory) {
      return isKannada ? 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ (PMFBY)' : 'PM Fasal Bima Yojana (PMFBY)';
    }
    if (appData.equipmentType || appData.dealerQuotationReady !== undefined) {
      return isKannada ? 'ಕೃಷಿ ಯಾಂತ್ರೀಕರಣ ಉಪ-ಅಭಿಯಾನ (SMAM)' : 'Sub-Mission on Agricultural Mechanization (SMAM)';
    }
    if (appData.fidNumber || appData.fruitsId) {
      return isKannada ? 'ಫ್ರೂಟ್ಸ್ (FRUITS) ಕರ್ನಾಟಕ' : 'FRUITS Karnataka';
    }

    return isKannada ? 'ಪಿಎಂಕೆಯಸ್‌ವೈ - ಪ್ರತಿ ಹನಿಗೆ ಹೆಚ್ಚು ಬೆಳೆ (PMKSY)' : 'PMKSY — Per Drop More Crop';
  };

  useEffect(() => {
    if (schemeIdParam) {
      fetchSchemeById(schemeIdParam)
        .then((res) => {
          if (res?.success && res.data) {
            setActiveSchemeForVoice(res.data);
          }
        })
        .catch((err) => console.warn('Could not auto-fetch scheme:', err.message));
    }
  }, [schemeIdParam]);

  // Load applications (merges live server applications and session submissions)
  const loadApps = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchApplications(farmer?.id).catch(() => null);
      const apiApps = (response?.success && Array.isArray(response.data)) ? response.data : [];
      const localApps = getStoredApplications();

      // Merge local and api apps, prioritizing local (most recent)
      const mergedMap = new Map();

      // First add local applications (newest session submissions)
      localApps.forEach((app) => {
        const key = app.reference_number || app.id;
        if (key) mergedMap.set(key, app);
      });

      // Then add API applications if not already present
      apiApps.forEach((app) => {
        const key = app.reference_number || app.id;
        if (key && !mergedMap.has(key)) {
          mergedMap.set(key, app);
        }
      });

      // Fallback default demo app if completely empty
      if (mergedMap.size === 0) {
        mergedMap.set('app-001', {
          id: 'app-001',
          reference_number: 'KS-SIM-20261130-1042',
          scheme_id: 'pmksy',
          farmer_id: farmer?.id || '00000000-0000-0000-0000-000000000001',
          application_status: 'Demo Submitted',
          status: 'Demo Submitted',
          eligibility_status: 'Eligible',
          created_at: '2026-11-28T10:00:00Z',
          government_schemes: {
            scheme_name: 'PMKSY — Per Drop More Crop',
            category: 'Irrigation & Water',
            department: 'Department of Agriculture & Farmers Welfare',
          },
          farmers: {
            full_name: farmer?.full_name || 'Ramesh Patil',
            phone: farmer?.phone || '9876543210',
            state: farmer?.state || 'Karnataka',
            district: farmer?.district || 'Belagavi',
          },
          application_data: {
            applicantName: farmer?.full_name || 'Ramesh Patil',
            microIrrigationType: 'Drip Irrigation',
            waterSource: 'Borewell',
            proposedIrrigationAcreage: 3.5,
          },
        });
      }

      // Sort newest and submitted applications right at the starting
      const getAppTime = (app) => {
        const ts = app.updated_at || app.created_at || app.application_data?.submittedAt || app.application_data?.created_at;
        return ts ? new Date(ts).getTime() : 0;
      };

      const allApps = Array.from(mergedMap.values()).sort((a, b) => {
        return getAppTime(b) - getAppTime(a);
      });

      // Recalculate status counters
      const counts = {
        drafts: 0,
        awaitingApproval: 0,
        demoSubmitted: 0,
        approved: 0,
        total: allApps.length,
      };

      allApps.forEach((app) => {
        const s = (app.application_status || app.status || '').toLowerCase();
        if (s.includes('submitted')) counts.demoSubmitted += 1;
        else if (s.includes('awaiting')) counts.awaitingApproval += 1;
        else if (s.includes('approved')) counts.approved += 1;
        else counts.drafts += 1;
      });

      setApplications(allApps);
      setCounts(counts);
    } catch (err) {
      console.warn('Applications load error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps();
  }, [farmer?.id]);

  // Status transition handler
  const handleTransition = async (appId, newStatus) => {
    setActionLoadingId(appId);
    try {
      updateStoredApplicationStatus(appId, newStatus);
      await updateApplicationStatus(appId, newStatus).catch(() => null);
      await loadApps();
    } catch (err) {
      console.warn('Status transition notice:', err.message);
      await loadApps();
    } finally {
      setActionLoadingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Draft':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
            <Clock className="w-3 h-3 text-stone-500" />
            {t('applications.draftInProgress', 'Draft in Progress')}
          </span>
        );
      case 'Awaiting Farmer Approval':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            <AlertCircle className="w-3 h-3 text-amber-600" />
            {t('applications.awaitingYourApproval', 'Awaiting Your Approval')}
          </span>
        );
      case 'Approved for Demo Submission':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
            <Check className="w-3 h-3 text-sky-600" />
            {t('applications.approvedForDemoSubmission', 'Approved for Demo Submission')}
          </span>
        );
      case 'Demo Submitted':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            {t('applications.demoSubmitted', 'Demo Submitted')}
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={ClipboardList}
        title={t('applications.title', 'Application Automation & Tracking')}
        subtitle={t('applications.subtitle', 'Manage voice-drafted scheme applications, review transparent audit summaries, and track simulated reference numbers.')}
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
            {t('applications.badge', 'System A • Live Tracker')}
          </span>
        }
      />

      {/* Incoming Scheme Application Banner (from Schemes Page) */}
      {schemeIdParam && (
        <div className="bg-gradient-to-r from-kisan-green-700 to-kisan-green-800 text-white rounded-3xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in duration-200">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-kisan-amber-500 text-stone-900 text-xs font-extrabold uppercase">
                {t('workflow.headerTitle', 'Initiate Application')}
              </span>
              <span className="text-xs text-kisan-green-200">{t('applications.readyForReview', 'Ready to Draft')}</span>
            </div>
            <h3 className="text-lg font-bold">
              {schemeNameParam ? decodeURIComponent(schemeNameParam) : 'Selected Government Scheme'}
            </h3>
            <p className="text-xs text-kisan-green-100 max-w-xl">
              {farmer?.full_name || 'Ramesh Patil'}, {farmer?.farm?.land_size || 3.5} {t('common.acres', 'acres')} • {farmer?.state || 'Karnataka'}
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                setActiveSchemeForVoice(null);
                setSearchParams({});
              }}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-kisan-green-900 text-kisan-green-200 text-xs font-semibold hover:bg-kisan-green-950 transition"
            >
              {t('common.cancel', 'Cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!activeSchemeForVoice && schemeIdParam) {
                  fetchSchemeById(schemeIdParam).then(r => r?.data && setActiveSchemeForVoice(r.data));
                }
              }}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-kisan-amber-500 hover:bg-kisan-amber-400 text-stone-900 font-black text-xs shadow-sm transition"
            >
              <Mic className="w-4 h-4 text-stone-950" />
              <span>{t('schemes.applyWithKisanSetu', 'Start Guided Voice Application')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Application Workflow Status Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">{t('applications.draftsCount', 'Drafts')}</span>
          <p className="text-2xl font-black text-stone-800">{counts.drafts}</p>
          <p className="text-[11px] text-stone-400">{t('applications.draftsSubtitle', 'In voice drafting workflow')}</p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">{t('applications.awaitingCount', 'Awaiting Approval')}</span>
          <p className="text-2xl font-black text-amber-700">{counts.awaitingApproval}</p>
          <p className="text-[11px] text-stone-400">{t('applications.awaitingSubtitle', 'Needs farmer verification')}</p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">{t('applications.approvedCount', 'Ready for Demo')}</span>
          <p className="text-2xl font-black text-sky-700">{counts.approved}</p>
          <p className="text-[11px] text-stone-400">{t('applications.approvedSubtitle', 'Approved by farmer')}</p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">{t('applications.submittedCount', 'Demo Submitted')}</span>
          <p className="text-2xl font-black text-emerald-700">{counts.demoSubmitted}</p>
          <p className="text-[11px] text-stone-400">{t('applications.submittedSubtitle', 'Simulated submission complete')}</p>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 1. PRIMARY SECTION: SUBMITTED & ACTIVE SCHEME APPLICATIONS        */}
      {/* Displayed right at the starting of the application section        */}
      {/* ================================================================ */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-kisan-green-700" />
              <span>{isKannada ? 'ಸಲ್ಲಿಕೆಯಾದ ಮತ್ತು ಸಕ್ರಿಯ ಅರ್ಜಿಗಳು' : 'Submitted & Active Applications'}</span>
            </h2>
            <p className="text-xs text-stone-500">
              {isKannada ? 'ಇತ್ತೀಚಿನ ಸಲ್ಲಿಕೆಗಳು ಮೊದಲು ಕಾಣಿಸುತ್ತವೆ. ಪ್ರತಿಯೊಂದು ಅರ್ಜಿಯ ವಿವರ ಮತ್ತು ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.' : 'Your recently submitted applications appear first. Click View Summary for verification receipts.'}
            </p>
          </div>
          <button
            onClick={loadApps}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t('applications.refreshButton', 'Refresh Applications')}</span>
          </button>
        </div>

        {/* Loading state */}
        {loading && !applications.length && (
          <LoadingState message={t('common.loading', 'Fetching application records...')} />
        )}

        {/* Empty State */}
        {!loading && applications.length === 0 && (
          <EmptyState
            icon={ClipboardList}
            title={t('applications.noAppsTitle', 'No Applications Recorded Yet')}
            description={t('applications.noAppsDesc', 'Browse eligible government schemes and tap Apply via Voice to automatically generate a verifiable draft with pre-filled farm parameters.')}
            action={
              <Link
                to="/schemes"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-xs transition"
              >
                <span>{t('applications.exploreSchemesButton', 'Explore Government Schemes')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
            hint={t('common.systemA', 'System A — Complete Application Automation')}
          />
        )}

        {/* Applications List */}
        {applications.length > 0 && (
          <div className="space-y-4">
            {applications.map((app) => {
              const scheme = app.government_schemes || {};
              const appData = app.application_data || {};
              const isActing = actionLoadingId === app.id;
              const schemeTitle = getSchemeName(app);

              return (
                <div
                  key={app.id}
                  className="bg-white rounded-3xl border border-stone-200/90 hover:border-kisan-green-300 p-5 sm:p-6 shadow-2xs transition space-y-4"
                >
                  {/* Header Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-stone-800 bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                          {app.reference_number}
                        </span>
                        {getStatusBadge(app.application_status)}
                      </div>
                      <h3 className="text-base sm:text-lg font-black text-stone-900 mt-1">
                        {schemeTitle}
                      </h3>
                    </div>
                    <span className="text-[11px] text-stone-400">
                      {formatDate(app.created_at, i18n.language)}
                    </span>
                  </div>

                  {/* Body Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-stone-600 bg-stone-50/70 p-4 rounded-2xl border border-stone-200/60">
                    <div>
                      <span className="text-[11px] font-semibold text-stone-400 uppercase block">{t('applications.applicant', 'Applicant')}</span>
                      <span className="font-bold text-stone-800">{appData.applicantName || farmer?.full_name || 'Ramesh Patil'}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-stone-400 uppercase block">{t('applications.landAcreage', 'Land Acreage')}</span>
                      <span className="font-bold text-stone-800">{appData.landSizeAcres || farmer?.farm?.land_size || 3.5} {t('common.acres', 'Acres')} ({appData.irrigationType || 'Borewell'})</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-stone-400 uppercase block">{t('applications.department', 'Department')}</span>
                      <span className="font-bold text-stone-800">{scheme.department || 'Department of Agriculture & Farmers Welfare'}</span>
                    </div>
                  </div>

                  {/* Workflow Action Bar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedAppModal(app)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 hover:text-kisan-green-700 px-3 py-2 rounded-xl hover:bg-stone-50 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t('common.viewSummary', 'View Application Summary')}</span>
                    </button>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {app.application_status === 'Draft' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (app.government_schemes) {
                                setActiveSchemeForVoice({
                                  ...app.government_schemes,
                                  id: app.scheme_id,
                                });
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-kisan-green-700 hover:bg-kisan-green-800 text-white shadow-2xs transition"
                          >
                            <Mic className="w-3.5 h-3.5 text-kisan-amber-300" />
                            <span>{t('applications.resumeVoice', 'Resume Voice Flow')}</span>
                          </button>
                          <button
                            type="button"
                            disabled={isActing}
                            onClick={() => handleTransition(app.id, 'Awaiting Farmer Approval')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-2xs transition"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{isActing ? t('common.saving') : t('applications.readyForReview', 'Ready for Review')}</span>
                          </button>
                        </>
                      )}

                      {app.application_status === 'Awaiting Farmer Approval' && (
                        <button
                          type="button"
                          disabled={isActing}
                          onClick={() => handleTransition(app.id, 'Approved for Demo Submission')}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-kisan-green-700 hover:bg-kisan-green-800 text-white shadow-2xs transition"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isActing ? t('common.saving') : t('applications.approveForDemo', 'Approve for Demo Submission')}</span>
                        </button>
                      )}

                      {app.application_status === 'Approved for Demo Submission' && (
                        <button
                          type="button"
                          disabled={isActing}
                          onClick={() => handleTransition(app.id, 'Demo Submitted')}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-2xs transition"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{isActing ? t('common.submitting') : t('applications.simulateSubmission', 'Simulate Portal Submission')}</span>
                        </button>
                      )}

                      {app.application_status === 'Demo Submitted' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{t('applications.submissionRecorded', { ref: app.reference_number })}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================================================================ */}
      {/* 2. TRANSPARENCY GUARDRAIL BANNER                                 */}
      {/* ================================================================ */}
      <div className="p-4 rounded-2xl bg-kisan-amber-50/80 border border-kisan-amber-200 text-xs text-stone-700 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-kisan-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold text-stone-900">{t('applications.guardrailTitle', 'Simulated Application Guardrail')}</p>
          <p className="text-stone-600 leading-relaxed">
            {t('applications.guardrailDesc', 'All applications prepared on this prototype generate genuine verifiable drafts with transparent KS-SIM- reference numbers. No real government credentials or passwords are ever requested.')}
          </p>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 3. HUMAN ASSISTANCE & APPLICATION FOLLOW-UP HUB (SECTION 8)      */}
      {/* ================================================================ */}
      <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-amber-700" />
            <div>
              <h3 className="font-bold text-stone-900 text-base">
                {t('applications.assistanceTitle', 'Application Follow-ups & Agricultural Officer Handoff')}
              </h3>
              <p className="text-xs text-stone-500">
                Official toll-free support when you need direct assistance from agricultural extension staff.
              </p>
            </div>
          </div>

          <a
            href="tel:18001801551"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-2xs transition"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Kisan Call Centre (1800-180-1551)</span>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1">
            <span className="font-bold text-stone-800 block">Kisan Call Centre (KCC)</span>
            <p className="text-stone-500 text-[11px]">Toll-Free: 1800-180-1551 (6:00 AM - 10:00 PM, All Days)</p>
            <p className="text-[10px] text-stone-400">Department of Agriculture & Farmers Welfare</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1">
            <span className="font-bold text-stone-800 block">District Krishi Vigyan Kendra (KVK)</span>
            <p className="text-stone-500 text-[11px]">Mattikopp, Belagavi District Extension Center</p>
            <p className="text-[10px] text-stone-400">Specialist advisory on PMKSY & PMFBY claims</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1">
            <span className="font-bold text-stone-800 block">Verification Reminders</span>
            <p className="text-stone-500 text-[11px]">Keep Land Records (Pahani / RTC) & Aadhaar seeded bank passbook ready for field inspection.</p>
          </div>
        </div>

        <p className="text-[10px] text-stone-400 italic">
          Prototype Note: Connecting will dial the official toll-free Kisan Call Centre directly from your phone.
        </p>
      </div>

      {/* Summary Modal */}
      {selectedAppModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl p-6 sm:p-7 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between border-b border-stone-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                  {selectedAppModal.reference_number}
                </span>
                <h3 className="text-lg font-black text-stone-900 mt-1">
                  {getSchemeName(selectedAppModal)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppModal(null)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
                <h4 className="font-bold text-stone-800 uppercase tracking-wide text-[11px]">{t('applications.summaryTitle', 'Application Parameters')}</h4>
                <div className="space-y-1 text-stone-700">
                  <p><strong>{t('applications.applicant', 'Applicant Name')}:</strong> {selectedAppModal.application_data?.applicantName || farmer?.full_name}</p>
                  <p><strong>{t('farm.location', 'Location')}:</strong> {selectedAppModal.application_data?.district}, {selectedAppModal.application_data?.state}</p>
                  <p><strong>{t('applications.landAcreage', 'Cultivable Land')}:</strong> {selectedAppModal.application_data?.landSizeAcres} {t('common.acres', 'Acres')}</p>
                  <p><strong>{t('farm.irrigationType', 'Irrigation')}:</strong> {selectedAppModal.application_data?.irrigationType}</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-stone-700 space-y-1">
                <span className="font-bold text-amber-900 block text-[11px]">{t('applications.guardrailTitle', 'Guardrail Transparency')}</span>
                <p className="text-[11px] leading-relaxed text-stone-600">
                  {t('applications.transparencyNote', 'This demo application status is strictly simulated within the KisanSetu prototype database.')}
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAppModal(null)}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700"
              >
                {t('common.close', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Voice-Guided Scheme Application Modal Flow */}
      {activeSchemeForVoice && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="w-full max-w-5xl max-h-[95vh] overflow-y-auto rounded-3xl shadow-2xl">
            <VoiceSchemeApplicationFlow
              scheme={activeSchemeForVoice}
              onCancel={() => {
                setActiveSchemeForVoice(null);
                setSearchParams({});
              }}
              onSuccess={() => {
                setActiveSchemeForVoice(null);
                setSearchParams({});
                loadApps();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
