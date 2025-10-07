import { HttpClient } from './httpClient';

// Configuración dinámica según el entorno
const getBaseURL = () => {
  // En desarrollo, usar /api (con proxy)
  // En producción, usar '' (sin /api, rutas relativas)
  return import.meta.env.DEV ? '/api' : '';
};

export const http = new HttpClient({
  baseURL: getBaseURL(),
  acceptedStatusCodes: ['OK', 'SUCCESS'],
  defaultTimeoutMs: 60_000,
  throttleMs: 1000,
  loginRedirectUrl: '/loginPage',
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
