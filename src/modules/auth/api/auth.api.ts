import { http } from '@/lib/http';
import { SosRounded } from '@mui/icons-material';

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

export type MeResponse = {
  status: 'OK' | 'SUCCESS' | 'UNAUTHENTICATED' | string;
  statusMsg?: string;
  user?: {
    sessionUserName: string;
    sessionUID: string;
    isLogged: boolean;
    sessionLevel: number;
    deposit?: string;
    locations?: string;
  };
  [key: string]: any;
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
  me() {
    return http.get<MeResponse>('/auth/me');
  },
  validateLogin() {
    // En caso de que no este logueado y tenga las credenciales en el localStorage como son
    // user y token, que el back haga el login automaticamente y valide correctamente
    return http.post<LoginResponse>('/auth/validate');
  },
  logout(payload: LogoutPayload) {
    return http.post<LogoutResponse>('/auth/logout', payload);
  },
};
