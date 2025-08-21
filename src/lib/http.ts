import { HttpClient } from './httpClient';

export const http = new HttpClient({
  baseURL: '/api',
  acceptedStatusCodes: ['OK', 'SUCCESS'],
  defaultTimeoutMs: 60_000,
  throttleMs: 1000,
  loginRedirectUrl: '/login',
  defaultCredentials: 'include',
  getAuthToken: () => {
    // Intentar obtener token de localStorage primero (remember me)
    let token = localStorage.getItem('auth_token');
    if (!token) {
      // Si no hay en localStorage, intentar sessionStorage
      token = sessionStorage.getItem('auth_token');
    }
    return token;
  },
});
