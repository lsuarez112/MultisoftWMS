import { Routes, Route, Navigate } from 'react-router-dom';

import PrivateRoute from './guards/PrivateRoute';

import { LoginPage, ForgotPasswordPage } from '@/modules/auth';
import { ComponentsDemoPage } from '@/modules/components-demo';
import { OrdersIndexPage } from '@/modules/orders';
import { DashboardPage } from '@/modules/dashboard';
import { SettingsPage } from '@/modules/settings';
import { InventoryPage } from '@/modules/inventory';
import { ReportsPage } from '@/modules/reports';

export default function AppRouter() {
  return (
    <Routes>
      {/* Página principal - Dashboard */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        }
      />

      {/* Módulo de órdenes */}
      <Route
        path="/orders"
        element={
          <PrivateRoute>
            <OrdersIndexPage />
          </PrivateRoute>
        }
      />

      {/* Módulo de inventario */}
      <Route
        path="/inventory"
        element={
          <PrivateRoute>
            <InventoryPage />
          </PrivateRoute>
        }
      />

      {/* Módulo de reportes */}
      <Route
        path="/reports"
        element={
          <PrivateRoute>
            <ReportsPage />
          </PrivateRoute>
        }
      />

      {/* Página de configuración */}
      <Route
        path="/settings"
        element={
          <PrivateRoute>
            <SettingsPage />
          </PrivateRoute>
        }
      />

      {/* Página de login */}
      <Route path="/login" element={<LoginPage />} />

      {/* Página de recuperación de contraseña */}
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Página de demostración de componentes */}
      <Route
        path="/components-demo"
        element={
          <PrivateRoute>
            <ComponentsDemoPage />
          </PrivateRoute>
        }
      />

      {/* Cualquier ruta no definida redirige al login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
