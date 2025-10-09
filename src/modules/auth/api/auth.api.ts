import { http } from '@/lib/http';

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
  user?: string;
};

export type ValidateLoginPayload = { user: string; token: string };
export type ValidateLoginResponse = {
  status: 'OK' | 'SUCCESS' | 'UNAUTHENTICATED' | string;
  statusMsg?: string;
  token?: string;
  user?: string;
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
    picking?: {
      permitirPickearMasQueIndicada?: boolean;
    };
    access?: {
      picking: boolean;
      pickingControl: boolean;
      packing: boolean;
      packingControl: boolean;
      remitos: boolean;
    };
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
  async me() {
    const response = await http.get<MeResponse>('/auth/me');
    
    // Mostrar el nodo access en consola cada vez que se llame a /auth/me
    if (response.user?.access) {
      console.log('🔐 GET /auth/me - Permisos de acceso del usuario:', response.user.access);
    }
    
    return response;
  },
  validateLogin() {
    // Obtener las credenciales guardadas en localStorage
    const storedToken = localStorage.getItem('auth_token') || '';
    const storedUser = localStorage.getItem('auth_user') || '';
    const remember = localStorage.getItem('auth_remember');

    // Solo validar si hay sesión recordada
    if (!storedToken || !storedUser || remember !== 'true') {
      return Promise.reject(new Error('No hay sesión recordada'));
    }

    // Ahora user es un string directo, no un JSON
    const payload: ValidateLoginPayload = {
      user: storedUser, // Usar directamente el string
      token: storedToken
    };

    return http.post<ValidateLoginResponse>('/auth/validate', payload);
  },
  logout(payload: LogoutPayload) {
    return http.post<LogoutResponse>('/auth/logout', payload);
  },
};
