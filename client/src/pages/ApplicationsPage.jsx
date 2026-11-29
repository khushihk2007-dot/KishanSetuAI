import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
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
  FileCheck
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

export default function ApplicationsPage() {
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

  // Load applications
  const loadApps = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchApplications(farmer?.id);
      if (response?.success) {
        setApplications(response.data || []);
        if (response.counts) setCounts(response.counts);
      }
    } catch (err) {
      console.error('Failed to load applications:', err);
      setError(err.message || 'Unable to load applications from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps();
  }, [farmer?.id]);

  // Handle auto-draft initiation from scheme discovery link
  const handleCreateDraftFromParam = async () => {
    if (!schemeIdParam) return;
    setActionLoadingId('param-draft');
    try {
      await createApplicationDraft({
        farmerId: farmer?.id,
        schemeId: schemeIdParam,
        initialStatus: 'Draft',
        applicationData: {
          schemeName: schemeNameParam,
          applicantName: farmer?.full_name || 'Ramesh Patil',
          phone: farmer?.phone || '9876543210',
          state: farmer?.state || 'Karnataka',
          district: farmer?.district || 'Belagavi',
          landSizeAcres: farmer?.farm?.land_size || 3.5,
          irrigationType: farmer?.farm?.irrigation_type || 'Borewell & Sprinkler',
          crops: farmer?.farm?.crops || [],
          draftedVia: 'KisanSetu Voice Workflow',
        },
      });
      // Clear URL params
      setSearchParams({});
      await loadApps();
    } catch (err) {
      alert(`Draft creation error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Status transition handler
  const handleTransition = async (appId, newStatus) => {
    setActionLoadingId(appId);
    try {
      await updateApplicationStatus(appId, newStatus);
      await loadApps();
    } catch (err) {
      alert(`Status update failed: ${err.message}`);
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
            Draft in Progress
          </span>
        );
      case 'Awaiting Farmer Approval':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            <AlertCircle className="w-3 h-3 text-amber-600" />
            Awaiting Your Approval
          </span>
        );
      case 'Approved for Demo Submission':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
            <Check className="w-3 h-3 text-sky-600" />
            Approved for Demo Submission
          </span>
        );
      case 'Demo Submitted':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Demo Submitted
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
        title="Application Automation & Tracking"
        subtitle="Manage voice-drafted scheme applications, review transparent audit summaries, and track simulated reference numbers."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
            System A • Live Tracker
          </span>
        }
      />

      {/* Incoming Scheme Application Banner (from Schemes Page) */}
      {schemeIdParam && (
        <div className="bg-gradient-to-r from-kisan-green-700 to-kisan-green-800 text-white rounded-3xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in duration-200">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-kisan-amber-500 text-stone-900 text-xs font-extrabold uppercase">
                Initiate Application
              </span>
              <span className="text-xs text-kisan-green-200">Ready to Draft</span>
            </div>
            <h3 className="text-lg font-bold">
              {schemeNameParam ? decodeURIComponent(schemeNameParam) : 'Selected Government Scheme'}
            </h3>
            <p className="text-xs text-kisan-green-100 max-w-xl">
              Pre-fill application fields using your profile ({farmer?.full_name || 'Ramesh Patil'}, {farmer?.farm?.land_size || 3.5} acres in {farmer?.state || 'Karnataka'}).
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
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeSchemeForVoice) {
                  // already loaded
                } else if (schemeIdParam) {
                  fetchSchemeById(schemeIdParam).then(r => r?.data && setActiveSchemeForVoice(r.data));
                }
              }}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-kisan-amber-500 hover:bg-kisan-amber-400 text-stone-900 font-black text-xs shadow-sm transition"
            >
              <Mic className="w-4 h-4 text-stone-950" />
              <span>Start Guided Voice Application</span>
            </button>
          </div>
        </div>
      )}

      {/* Application Workflow Status Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Drafts</span>
          <p className="text-2xl font-black text-stone-800">{counts.drafts}</p>
          <p className="text-[11px] text-stone-400">In voice drafting workflow</p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Awaiting Approval</span>
          <p className="text-2xl font-black text-amber-700">{counts.awaitingApproval}</p>
          <p className="text-[11px] text-stone-400">Needs farmer verification</p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Ready for Demo</span>
          <p className="text-2xl font-black text-sky-700">{counts.approved}</p>
          <p className="text-[11px] text-stone-400">Approved by farmer</p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200/90 p-4 shadow-2xs space-y-1">
          <span className="text-xs font-semibold text-stone-500">Demo Submitted</span>
          <p className="text-2xl font-black text-emerald-700">{counts.demoSubmitted}</p>
          <p className="text-[11px] text-stone-400">Simulated submission complete</p>
        </div>
      </div>

      {/* Transparency Banner */}
      <div className="p-4 rounded-2xl bg-kisan-amber-50/80 border border-kisan-amber-200 text-xs text-stone-700 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-kisan-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold text-stone-900">Simulated Application Guardrail</p>
          <p className="text-stone-600 leading-relaxed">
            All applications prepared on this prototype generate genuine verifiable drafts with transparent <code className="font-mono text-stone-800 bg-stone-100 px-1 py-0.5 rounded font-bold">KS-SIM-</code> reference numbers. No real government credentials or passwords are ever requested.
          </p>
        </div>
      </div>

      {/* Refresh Button */}
      <div className="flex justify-end">
        <button
          onClick={loadApps}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Applications</span>
        </button>
      </div>

      {/* Loading state */}
      {loading && !applications.length && (
        <LoadingState message="Fetching application records from Supabase..." />
      )}

      {/* Empty State */}
      {!loading && applications.length === 0 && (
        <EmptyState
          icon={ClipboardList}
          title="No Applications Recorded Yet"
          description="Browse eligible government schemes and tap 'Apply via Voice' to automatically generate a verifiable draft with pre-filled farm parameters."
          action={
            <Link
              to="/schemes"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-xs transition"
            >
              <span>Explore Government Schemes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
          hint="System A — Complete Application Automation"
        />
      )}

      {/* Applications List */}
      {applications.length > 0 && (
        <div className="space-y-4">
          {applications.map((app) => {
            const scheme = app.government_schemes || {};
            const appData = app.application_data || {};
            const isActing = actionLoadingId === app.id;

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
                    <h3 className="text-base sm:text-lg font-bold text-stone-900 mt-1">
                      {scheme.scheme_name || 'Government Scheme Application'}
                    </h3>
                  </div>
                  <span className="text-[11px] text-stone-400">
                    Created: {new Date(app.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>

                {/* Body Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-stone-600 bg-stone-50/70 p-4 rounded-2xl border border-stone-200/60">
                  <div>
                    <span className="text-[11px] font-semibold text-stone-400 uppercase block">Applicant</span>
                    <span className="font-bold text-stone-800">{appData.applicantName || farmer?.full_name || 'Ramesh Patil'}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-stone-400 uppercase block">Land Acreage</span>
                    <span className="font-bold text-stone-800">{appData.landSizeAcres || farmer?.farm?.land_size || 3.5} Acres ({appData.irrigationType || 'Borewell'})</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-stone-400 uppercase block">Department</span>
                    <span className="font-bold text-stone-800">{scheme.department || 'Agriculture Department'}</span>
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
                    <span>View Application Summary</span>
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
                          <span>Resume Voice Flow</span>
                        </button>
                        <button
                          type="button"
                          disabled={isActing}
                          onClick={() => handleTransition(app.id, 'Awaiting Farmer Approval')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-2xs transition"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isActing ? 'Updating...' : 'Ready for Review'}</span>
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
                        <span>{isActing ? 'Approving...' : 'Approve for Demo Submission'}</span>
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
                        <span>{isActing ? 'Submitting...' : 'Simulate Portal Submission'}</span>
                      </button>
                    )}

                    {app.application_status === 'Demo Submitted' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Submission Recorded ({app.reference_number})</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Summary Modal */}
      {selectedAppModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl p-6 sm:p-7 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between border-b border-stone-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                  {selectedAppModal.reference_number}
                </span>
                <h3 className="text-lg font-bold text-stone-900 mt-1">
                  {selectedAppModal.government_schemes?.scheme_name || 'Scheme Application'}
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
                <h4 className="font-bold text-stone-800 uppercase tracking-wide text-[11px]">Application Parameters</h4>
                <div className="space-y-1 text-stone-700">
                  <p><strong>Applicant Name:</strong> {selectedAppModal.application_data?.applicantName || farmer?.full_name}</p>
                  <p><strong>State & District:</strong> {selectedAppModal.application_data?.district}, {selectedAppModal.application_data?.state}</p>
                  <p><strong>Cultivable Land:</strong> {selectedAppModal.application_data?.landSizeAcres} Acres</p>
                  <p><strong>Irrigation:</strong> {selectedAppModal.application_data?.irrigationType}</p>
                  <p><strong>Workflow Source:</strong> {selectedAppModal.application_data?.draftedVia || 'Voice Assistant'}</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-stone-700 space-y-1">
                <span className="font-bold text-amber-900 block text-[11px]">Guardrail Transparency</span>
                <p className="text-[11px] leading-relaxed text-stone-600">
                  This demo application status is strictly simulated within the KisanSetu prototype database. It demonstrates the complete farmer review, approval, and reference tracking workflow without interacting with external live portals.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAppModal(null)}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700"
              >
                Close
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
