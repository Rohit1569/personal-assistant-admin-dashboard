import axios from 'axios';

// Use environment variable if present, otherwise default to your production URL
// Fallback to localhost ONLY if manually specified in .env
const API_URL = process.env.REACT_APP_API_URL || 'https://kiwi-ai-backend.vercel.app/api/admin';

console.log('>>> [ADMIN API] Requesting from:', API_URL);

const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const fetchStats = () => axios.get(`${API_URL}/stats`, getAuthHeaders());
export const fetchUsers = (params) => axios.get(`${API_URL}/users`, { ...getAuthHeaders(), params });
export const fetchUserDetails = (id) => axios.get(`${API_URL}/users/${id}`, getAuthHeaders());
export const toggleAccess = (id, is_active) => axios.patch(`${API_URL}/users/${id}/access`, { is_active }, getAuthHeaders());
export const updateSubscription = (id, data) => axios.patch(`${API_URL}/users/${id}/subscription`, data, getAuthHeaders());
