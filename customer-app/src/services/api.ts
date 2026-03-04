import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Assuming local testing for now, use network IP or localhost depending on simulator
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
