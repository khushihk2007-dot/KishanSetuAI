import { supabase, isConfigured } from '../config/supabase.js';

/**
 * Helper to generate transparent simulated reference number
 * format: KS-SIM-YYYYMMDD-XXXX
 */
function generateReferenceNumber() {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `KS-SIM-${dateStr}-${rand}`;
}

let MEMORY_APPLICATIONS = [
  {
    id: 'app-001',
    reference_number: 'KS-SIM-20261130-1042',
    scheme_id: '11111111-1111-1111-1111-111111111111',
    farmer_id: '00000000-0000-0000-0000-000000000001',
    application_status: 'Demo Submitted',
    status: 'Demo Submitted',
    eligibility_status: 'Eligible',
    created_at: '2026-11-28T10:00:00Z',
    government_schemes: {
      scheme_name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
      category: 'Direct Income Support',
      department: 'Department of Agriculture & Farmers Welfare',
    },
    farmers: {
      full_name: 'Ramesh Patil',
      phone: '9876543210',
      state: 'Karnataka',
      district: 'Belagavi',
    },
    application_data: {
      applicantName: 'Ramesh Patil',
      phone: '9876543210',
      district: 'Belagavi',
      state: 'Karnataka',
      landSurveyNumber: 'RTC-241/B',
      bankAccountNumber: '91823746192',
      exclusionConfirmed: 'Yes',
    },
  },
];

/**
 * GET /api/applications
 * Returns applications for the given farmer or all recent applications
 */
export async function getApplications(req, res, next) {
  try {
    if (!isConfigured || !supabase) {
      const counts = {
        drafts: 0,
        awaitingApproval: 0,
        demoSubmitted: 0,
        approved: 0,
        total: MEMORY_APPLICATIONS.length,
      };

      MEMORY_APPLICATIONS.forEach((app) => {
        const s = (app.application_status || app.status || '').toLowerCase();
        if (s.includes('submitted')) counts.demoSubmitted += 1;
        else if (s.includes('awaiting')) counts.awaitingApproval += 1;
        else if (s.includes('approved')) counts.approved += 1;
        else counts.drafts += 1;
      });

      return res.json({
        success: true,
        count: MEMORY_APPLICATIONS.length,
        counts,
        data: MEMORY_APPLICATIONS,
      });
    }

    const { farmer_id } = req.query;

    let query = supabase
      .from('applications')
      .select('*, government_schemes(scheme_name, category, department, benefits, required_documents), farmers(full_name, phone, state, district)')
      .order('created_at', { ascending: false });

    if (farmer_id) {
      query = query.eq('farmer_id', farmer_id);
    }

    const { data: applications, error } = await query;

    if (error) {
      throw error;
    }

    // Calculate status breakdown counters
    const counts = {
      drafts: 0,
      awaitingApproval: 0,
      demoSubmitted: 0,
      approved: 0,
      total: (applications || []).length,
    };

    (applications || []).forEach((app) => {
      const status = app.application_status;
      if (status === 'Draft') counts.drafts += 1;
      else if (status === 'Awaiting Farmer Approval') counts.awaitingApproval += 1;
      else if (status === 'Demo Submitted') counts.demoSubmitted += 1;
      else if (status === 'Approved for Demo Submission') counts.approved += 1;
    });

    res.json({
      success: true,
      counts,
      data: applications || [],
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/applications
 * Initiates a new application draft for a scheme
 */
export async function createApplicationDraft(req, res, next) {
  try {
    let { farmerId, schemeId, applicationData = {}, initialStatus = 'Draft' } = req.body;

    if (!isConfigured || !supabase) {
      const refNumber = generateReferenceNumber();
      const newApp = {
        id: `app-${Date.now()}`,
        reference_number: refNumber,
        scheme_id: schemeId || 'custom-scheme',
        farmer_id: farmerId || '00000000-0000-0000-0000-000000000001',
        application_status: initialStatus,
        status: initialStatus,
        application_data: applicationData,
        government_schemes: {
          scheme_name: applicationData.schemeName || 'Agricultural Scheme',
          category: applicationData.category || 'Direct Benefit',
          department: 'Department of Agriculture & Farmers Welfare',
        },
        farmers: {
          full_name: applicationData.farmerName || 'Ramesh Patil',
          phone: applicationData.phone || '9876543210',
          state: applicationData.state || 'Karnataka',
          district: applicationData.district || 'Belagavi',
        },
        created_at: new Date().toISOString(),
      };
      MEMORY_APPLICATIONS.unshift(newApp);
      return res.json({
        success: true,
        data: newApp,
      });
    }

    if (!schemeId) {
      return res.status(400).json({
        success: false,
        error: { message: 'schemeId is required to start an application draft.' },
      });
    }

    // If farmerId not provided, look up the latest registered farmer
    if (!farmerId) {
      const { data: latestFarmer } = await supabase
        .from('farmers')
        .select('id, full_name, state, district, farms(*)')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestFarmer) {
        farmerId = latestFarmer.id;
        // Pre-fill application data from farmer profile if not provided
        if (Object.keys(applicationData).length === 0) {
          const farm = latestFarmer.farms?.[0] || {};
          applicationData = {
            applicantName: latestFarmer.full_name,
            state: latestFarmer.state,
            district: latestFarmer.district,
            landSizeAcres: farm.land_size || 3.5,
            irrigationType: farm.irrigation_type || 'Borewell',
            cropsCultivated: farm.crops || [],
            draftedVia: 'KisanSetu Voice Assistant',
          };
        }
      } else {
        return res.status(400).json({
          success: false,
          error: { message: 'No registered farmer found. Please register or seed demo farmer first.' },
        });
      }
    }

    const referenceNumber = generateReferenceNumber();

    const { data: application, error } = await supabase
      .from('applications')
      .insert({
        farmer_id: farmerId,
        scheme_id: schemeId,
        application_data: applicationData,
        application_status: initialStatus,
        reference_number: referenceNumber,
      })
      .select('*, government_schemes(scheme_name, category, department)')
      .single();

    if (error) {
      throw error;
    }

    res.status(201).json({
      success: true,
      message: 'Scheme application draft created successfully.',
      data: application,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/applications/:id/status
 * Updates application status (e.g. farmer approval, demo submission)
 */
export async function updateApplicationStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, additionalData } = req.body;

    if (!isConfigured || !supabase) {
      const target = MEMORY_APPLICATIONS.find(a => a.id === id || a.reference_number === id);
      if (target) {
        target.application_status = status;
        target.status = status;
        target.updated_at = new Date().toISOString();
        if (additionalData) {
          target.application_data = {
            ...(target.application_data || {}),
            ...additionalData,
          };
        }
      }
      return res.json({
        success: true,
        message: `Application status transitioned to '${status}'.`,
        data: target || {
          id,
          application_status: status,
          updated_at: new Date().toISOString(),
        },
      });
    }

    const allowedStatuses = [
      'Draft',
      'Awaiting Farmer Approval',
      'Approved for Demo Submission',
      'Demo Submitted',
      'Rejected',
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: { message: `Invalid status '${status}'. Must be one of: ${allowedStatuses.join(', ')}` },
      });
    }

    // Fetch existing application
    const { data: existing, error: fetchErr } = await supabase
      .from('applications')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !existing) {
      return res.status(404).json({
        success: false,
        error: { message: `Application '${id}' not found.` },
      });
    }

    const updatedData = {
      ...(existing.application_data || {}),
      ...(additionalData || {}),
      lastStatusChange: new Date().toISOString(),
    };

    const { data: updated, error: updateErr } = await supabase
      .from('applications')
      .update({
        application_status: status,
        application_data: updatedData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*, government_schemes(scheme_name, category, department)')
      .single();

    if (updateErr) {
      throw updateErr;
    }

    res.json({
      success: true,
      message: `Application status transitioned to '${status}'.`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/applications/save
 * Creates or updates an application draft with live collected JSON
 */
export async function saveOrUpdateDraft(req, res, next) {
  try {
    const { id, farmerId, schemeId, applicationData = {}, status = 'Draft' } = req.body;

    if (!isConfigured || !supabase) {
      const refNumber = generateReferenceNumber();
      return res.json({
        success: true,
        message: 'Draft application updated successfully (simulated mode).',
        data: {
          id: id || `app-${Date.now()}`,
          reference_number: refNumber,
          application_status: status,
          application_data: applicationData,
          updated_at: new Date().toISOString(),
        },
      });
    }

    if (id) {
      // Update existing application
      const { data: updated, error } = await supabase
        .from('applications')
        .update({
          application_data: applicationData,
          application_status: status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select('*, government_schemes(scheme_name, category, department)')
        .single();

      if (error) throw error;

      return res.json({
        success: true,
        message: 'Draft application updated successfully.',
        data: updated,
      });
    }

    // Otherwise create new draft
    return createApplicationDraft(req, res, next);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/applications/submit-demo
 * Submits an application for demonstration purposes with transparent disclaimer
 */
export async function submitDemoApplication(req, res, next) {
  try {
    let { id, farmerId, schemeId, scheme, applicationData = {} } = req.body;

    if (!isConfigured || !supabase) {
      const now = new Date().toISOString();
      const refNumber = generateReferenceNumber();
      const schemeTitle = scheme?.scheme_name || scheme?.en?.title || applicationData.schemeName || 'PMKSY — Per Drop More Crop';
      const schemeCategory = scheme?.category || applicationData.category || 'Irrigation & Water';

      const submittedApp = {
        id: id || `app-${Date.now()}`,
        reference_number: refNumber,
        scheme_id: schemeId || scheme?.id || 'custom-scheme',
        farmer_id: farmerId || '00000000-0000-0000-0000-000000000001',
        application_status: 'Demo Submitted',
        status: 'Demo Submitted',
        application_data: {
          ...applicationData,
          schemeName: schemeTitle,
          submittedAt: now,
          submissionMode: 'Voice-Guided Demo Workflow',
        },
        government_schemes: {
          scheme_name: schemeTitle,
          category: schemeCategory,
          department: scheme?.department || 'Department of Agriculture & Farmers Welfare',
        },
        farmers: {
          full_name: applicationData.farmerName || applicationData.applicantName || 'Ramesh Patil',
          phone: applicationData.phone || '9876543210',
          state: applicationData.state || 'Karnataka',
          district: applicationData.district || 'Belagavi',
        },
        created_at: now,
        updated_at: now,
      };

      const existingIdx = MEMORY_APPLICATIONS.findIndex(a => a.id === id);
      if (existingIdx >= 0) {
        MEMORY_APPLICATIONS[existingIdx] = submittedApp;
      } else {
        MEMORY_APPLICATIONS.unshift(submittedApp);
      }

      return res.json({
        success: true,
        message: 'Application demo submission recorded successfully (simulated fallback).',
        referenceNumber: refNumber,
        isDemo: true,
        disclaimer: 'Demo Submission — Not Submitted to Government Portal',
        data: submittedApp,
      });
    }

    let existingApp = null;
    if (id) {
      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .eq('id', id)
        .single();
      if (!error) existingApp = data;
    }

    if (!farmerId && !existingApp) {
      const { data: latestFarmer } = await supabase
        .from('farmers')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (latestFarmer) farmerId = latestFarmer.id;
    }

    if (!existingApp && !schemeId) {
      // Fallback to first scheme if not specified
      const { data: firstScheme } = await supabase
        .from('government_schemes')
        .select('id')
        .limit(1)
        .maybeSingle();
      if (firstScheme) schemeId = firstScheme.id;
    }

    const now = new Date().toISOString();
    const submissionData = {
      ...(existingApp?.application_data || {}),
      ...applicationData,
      submittedAt: now,
      submissionMode: 'Voice-Guided Demo Workflow',
      verificationDisclaimer: 'Demo Submission — Not Submitted to Government Portal',
    };

    if (existingApp) {
      const { data: updated, error } = await supabase
        .from('applications')
        .update({
          application_status: 'Demo Submitted',
          application_data: submissionData,
          updated_at: now,
        })
        .eq('id', existingApp.id)
        .select('*, government_schemes(scheme_name, category, department)')
        .single();

      if (error) throw error;

      return res.json({
        success: true,
        message: 'Application demo submission recorded successfully.',
        referenceNumber: updated.reference_number,
        isDemo: true,
        disclaimer: 'Demo Submission — Not Submitted to Government Portal',
        data: updated,
      });
    } else {
      const refNumber = generateReferenceNumber();
      const { data: created, error } = await supabase
        .from('applications')
        .insert({
          farmer_id: farmerId,
          scheme_id: schemeId,
          application_data: submissionData,
          application_status: 'Demo Submitted',
          reference_number: refNumber,
        })
        .select('*, government_schemes(scheme_name, category, department)')
        .single();

      if (error) throw error;

      return res.json({
        success: true,
        message: 'Application demo submission recorded successfully.',
        referenceNumber: created.reference_number,
        isDemo: true,
        disclaimer: 'Demo Submission — Not Submitted to Government Portal',
        data: created,
      });
    }
  } catch (error) {
    next(error);
  }
}
