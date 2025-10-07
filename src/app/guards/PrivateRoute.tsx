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
    return <div>Verificando sesión…</div>;
  }

  if (status === 'nope') {
    return <Navigate to="/loginPage" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
