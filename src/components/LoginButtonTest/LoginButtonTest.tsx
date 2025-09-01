import React from 'react';
import { MTSButton, MTSBadge } from '@/components';
import { useAuth } from '@/modules/auth/hooks/useAuth';

export default function LoginButtonTest() {
  const { isAuthenticated, user, token, isValidating, validateStoredCredentials, logout } = useAuth();

  const handleValidateCredentials = async () => {
    try {
      const isValid = await validateStoredCredentials();
      if (isValid) {
        alert('Credenciales validadas exitosamente');
      } else {
        alert('No se pudieron validar las credenciales');
      }
    } catch (error) {
      alert('Error al validar credenciales: ' + error);
    }
  };

  const handleLogout = async () => {
    await logout();
    alert('Sesión cerrada');
  };

  const getStoredCredentials = () => {
    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('auth_user');
    const sessionToken = sessionStorage.getItem('auth_token');
    const sessionUser = sessionStorage.getItem('auth_user');

    return {
      localStorage: { token: storedToken, user: storedUser },
      sessionStorage: { token: sessionToken, user: sessionUser }
    };
  };

  const storedCredentials = getStoredCredentials();

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-lg font-semibold">Estado de Autenticación</h2>
      
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span>Estado:</span>
          <MTSBadge 
            variant={isAuthenticated ? 'success' : 'error'}
            text={isAuthenticated ? 'Autenticado' : 'No autenticado'}
          />
          {isValidating && (
            <MTSBadge variant="warning" text="Validando..." />
          )}
        </div>

        {user && (
          <div>
            <span className="font-medium">Usuario:</span> {user.name} ({user.role})
          </div>
        )}

        {token && (
          <div>
            <span className="font-medium">Token:</span> {token.substring(0, 20)}...
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="font-medium">Credenciales Guardadas:</h3>
        
        <div className="text-sm">
          <div className="font-medium">localStorage:</div>
          <div className="ml-4">
            <div>Token: {storedCredentials.localStorage.token ? '✓ Guardado' : '✗ No guardado'}</div>
            <div>Usuario: {storedCredentials.localStorage.user ? '✓ Guardado' : '✗ No guardado'}</div>
          </div>
        </div>

        <div className="text-sm">
          <div className="font-medium">sessionStorage:</div>
          <div className="ml-4">
            <div>Token: {storedCredentials.sessionStorage.token ? '✓ Guardado' : '✗ No guardado'}</div>
            <div>Usuario: {storedCredentials.sessionStorage.user ? '✓ Guardado' : '✗ No guardado'}</div>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <MTSButton
          variant="primary"
          onClick={handleValidateCredentials}
          disabled={isValidating}
        >
          {isValidating ? 'Validando...' : 'Validar Credenciales'}
        </MTSButton>

        {isAuthenticated && (
          <MTSButton
            variant="secondary"
            onClick={handleLogout}
          >
            Cerrar Sesión
          </MTSButton>
        )}
      </div>
    </div>
  );
}
