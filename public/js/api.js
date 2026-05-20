const API_BASE_URL = '/api/v1';

const apiClient = {
  /**
   * Helper to execute fetch requests and handle standard responses
   */
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Set headers
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    // Attach JWT if saved in local storage
    const token = localStorage.getItem('synctask_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        // Intercept session expiration (401) to automatically force login redirect
        if (response.status === 401) {
          console.warn('[API] Token expired or invalid. Force logging out.');
          localStorage.removeItem('synctask_token');
          localStorage.removeItem('synctask_user');
          
          // Trigger a custom event to notify the application shell to change view
          window.dispatchEvent(new Event('auth-expired'));
        }

        const error = new Error(data.error || 'A network error occurred.');
        error.status = response.status;
        error.details = data.details || null;
        throw error;
      }

      return data;
    } catch (err) {
      console.error(`[API] [Error] ${options.method || 'GET'} ${endpoint}:`, err);
      throw err;
    }
  },

  /**
   * GET Request
   */
  get(endpoint, queryParams = {}) {
    let url = endpoint;
    const keys = Object.keys(queryParams);
    
    if (keys.length > 0) {
      const queryStr = keys
        .filter(k => queryParams[k] !== undefined && queryParams[k] !== null && queryParams[k] !== '')
        .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(queryParams[k])}`)
        .join('&');
      
      if (queryStr) {
        url += `?${queryStr}`;
      }
    }

    return this.request(url, { method: 'GET' });
  },

  /**
   * POST Request
   */
  post(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  /**
   * PUT Request
   */
  put(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  /**
   * DELETE Request
   */
  delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE'
    });
  }
};
