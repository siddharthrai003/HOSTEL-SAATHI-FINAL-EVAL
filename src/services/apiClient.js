/**
 * Lightweight REST API client wrapping fetch() for JSON endpoints.
 */
const API_BASE = import.meta.env.VITE_API_URL || '';

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body } = options;

  const config = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, config);
  } catch {
    return {
      success: false,
      error: 'Cannot reach the REST API server. Please ensure the backend server is running.'
    };
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    return {
      success: false,
      error: data?.error || `Request failed with status ${response.status}.`,
      status: response.status
    };
  }

  return data || { success: true };
}
