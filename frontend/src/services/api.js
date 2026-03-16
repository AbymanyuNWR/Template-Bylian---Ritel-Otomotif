import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
    headers: {
        'Content-Type': 'application/json',
        'X-ByLian-Omniverse-Version': '3.0.0-PRO',
        'X-Neural-Sync-ID': Math.random().toString(16).slice(2, 10).toUpperCase()
    },
    timeout: 10000
});

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.code === 'ECONNABORTED') {
            console.error('Request timeout');
        } else if (!error.response) {
            console.error('Network error - server may be down');
        } else if (error.response?.status === 401) {
            localStorage.removeItem('token');
            // Optionally redirect to login
        }
        return Promise.reject(error);
    }
);

// Quantum Security Interceptor Simulation
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        
        // Dynamic Quantum Salt Injection
        config.headers['X-Quantum-Encryption-Salt'] = btoa(new Date().toISOString());
        config.headers['X-ByLian-Request-Signature'] = `sh256-v3-${Math.random().toString(36).substring(7)}`;

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
