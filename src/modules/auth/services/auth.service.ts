import { AuthAPI } from '../api/auth.api';

export interface AuthUser {
  id: string;
  name: string;
  role: string;
}

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
}

class AuthService {
  private static instance: AuthService;
  private authState: AuthState = {
    token: null,
    user: null,
    isAuthenticated: false
  };

  private constructor() {
    this.loadAuthFromStorage();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private loadAuthFromStorage(): void {
    // Intentar cargar desde localStorage primero (remember me)
    let token = localStorage.getItem('auth_token');
    let userStr = localStorage.getItem('auth_user');

    // Si no hay en localStorage, intentar sessionStorage
    if (!token || !userStr) {
      token = sessionStorage.getItem('auth_token');
      userStr = sessionStorage.getItem('auth_user');
    }

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.authState = {
          token,
          user,
          isAuthenticated: true
        };
      } catch (error) {
        console.error('Error parsing auth user:', error);
        this.clearAuth();
      }
    }
  }

  public setAuth(token: string, user: AuthUser, remember: boolean = false): void {
    this.authState = {
      token,
      user,
      isAuthenticated: true
    };

    if (remember) {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));
    } else {
      sessionStorage.setItem('auth_token', token);
      sessionStorage.setItem('auth_user', JSON.stringify(user));
    }
  }

  public getAuth(): AuthState {
    return { ...this.authState };
  }

  public getToken(): string | null {
    return this.authState.token;
  }

  public getUser(): AuthUser | null {
    return this.authState.user;
  }

  public isAuthenticated(): boolean {
    return this.authState.isAuthenticated;
  }

  public async clearAuth(): Promise<void> {
    // Intentar hacer logout en el servidor si hay token y usuario
    if (this.authState.token && this.authState.user) {
      try {
        await AuthAPI.logout({
          user: this.authState.user.name,
          token: this.authState.token
        });
      } catch (error) {
        console.error('Error during logout:', error);
        // Continuar con la limpieza local incluso si falla el logout del servidor
      }
    }

    this.authState = {
      token: null,
      user: null,
      isAuthenticated: false
    };

    // Limpiar de ambos storages
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('auth_user');
  }

  public updateUser(user: AuthUser): void {
    this.authState.user = user;
    
    // Actualizar en el storage correspondiente
    const token = this.getToken();
    if (token) {
      if (localStorage.getItem('auth_token')) {
        localStorage.setItem('auth_user', JSON.stringify(user));
      } else {
        sessionStorage.setItem('auth_user', JSON.stringify(user));
      }
    }
  }
}

export const authService = AuthService.getInstance();
