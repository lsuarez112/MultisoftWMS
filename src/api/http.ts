import { HttpClient } from './httpClient';

export const http = new HttpClient({
  baseURL: '',
  throttleMs: 1000,
  acceptedStatusCodes: ['OK', 'SUCCESS'],
  defaultTimeoutMs: 60000,
  loginRedirectUrl: '/login',
  getAuthToken: () => localStorage.getItem('token'),
});
