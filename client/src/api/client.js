import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 120000,
});

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.response?.data?.error) {
    return err.response.data.error;
  }
  if (err?.message) {
    return err.message;
  }
  return fallback;
}

export const apiService = {
  getHealth: () => api.get('/health').then((r) => r.data),
  getDashboard: () => api.get('/dashboard').then((r) => r.data),

  listChildren: (search = '') =>
    api.get('/children', { params: search ? { search } : {} }).then((r) => r.data),
  createChild: (payload) => api.post('/children', payload).then((r) => r.data),
  seedDemo: () => api.post('/children/seed-demo').then((r) => r.data),
  getChild: (id) => api.get(`/children/${id}`).then((r) => r.data),
  updateChild: (id, payload) => api.put(`/children/${id}`, payload).then((r) => r.data),
  deleteChild: (id) => api.delete(`/children/${id}`).then((r) => r.data),

  addMeasurement: (childId, payload) =>
    api.post(`/children/${childId}/measurements`, payload).then((r) => r.data),
  getMeasurements: (childId) =>
    api.get(`/children/${childId}/measurements`).then((r) => r.data),

  analyzeRecord: (file) => {
    const formData = new FormData();
    formData.append('document', file);
    return api
      .post('/records/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 180000,
      })
      .then((r) => r.data);
  },

  getNutrition: (childId) => api.get(`/children/${childId}/nutrition`).then((r) => r.data),
  generateNutrition: (childId, payload) =>
    api.post(`/children/${childId}/nutrition`, payload, { timeout: 180000 }).then((r) => r.data),
};

export default api;
