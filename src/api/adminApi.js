import axios from 'axios';

// In production, this should be your backend's deployed URL (e.g., https://your-backend.vercel.app/api/admin)
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api/admin';

console.log('>>> [ADMIN API] Connecting to:', API_URL);

const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const fetchStats = () => axios.get(`${API_URL}/stats`, getAuthHeaders());
export const fetchUsers = (params) => axios.get(`${API_URL}/users`, { ...getAuthHeaders(), params });
export const fetchUserDetails = (id) => axios.get(`${API_URL}/users/${id}`, getAuthHeaders());
export const toggleAccess = (id, is_active) => axios.patch(`${API_URL}/users/${id}/access`, { is_active }, getAuthHeaders());
export const updateSubscription = (id, data) => axios.patch(`${API_URL}/users/${id}/subscription`, data, getAuthHeaders());
