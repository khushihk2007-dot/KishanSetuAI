import { saveStoredApplication, updateStoredApplicationStatus } from './applicationStorage.js';

const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * Universal API fetch helper
 */
export async function apiRequest(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data?.error?.message || `API error (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

/**
 * Health check endpoint call
 */
export async function fetchHealth() {
  return apiRequest('/api/health');
}

/**
 * Database health check endpoint call
 */
export async function fetchDbHealth() {
  return apiRequest('/api/health/db');
}

/**
 * Send message to KisanSetu AI Voice/Text Assistant
 * @param {Object} payload
 * @param {string} payload.message - The farmer's spoken or typed inquiry
 * @param {Array<{role: string, text: string}>} [payload.conversationHistory] - Previous chat turns
 * @param {string} [payload.language] - Language code (defaults to 'en-IN')
 */
export async function sendAssistantMessage({ message, conversationHistory = [], language = 'en-IN' }) {
  return apiRequest('/api/assistant/chat', {
    method: 'POST',
    body: JSON.stringify({
      message,
      conversationHistory,
      language,
    }),
  });
}

/**
 * Check AI assistant service readiness
 */
export async function fetchAssistantStatus() {
  return apiRequest('/api/assistant/status');
}

/**
 * Fetch verified government schemes from Supabase backend
 * @param {Object} [params]
 * @param {string} [params.category]
 * @param {string} [params.search]
 * @param {string} [params.farmer_id]
 */
export async function fetchSchemes(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All Categories') {
    query.set('category', params.category);
  }
  if (params.search) {
    query.set('search', params.search);
  }
  if (params.farmer_id) {
    query.set('farmer_id', params.farmer_id);
  }
  const queryString = query.toString() ? `?${query.toString()}` : '';
  return apiRequest(`/api/schemes${queryString}`);
}

/**
 * Fetch single scheme details by UUID
 * @param {string} id
 */
export async function fetchSchemeById(id) {
  return apiRequest(`/api/schemes/${id}`);
}

/**
 * Deterministically check farmer eligibility for a scheme
 * @param {string} id
 * @param {Object} farmerData
 */
export async function checkSchemeEligibility(id, farmerData) {
  return apiRequest(`/api/schemes/${id}/check-eligibility`, {
    method: 'POST',
    body: JSON.stringify(farmerData),
  });
}

/**
 * Fetch active farmer profile
 * @param {Object} [params]
 */
export async function fetchFarmerProfile(params = {}) {
  const query = new URLSearchParams();
  if (params.id) query.set('id', params.id);
  if (params.phone) query.set('phone', params.phone);
  const qStr = query.toString() ? `?${query.toString()}` : '';
  return apiRequest(`/api/farmer/profile${qStr}`);
}

/**
 * Save or update farmer profile & farm details
 * @param {Object} data
 */
export async function saveFarmerProfile(data) {
  return apiRequest('/api/farmer/profile', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Seed or reset demo farmer (Ramesh Patil)
 */
export async function seedDemoFarmer() {
  return apiRequest('/api/farmer/demo', {
    method: 'POST',
  });
}

/**
 * Fetch applications list
 * @param {string} [farmerId]
 */
export async function fetchApplications(farmerId) {
  const query = farmerId ? `?farmer_id=${farmerId}` : '';
  return apiRequest(`/api/applications${query}`);
}

/**
 * Create a new application draft for a scheme
 * @param {Object} data
 */
export async function createApplicationDraft(data) {
  let result;
  try {
    result = await apiRequest('/api/applications', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.warn('createApplicationDraft network fallback active:', err.message);
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    result = {
      success: true,
      data: {
        id: data.id || `app-${rand}`,
        reference_number: `KS-SIM-${dateStr}-${rand}`,
        application_status: data.initialStatus || 'Draft',
        scheme_id: data.schemeId || data.scheme?.id,
        government_schemes: data.scheme || data.government_schemes || {
          scheme_name: data.applicationData?.schemeName || 'Agricultural Scheme Application',
          category: data.scheme?.category || 'Central Scheme',
          department: data.scheme?.department || 'Department of Agriculture & Farmers Welfare',
        },
        application_data: data.applicationData || {},
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
    };
  }

  if (result?.data) {
    saveStoredApplication({
      ...result.data,
      government_schemes: result.data.government_schemes || data.scheme || data.government_schemes,
    });
  }
  return result;
}

/**
 * Save or update live application draft with partial JSON
 * @param {Object} data
 */
export async function saveApplicationDraft(data) {
  let result;
  try {
    result = await apiRequest('/api/applications/save', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.warn('saveApplicationDraft network fallback active:', err.message);
    const rand = Math.floor(1000 + Math.random() * 9000);
    result = {
      success: true,
      message: 'Draft application saved successfully.',
      data: {
        id: data.id || `app-${rand}`,
        reference_number: `KS-SIM-DRAFT-${rand}`,
        application_status: data.status || 'Draft',
        scheme_id: data.schemeId || data.scheme?.id,
        government_schemes: data.scheme || data.government_schemes || {
          scheme_name: data.applicationData?.schemeName || 'Agricultural Scheme Application',
          category: data.scheme?.category || 'Central Scheme',
          department: data.scheme?.department || 'Department of Agriculture & Farmers Welfare',
        },
        application_data: data.applicationData || {},
        updated_at: new Date().toISOString(),
      },
    };
  }

  if (result?.data) {
    saveStoredApplication({
      ...result.data,
      government_schemes: result.data.government_schemes || data.scheme || data.government_schemes,
    });
  }
  return result;
}

/**
 * Submit application for demonstration purposes with transparent disclaimer
 * @param {Object} data
 */
export async function submitDemoApplication(data) {
  let result;
  try {
    result = await apiRequest('/api/applications/submit-demo', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.warn('submitDemoApplication network fallback active:', err.message);
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const fallbackRef = `KS-SIM-${dateStr}-${rand}`;
    result = {
      success: true,
      message: 'Application demo submission recorded successfully (simulated mode).',
      referenceNumber: fallbackRef,
      isDemo: true,
      disclaimer: 'Demo Submission — Not Submitted to Government Portal',
      data: {
        id: data.id || `app-${rand}`,
        reference_number: fallbackRef,
        application_status: 'Demo Submitted',
        scheme_id: data.schemeId || data.scheme?.id,
        government_schemes: data.scheme || data.government_schemes || {
          scheme_name: data.applicationData?.schemeName || 'Agricultural Scheme Application',
          category: data.scheme?.category || 'Central Scheme',
          department: data.scheme?.department || 'Department of Agriculture & Farmers Welfare',
        },
        application_data: data.applicationData || {},
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
    };
  }

  if (result?.data) {
    saveStoredApplication({
      ...result.data,
      government_schemes: result.data.government_schemes || data.scheme || data.government_schemes,
      application_status: 'Demo Submitted',
    });
  }
  return result;
}

/**
 * Process a single guided application step with the AI assistant
 * @param {Object} payload
 */
export async function sendGuidedSchemeStep(payload) {
  return apiRequest('/api/assistant/guided-scheme-step', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Fetch scheme-specific application steps and initial eligibility rules
 * @param {string} schemeId
 * @param {string} [farmerId]
 */
export async function fetchSchemeApplicationSteps(schemeId, farmerId, language = 'en-IN') {
  const query = new URLSearchParams();
  if (schemeId) query.set('schemeId', schemeId);
  if (farmerId) query.set('farmerId', farmerId);
  if (language) query.set('language', language);
  return apiRequest(`/api/assistant/scheme-steps?${query.toString()}`);
}

/**
 * Transition application status (e.g. farmer approval, demo submission)
 * @param {string} id
 * @param {string} status
 * @param {Object} [additionalData]
 */
export async function updateApplicationStatus(id, status, additionalData = {}) {
  updateStoredApplicationStatus(id, status);
  try {
    return await apiRequest(`/api/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, additionalData }),
    });
  } catch (err) {
    console.warn('updateApplicationStatus network fallback active:', err.message);
    return {
      success: true,
      data: {
        id,
        application_status: status,
      },
    };
  }
}

/**
 * Fetch finance summary and transactions
 * @param {string} [farmerId]
 */
export async function fetchFinanceSummary(farmerId, language = 'en-IN') {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmer_id', farmerId);
  if (language) params.append('language', language);
  return apiRequest(`/api/finance/summary?${params.toString()}`);
}

/**
 * Add a transaction to the farm ledger
 * @param {Object} data
 */
export async function createTransaction(data) {
  return apiRequest('/api/finance/transactions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Update a transaction in the farm ledger
 * @param {string} id
 * @param {Object} data
 */
export async function updateTransaction(id, data) {
  return apiRequest(`/api/finance/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

/**
 * Delete a transaction from the farm ledger
 * @param {string} id
 */
export async function deleteTransaction(id) {
  return apiRequest(`/api/finance/transactions/${id}`, {
    method: 'DELETE',
  });
}

/**
 * Reset or seed demo finance transactions
 * @param {string} [farmerId]
 */
export async function seedDemoFinance(farmerId) {
  return apiRequest('/api/finance/seed-demo', {
    method: 'POST',
    body: JSON.stringify({ farmerId }),
  });
}

/**
 * Fetch live verified weather
 */
export async function fetchWeather(district = 'belagavi') {
  return apiRequest(`/api/agri/weather?district=${encodeURIComponent(district)}`);
}

/**
 * Fetch verified Mandi market prices
 */
export async function fetchMandi(crop = '') {
  return apiRequest(`/api/agri/mandi?crop=${encodeURIComponent(crop)}`);
}

/**
 * Fetch seasonal crop advisories
 */
export async function fetchCropAdvisories(farmerId, language = 'en-IN') {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmerId', farmerId);
  if (language) params.append('language', language);
  return apiRequest(`/api/agri/advisories?${params.toString()}`);
}

/**
 * Fetch AI-powered financial guidance & statistical facts
 */
export async function fetchFinancialInsights(farmerId, language = 'en-IN') {
  const params = new URLSearchParams();
  if (farmerId) params.append('farmer_id', farmerId);
  if (language) params.append('language', language);
  return apiRequest(`/api/finance/insights?${params.toString()}`);
}

/**
 * Initiate simulated keypad telephone call session
 */
export async function simulateTelephonyCall({ farmerId, phone, language = 'en-IN' }) {
  return apiRequest('/api/telephony/simulate-call', {
    method: 'POST',
    body: JSON.stringify({ farmerId, phone, language }),
  });
}

/**
 * Send DTMF keypad press in simulated call
 */
export async function sendTelephonyKeypadPress({ key, language = 'en-IN', farmerId }) {
  return apiRequest('/api/telephony/keypad-press', {
    method: 'POST',
    body: JSON.stringify({ key, language, farmerId }),
  });
}

/**
 * Get outbound automated call consent
 */
export async function fetchTelephonyConsent(farmerId) {
  return apiRequest(`/api/telephony/consent?farmerId=${farmerId || ''}`);
}

/**
 * Update outbound automated call consent
 */
export async function updateTelephonyConsent(farmerId, consent) {
  return apiRequest('/api/telephony/consent', {
    method: 'POST',
    body: JSON.stringify({ farmerId, consent }),
  });
}
