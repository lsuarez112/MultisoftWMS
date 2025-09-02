import { AuthAPI } from '../api/auth.api';

export interface AuthState {
  token: string | null;
  user: string | null;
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
    // Solo cargar desde localStorage si existe (remember me)
    // PERO NO marcar como autenticado hasta validar con el backend
    const token = localStorage.getItem('auth_token');
    const user = localStorage.getItem('auth_user');
    const remember = localStorage.getItem('auth_remember');

    if (token && user && remember === 'true') {
      // Crear un objeto user básico con el nombre
      this.authState = {
        token,
        user,
        isAuthenticated: false // Inicialmente false hasta validar
      };
    }
  }

  public setAuth(token: string, user: string, remember: boolean = false): void {
    
    this.authState = {
      token,
      user,
      isAuthenticated: true
    };

    if (remember) {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', user);
      localStorage.setItem('auth_remember', 'true');
    } else {
      // Si no se marca recordar, solo guardar en sessionStorage
      sessionStorage.setItem('auth_token', token);
      sessionStorage.setItem('auth_user', user);
    }
    
  }

  public getAuth(): AuthState {
    return { ...this.authState };
  }

  public getToken(): string | null {
    return this.authState.token;
  }

  public getUser(): string | null {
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
          user: this.authState.user,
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

    // Limpiar localStorage y sessionStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_remember');
    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('auth_user');
  }

  public updateUser(user: string): void {
    this.authState.user = user;

    // Actualizar en localStorage si existe
    const token = this.getToken();
    if (token && localStorage.getItem('auth_token')) {
      localStorage.setItem('auth_user', user);
    }
  }


}

export const authService = AuthService.getInstance();
