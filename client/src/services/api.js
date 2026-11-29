const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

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
  return apiRequest('/api/applications', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Save or update live application draft with partial JSON
 * @param {Object} data
 */
export async function saveApplicationDraft(data) {
  return apiRequest('/api/applications/save', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Submit application for demonstration purposes with transparent disclaimer
 * @param {Object} data
 */
export async function submitDemoApplication(data) {
  return apiRequest('/api/applications/submit-demo', {
    method: 'POST',
    body: JSON.stringify(data),
  });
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
 * Transition application status (e.g. farmer approval, demo submission)
 * @param {string} id
 * @param {string} status
 * @param {Object} [additionalData]
 */
export async function updateApplicationStatus(id, status, additionalData = {}) {
  return apiRequest(`/api/applications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, additionalData }),
  });
}

/**
 * Fetch finance summary and transactions
 * @param {string} [farmerId]
 */
export async function fetchFinanceSummary(farmerId) {
  const query = farmerId ? `?farmer_id=${farmerId}` : '';
  return apiRequest(`/api/finance/summary${query}`);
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
 * Reset or seed demo finance transactions
 * @param {string} [farmerId]
 */
export async function seedDemoFinance(farmerId) {
  return apiRequest('/api/finance/seed-demo', {
    method: 'POST',
    body: JSON.stringify({ farmerId }),
  });
}
