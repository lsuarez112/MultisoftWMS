import { Routes, Route, Navigate } from 'react-router-dom';

import PrivateRoute from './guards/PrivateRoute';

import LoginPage from '@/pages/LoginPage';
import IndexPage from '@/pages/IndexPage';
import ComponentsDemoPage from '@/pages/ComponentsDemoPage';
import OrdersIndexPage from '@/modules/orders/pages/OrdersIndexPage';

export default function AppRouter() {
  return (
    <Routes>
      {/* Página principal - Redirige al módulo orders */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <OrdersIndexPage />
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

      {/* Página de login */}
      <Route path="/login" element={<LoginPage />} />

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
