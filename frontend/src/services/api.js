import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Temas
export const getThemes = () => api.get('/themes');
export const getTheme = (id) => api.get(`/themes/${id}`);
export const createTheme = (data) => api.post('/themes', data);
export const updateTheme = (id, data) => api.put(`/themes/${id}`, data);
export const deleteTheme = (id) => api.delete(`/themes/${id}`);
export const uploadImage = (formData) => {
  return api.post('/themes/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};
export const addThemeItem = (themeId, data) => api.post(`/themes/${themeId}/items`, data);
export const deleteThemeItem = (themeId, itemId) => api.delete(`/themes/${themeId}/items/${itemId}`);

// Salas
export const getRooms = () => api.get('/rooms');
export const getRoom = (id) => api.get(`/rooms/${id}`);
export const createRoom = (data) => api.post('/rooms', data);

export default api;
