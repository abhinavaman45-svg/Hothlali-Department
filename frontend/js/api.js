// ============================================
// API Helper - Centralized fetch wrapper
// ============================================

const API_BASE = '/api';

const api = {
  /**
   * Generic fetch wrapper with auth token handling
   */
  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const token = localStorage.getItem('token');

    const config = {
      ...options,
      headers: {
        ...options.headers,
      }
    };

    // Add auth token if available
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    // Add JSON content-type if body is not FormData
    if (options.body && !(options.body instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      return data;
    } catch (error) {
      if (error.message === 'Invalid or expired token.' || error.message === 'Access denied. No token provided.') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login.html';
        return;
      }
      throw error;
    }
  },

  // GET request
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  // POST request (JSON)
  post(endpoint, body) {
    return this.request(endpoint, { method: 'POST', body });
  },

  // POST request with FormData (file upload)
  postForm(endpoint, formData) {
    return this.request(endpoint, { method: 'POST', body: formData });
  },

  // PUT request (JSON)
  put(endpoint, body) {
    return this.request(endpoint, { method: 'PUT', body });
  },

  // PUT request with FormData
  putForm(endpoint, formData) {
    return this.request(endpoint, { method: 'PUT', body: formData });
  },

  // DELETE request
  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};
