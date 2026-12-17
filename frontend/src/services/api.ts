import axios from 'axios';
import type { User } from '../types.ts';

const API = axios.create({ baseURL: '/api' });

export const saveSession = (token: string, user: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    window.dispatchEvent(new Event('authChange'));
};

export const clearSession = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('authChange'));
};

export const getErrorMessage = (error: unknown, fallback: string): string =>
    (axios.isAxiosError(error) && error.response?.data?.message) || fallback;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const wakeServer = async () => {
    const deadline = Date.now() + 75_000;
    while (Date.now() < deadline) {
        try {
            const { ok } = await fetch('/api/health', { signal: AbortSignal.timeout(15_000) });
            if (ok) return;
        } catch {
            // Still starting, so try again.
        }
        await pause(2000);
    }
};

/** Free hosting sleeps when idle and takes up to a minute to start. Requests wait for this instead of failing. */
export const serverReady = wakeServer();

API.interceptors.request.use(async (config) => {
    await serverReady;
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
            // The route guards send the user to the login page.
            clearSession();
        }
        return Promise.reject(error);
    }
);

export default API;
