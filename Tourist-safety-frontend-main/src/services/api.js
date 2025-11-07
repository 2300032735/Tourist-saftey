import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  validate: () => api.post('/auth/validate'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  logout: () => api.post('/auth/logout'),
};

// Bookings API
export const bookingsAPI = {
  create: (bookingData) => api.post('/bookings', bookingData),
  getMyBookings: () => api.get('/bookings/my-bookings'),
  getById: (id) => api.get(`/bookings/${id}`),
  updateStatus: (id, status) => api.put(`/bookings/${id}/status`, { status }),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  getAssigned: () => api.get('/bookings/employee/assigned'),
  getAll: () => api.get('/bookings/admin/all'),
};

// Services API
export const servicesAPI = {
  getAll: () => api.get('/services'),
  getById: (id) => api.get(`/services/${id}`),
  getByType: (type) => api.get(`/services/type/${type}`),
};

// Incidents API
export const incidentsAPI = {
  create: (incidentData) => api.post('/incidents', incidentData),
  getAll: () => api.get('/incidents'),
  updateStatus: (id, status) => api.put(`/incidents/${id}/status`, { status }),
};

// Digital ID API
export const digitalIdAPI = {
  getMyId: () => api.get('/digital-id/my-id'),
  generate: (data) => api.post('/digital-id/generate', data),
  verify: (digitalIdHash) => api.post('/digital-id/verify', { digitalIdHash }),
  getHistory: (digitalIdHash) => api.get(`/digital-id/history/${digitalIdHash}`),
  generateQRCode: () => api.post('/digital-id/qr-code'),
  verifyQRCode: (qrData) => api.post('/digital-id/verify-qr', { qrData }),
  updateSafetyScore: (data) => api.patch('/digital-id/update-safety-score', data),
  getDecryptedData: () => api.get('/digital-id/decrypt-data'),
};

// Location API
export const locationAPI = {
  update: (locationData) => api.post('/location/update', locationData),
  getHistory: (limit = 50, offset = 0) => api.get(`/location/history?limit=${limit}&offset=${offset}`),
  getCurrent: () => api.get('/location/current'),
};

// Panic Alert API
export const panicAlertAPI = {
  create: (alertData) => api.post('/panic-alerts/create', alertData),
  getActive: (filters) => api.get('/panic-alerts/active', { params: filters }),
  getMyAlerts: () => api.get('/panic-alerts/my-alerts'),
  updateStatus: (alertId, status, notes) => api.patch(`/panic-alerts/${alertId}/status`, { status, notes }),
  getStatistics: (timeRange) => api.get('/panic-alerts/statistics', { params: { timeRange } }),
  generateEFIR: (alertId) => api.post(`/panic-alerts/${alertId}/generate-efir`),
  getDetails: (alertId) => api.get(`/panic-alerts/${alertId}`),
};

// Geo-fencing API
export const geoFencingAPI = {
  checkLocation: (locationData) => api.post('/geo-fencing/check-location', locationData),
  getZones: (filters) => api.get('/geo-fencing/zones', { params: filters }),
  createZone: (zoneData) => api.post('/geo-fencing/zones', zoneData),
  getLocationHistory: (options) => api.get('/geo-fencing/location-history', { params: options }),
  getHeatMapData: (options) => api.get('/geo-fencing/heatmap', { params: options }),
  getStatistics: () => api.get('/geo-fencing/statistics'),
  updateZone: (zoneId, data) => api.patch(`/geo-fencing/zones/${zoneId}`, data),
  deleteZone: (zoneId) => api.delete(`/geo-fencing/zones/${zoneId}`),
};

// Anomaly Detection API
export const anomalyDetectionAPI = {
  analyze: (locationData) => api.post('/anomaly-detection/analyze', locationData),
  getMyAnomalies: (limit) => api.get('/anomaly-detection/my-anomalies', { params: { limit } }),
  getAll: (filters) => api.get('/anomaly-detection/all', { params: filters }),
  updateStatus: (anomalyId, data) => api.patch(`/anomaly-detection/${anomalyId}/status`, data),
  getStatistics: (timeRange) => api.get('/anomaly-detection/statistics', { params: { timeRange } }),
  getDetails: (anomalyId) => api.get(`/anomaly-detection/${anomalyId}`),
  markFalsePositive: (anomalyId, notes) => api.patch(`/anomaly-detection/${anomalyId}/false-positive`, { notes }),
};

// Admin API
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard-stats'),
  getSafetyZones: () => api.get('/admin/safety-zones'),
  createSafetyZone: (zoneData) => api.post('/admin/safety-zones', zoneData),
  updateSafetyZone: (id, zoneData) => api.put(`/admin/safety-zones/${id}`, zoneData),
  deleteSafetyZone: (id) => api.delete(`/admin/safety-zones/${id}`),
  getEmployeeWorkload: () => api.get('/admin/employee-workload'),
};

// Users API
export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
};

// Employees API
export const employeesAPI = {
  getAll: () => api.get('/employees'),
  getById: (id) => api.get(`/employees/${id}`),
  create: (employeeData) => api.post('/employees', employeeData),
};

export default api;
