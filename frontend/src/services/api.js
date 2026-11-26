import axios from 'axios';

// Standardize base URL: if VITE_API_URL doesn't end with /api/v1, append it
let rawBaseUrl = import.meta.env.VITE_API_URL || 'https://defaultguard-backend.onrender.com/api/v1';
if (rawBaseUrl.endsWith('/')) {
  rawBaseUrl = rawBaseUrl.slice(0, -1);
}
if (!rawBaseUrl.endsWith('/api/v1') && !rawBaseUrl.endsWith('/api')) {
  rawBaseUrl = `${rawBaseUrl}/api/v1`;
}

const api = axios.create({
  baseURL: rawBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getHealth = async () => {
  const res = await api.get('/health');
  return res.data;
};

export const getModelStatus = async () => {
  const res = await api.get('/model/status');
  return res.data;
};

export const predictLoanDefault = async (formData) => {
  const res = await api.post('/predictions', formData);
  return res.data;
};

export const getDashboardSummary = async () => {
  const res = await api.get('/dashboard/summary');
  return res.data;
};

export const getDashboardTrends = async () => {
  const res = await api.get('/dashboard/trends');
  return res.data;
};

export const getPredictionHistory = async (params = {}) => {
  const res = await api.get('/predictions', { params });
  return res.data;
};

export const getPredictionDetail = async (id) => {
  const res = await api.get(`/predictions/${id}`);
  return res.data;
};

export default api;
