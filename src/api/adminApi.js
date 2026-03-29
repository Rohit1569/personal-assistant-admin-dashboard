import axios from 'axios';

const API_URL = 'http://localhost:5002/api/admin';

const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const fetchStats = () => axios.get(`${API_URL}/stats`, getAuthHeaders());
export const fetchUsers = (params) => axios.get(`${API_URL}/users`, { ...getAuthHeaders(), params });
export const fetchUserDetails = (id) => axios.get(`${API_URL}/users/${id}`, getAuthHeaders());
export const toggleAccess = (id, is_active) => axios.patch(`${API_URL}/users/${id}/access`, { is_active }, getAuthHeaders());
export const updateSubscription = (id, data) => axios.patch(`${API_URL}/users/${id}/subscription`, data, getAuthHeaders());
