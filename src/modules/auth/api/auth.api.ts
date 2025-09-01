import { http } from '@/lib/http';
import { SosRounded } from '@mui/icons-material';

export type AuthInitResponse = {
  status: 'OK' | string;
  statusMsg?: string;
  nonce: string;
  expiresIn?: number;
};

export type LoginPayload = {
  user: string;
  pass: string;
  nonce: string;
  remember: boolean
};
export type LoginResponse = {
  status: 'OK' | 'SUCCESS' | 'UNAUTHENTICATED' | string;
  statusMsg?: string;
  remember?: boolean;
  token?: string;
  user?: { id: string; name: string; role: string };
};

export type ValidateLoginPayload = { user: string; token: string };
export type ValidateLoginResponse = {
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
    console.log('🔍 AuthAPI.validateLogin - Iniciando validación');
    
    // Obtener las credenciales guardadas en localStorage
    const storedToken = localStorage.getItem('auth_token') || '';
    const storedUserStr = localStorage.getItem('auth_user') || '';
    const remember = localStorage.getItem('auth_remember');

    console.log('📊 Datos obtenidos:', { 
      token: !!storedToken, 
      userStr: storedUserStr, 
      remember 
    });

    // Solo validar si hay sesión recordada
    if (!storedToken || !storedUserStr || remember !== 'true') {
      console.log('❌ No hay sesión recordada válida');
      return Promise.reject(new Error('No hay sesión recordada'));
    }

    // Ahora user es un string directo, no un JSON
    const payload: ValidateLoginPayload = {
      user: storedUserStr, // Usar directamente el string
      token: storedToken
    };

    console.log('📤 Payload para validación:', { user: payload.user, token: !!payload.token });
    return http.post<ValidateLoginResponse>('/auth/validate', payload);
  },
  logout(payload: LogoutPayload) {
    return http.post<LogoutResponse>('/auth/logout', payload);
  },
};
