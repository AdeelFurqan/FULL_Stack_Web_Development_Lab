import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/(api)?$/, '');

// One axios instance for the whole app. Every request goes to <API_URL>/api
// with the demo token and the "customer" role.
export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { Authorization: 'Bearer demo-token', 'x-user-role': 'customer' },
});

// Pass as the last argument for admin-only calls: api.post('/products', data, asAdmin)
export const asAdmin = { headers: { 'x-user-role': 'admin' } };

// Return only the response data, and turn any error into a readable message.
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message;
    throw new Error(Array.isArray(message) ? message.join(', ') : message || error.message);
  },
);
