import { useState, useEffect } from 'react';
import { authService, type AuthState, type AuthUser } from '../services/auth.service';
import { AuthAPI } from '../api/auth.api';

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>(authService.getAuth());

  useEffect(() => {
    // Suscribirse a cambios en el estado de autenticación
    const checkAuth = () => {
      setAuthState(authService.getAuth());
    };

    // Verificar autenticación inicial
    checkAuth();

    // Escuchar cambios en el storage
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_token' || e.key === 'auth_user') {
        checkAuth();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const login = (token: string, user: AuthUser, remember: boolean = false) => {
    console.log('🔑 Hook login llamado:', { token: !!token, user: user.name, remember });
    authService.setAuth(token, user, remember);
    setAuthState(authService.getAuth());
    console.log('✅ Estado de autenticación actualizado');
  };

  const logout = async () => {
    await authService.clearAuth();
    setAuthState(authService.getAuth());
  };

  const updateUser = (user: AuthUser) => {
    authService.updateUser(user);
    setAuthState(authService.getAuth());
  };

  return {
    ...authState,
    login,
    logout,
    updateUser,
  };
}
