import { http } from './http';

export type AuthInitResponse = {
  status: 'OK' | string;
  statusMsg?: string;
  nonce: string;
  expiresIn?: number;
};

export type LoginPayload = { user: string; pass: string; nonce: string; remember: boolean; token: string };
export type LoginResponse = {
  status: 'OK' | 'SUCCESS' | 'UNAUTHENTICATED' | string;
  statusMsg?: string;
  token?: string;
  user?: { id: string; name: string; role: string };
};

export type LogoutPayload = { user: string; token: string };
export type LogoutResponse = {
  status: 'OK' | 'SUCCESS' | 'UNAUTHENTICATED' | string;
  statusMsg?: string;
};

export const AuthAPI = {
  init() {    
    return http.post<AuthInitResponse>('/auth/init');
  },
  login(payload: LoginPayload) {
    return http.post<LoginResponse>('/auth/login', payload, {
      headers: { 'X-Login-Nonce': payload.nonce },
    });
  },
  logout(payload: LogoutPayload) {
    return http.post<LogoutResponse>('/auth/logout', payload);
  },
};
