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
