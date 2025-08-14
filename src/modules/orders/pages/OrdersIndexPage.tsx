import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import { MTSCard, MTSCardHeader, MTSCardContent } from '@/components';

export default function OrdersIndexPage() {
  const { theme } = useTheme();

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: theme.palette.background.default }}>
      <div className="max-w-6xl mx-auto">
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <h1 
              className="text-3xl font-bold mb-2"
              style={{ color: theme.palette.text.primary }}
            >
              Módulo de Órdenes
            </h1>
            <p 
              className="text-lg"
              style={{ color: theme.palette.text.secondary }}
            >
              Bienvenido al sistema WMS - Gestión de Órdenes
            </p>
          </MTSCardHeader>
          <MTSCardContent>
            <div className="text-center py-8">
              <h2 
                className="text-2xl font-semibold mb-4"
                style={{ color: theme.palette.primary.main }}
              >
                ✅ Redirección Exitosa
              </h2>
              <p 
                className="text-lg"
                style={{ color: theme.palette.text.primary }}
              >
                Has sido autenticado correctamente y redirigido al módulo de órdenes.
              </p>
              <p 
                className="text-base mt-2"
                style={{ color: theme.palette.text.secondary }}
              >
                Aquí se mostrará el contenido del módulo de gestión de órdenes.
              </p>
            </div>
          </MTSCardContent>
        </MTSCard>
      </div>
    </div>
  );
}
