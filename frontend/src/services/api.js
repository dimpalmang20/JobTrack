import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jobtrack-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errorMessage = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (!error.response || error.response.status >= 500) {
    return 'JobTrack API is unavailable. Start the backend and check its MongoDB Atlas configuration.';
  }
  return error.message || 'Something went wrong. Please try again.';
};
export default api;
