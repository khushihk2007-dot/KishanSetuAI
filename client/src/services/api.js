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
