// src/app/guards/PrivateRoute.tsx
import * as React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { API } from '@/lib/api';

export default function PrivateRoute({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = React.useState<'checking' | 'ok' | 'nope'>('checking');
  const location = useLocation();

  React.useEffect(() => {
    let mounted = true;
    API.auth.validateLogin()
      .then(response => {
        if (!mounted) return;
        // Si el backend retorna OK, permitir acceso
        setStatus(response.status === 'OK' ? 'ok' : 'nope');
      })
      .catch(() => {
        if (!mounted) return;
        setStatus('nope');
      });
    return () => { mounted = false; };
  }, []);

  if (status === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          {/* Spinner animado */}
          <div className="inline-block mb-4">
            <svg
              className="animate-spin h-12 w-12 text-blue-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
          
          {/* Texto */}
          <p className="text-gray-600 text-sm font-medium">
            Verificando sesión...
          </p>
        </div>
      </div>
    );
  }

  if (status === 'nope') {
    return <Navigate to="/loginPage" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
