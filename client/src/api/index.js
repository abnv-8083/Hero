import axios from 'axios';

const API = axios.create({ 
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' 
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const login = (formData) => API.post('/auth/login', formData);
export const signup = (formData) => API.post('/auth/signup', formData);
export const getUser = () => API.get('/auth/me');

export const getRoutines = () => API.get('/routines');
export const addRoutine = (data) => API.post('/routines', data);
export const toggleRoutine = (id, date) => API.patch(`/routines/${id}/toggle`, { date });
export const deleteRoutine = (id) => API.delete(`/routines/${id}`);
