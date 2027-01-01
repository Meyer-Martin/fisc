import axios from 'axios';

export const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Session expirée ou compte désactivé : retour à la connexion.
api.interceptors.response.use(undefined, error => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
        localStorage.clear();
        window.location.assign('/');
    }
    return Promise.reject(error);
});

export const errorText = error => error.response?.data?.message ?? 'Le serveur ne répond pas.';
