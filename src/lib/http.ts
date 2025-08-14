import { HttpClient } from './httpClient';

export const http = new HttpClient({
  baseURL: '',
  acceptedStatusCodes: ['OK', 'SUCCESS'],
  defaultTimeoutMs: 60_000,
  throttleMs: 1000,
  loginRedirectUrl: '/login',
  defaultCredentials: 'include',
  getAuthToken: () => localStorage.getItem('token'),
});
