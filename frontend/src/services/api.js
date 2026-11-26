import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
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
