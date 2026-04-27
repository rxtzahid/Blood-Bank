// API Base URL
const API_BASE_URL = 'http://localhost:5000/api';

// Helper function for API calls
const apiCall = async (endpoint, method = 'GET', data = null) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const config = {
    method,
    headers,
  };
  
  if (data) {
    config.body = JSON.stringify(data);
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  const result = await response.json();
  
  if (!response.ok) {
    throw result;
  }
  
  return result;
};

// Auth Services
export const authAPI = {
  register: async (userData) => {
    const result = await apiCall('/auth/register', 'POST', userData);
    // নিশ্চিত করা যে user ডাটা সঠিকভাবে আছে
    if (result.user) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
    }
    return result;
  },
  
  login: async (credentials) => {
    const result = await apiCall('/auth/login', 'POST', credentials);
    console.log('Login API Response:', result); // ডিবাগিং
    
    // নিশ্চিত করা যে user ডাটা সঠিকভাবে আছে
    if (result.user && result.user.id) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      console.log('User saved to localStorage:', result.user);
    } else {
      console.error('Invalid user data in response:', result);
    }
    return result;
  },
  
  getMe: () => apiCall('/me', 'GET'),
};

// Donor Services
export const donorAPI = {
  create: (donorData) => apiCall('/donors', 'POST', donorData),
  getAll: (page = 1, limit = 10) => apiCall(`/donors?page=${page}&limit=${limit}`, 'GET'),
  search: (bloodGroup, district) => {
    let url = '/donors/search';
    const params = new URLSearchParams();
    if (bloodGroup) params.append('bloodGroup', bloodGroup);
    if (district) params.append('district', district);
    if (params.toString()) url += `?${params.toString()}`;
    return apiCall(url, 'GET');
  },
  updateAvailability: (id, available) => apiCall(`/donors/${id}/available`, 'PUT', { available }),
  delete: (id) => apiCall(`/donors/${id}`, 'DELETE'),
};

// Blood Request Services
export const requestAPI = {
  create: (requestData) => apiCall('/blood-requests', 'POST', requestData),
  getAll: (status = '', urgency = '') => {
    let url = '/blood-requests';
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (urgency) params.append('urgency', urgency);
    if (params.toString()) url += `?${params.toString()}`;
    return apiCall(url, 'GET');
  },
  updateStatus: (id, status) => apiCall(`/blood-requests/${id}/status`, 'PUT', { status }),
  createBloodReceived: (data) => apiCall('/blood-received', 'POST', data),
};

// Blood Stock Services (Admin only)
export const stockAPI = {
  getStock: () => apiCall('/admin/blood-stock', 'GET'),
  updateStock: (bloodGroup, quantity, action) => 
    apiCall('/admin/blood-stock', 'PUT', { bloodGroup, quantity, action }),
  initialize: () => apiCall('/admin/blood-stock/init', 'POST'),
};

// Contact Services
export const contactAPI = {
  send: (messageData) => apiCall('/contacts', 'POST', messageData),
  getAll: () => apiCall('/contacts', 'GET'),
};

// Admin Services
export const adminAPI = {
  getAllUsers: () => apiCall('/admin/users', 'GET'),
  deleteUser: (id) => apiCall(`/admin/users/${id}`, 'DELETE'),
};

export default apiCall;