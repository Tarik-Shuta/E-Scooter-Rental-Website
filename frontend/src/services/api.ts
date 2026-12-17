import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

export const clearSession = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('authChange'));
};

export const getErrorMessage = (error: unknown, fallback: string): string =>
    (axios.isAxiosError(error) && error.response?.data?.message) || fallback;

API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

API.interceptors.response.use(
    (response) => response,
    (error) => {
        // A 401 from the login form means wrong credentials, not an expired session.
        if (error.response?.status === 401 && error.config?.url !== '/auth/login') {
            clearSession();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default API;
