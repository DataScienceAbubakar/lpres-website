import axios from 'axios';
import { DEFAULT_API_URL } from '../utils/env';

export const API_BASE = DEFAULT_API_URL;

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lpres_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('lpres_admin_token');
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

export const newsAPI = {
  list: (skip = 0, limit = 12) => api.get(`/api/news/?skip=${skip}&limit=${limit}`),
  get: (slug) => api.get(`/api/news/${slug}`),
  adminList: (skip = 0) => api.get(`/api/news/admin/all?skip=${skip}`),
  create: (data) => api.post('/api/news/admin/create', data),
  update: (id, data) => api.put(`/api/news/admin/${id}`, data),
  togglePublish: (id) => api.patch(`/api/news/admin/${id}/publish`),
  delete: (id) => api.delete(`/api/news/admin/${id}`),
};

export const adminAPI = {
  login: (username, password) => {
    const form = new URLSearchParams();
    form.append('username', username);
    form.append('password', password);
    return api.post('/api/admin/login', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  },
  me: () => api.get('/api/admin/me'),
  changePassword: (current_password, new_password) =>
    api.post('/api/admin/change-password', { current_password, new_password }),
};

export const adminMarketplaceAPI = {
  getVerifications: () => api.get('/api/admin/marketplace/verifications'),
  actionVerification: (userId, action, reason = '') => api.post(`/api/admin/marketplace/verifications/${userId}/action`, { action, reason }),
  getRequests: (statusFilter = '') => api.get(`/api/admin/marketplace/requests${statusFilter ? `?status_filter=${statusFilter}` : ''}`),
  updateRequestStatus: (requestId, status, notes = '') => api.patch(`/api/admin/marketplace/requests/${requestId}`, { status, admin_notes: notes }),
};

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

export const galleryAPI = {
  list: (params = {}) => api.get('/api/gallery/', { params }),
  categories: () => api.get('/api/gallery/categories'),
  adminList: (skip = 0) => api.get(`/api/gallery/admin/all?skip=${skip}`),
  upload: (fd) => api.post('/api/gallery/admin/upload', fd, multipart),
  update: (id, fd) => api.put(`/api/gallery/admin/${id}`, fd, multipart),
  togglePublish: (id) => api.patch(`/api/gallery/admin/${id}/publish`),
  delete: (id) => api.delete(`/api/gallery/admin/${id}`),
};

export const projectsAPI = {
  list: (params = {}) => api.get('/api/projects/', { params }),
  get: (id) => api.get(`/api/projects/${id}`),
  adminList: (skip = 0) => api.get(`/api/projects/admin/all?skip=${skip}`),
  create: (fd) => api.post('/api/projects/admin/', fd, multipart),
  update: (id, fd) => api.put(`/api/projects/admin/${id}`, fd, multipart),
  togglePublish: (id) => api.patch(`/api/projects/admin/${id}/publish`),
  delete: (id) => api.delete(`/api/projects/admin/${id}`),
};

export const newsletterAPI = {
  subscribe:   (data)  => api.post('/api/newsletter/subscribe', data),
  unsubscribe: (token) => api.post('/api/newsletter/unsubscribe', { token }),
  adminList:   ()      => api.get('/api/newsletter/admin/subscribers'),
  delete:      (id)    => api.delete(`/api/newsletter/admin/subscribers/${id}`),
};
