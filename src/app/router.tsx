import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './guards/PrivateRoute';
import LoginPage from '@/modules/auth/pages/LoginPage';
import ForgotPasswordPage from '@/modules/auth/pages/ForgotPasswordPage';
import DashboardPage from '@/modules/dashboard/pages/DashboardPage';
import OrdersIndexPage from '@/modules/orders/pages/OrdersIndexPage';
import InventoryPage from '@/modules/inventory/pages/InventoryPage';
import ReportsPage from '@/modules/reports/pages/ReportsPage';
import SettingsPage from '@/modules/settings/pages/SettingsPage';
import ComponentsDemoPage from '@/modules/components-demo/pages/ComponentsDemoPage';

// Páginas temporales para los nuevos módulos
const PickingPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Módulo de Picking</h1>
    <p>Contenido del módulo de picking en desarrollo...</p>
  </div>
);

const PackingPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Módulo de Packing</h1>
    <p>Contenido del módulo de packing en desarrollo...</p>
  </div>
);

const ControlPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Módulo de Control</h1>
    <p>Contenido del módulo de control en desarrollo...</p>
  </div>
);

const RemitoPage = () => (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-4">Módulo de Remito</h1>
    <p>Contenido del módulo de remito en desarrollo...</p>
  </div>
);

export default function AppRouter() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      
      {/* Rutas protegidas */}
      <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/orders" element={<PrivateRoute><OrdersIndexPage /></PrivateRoute>} />
      <Route path="/inventory" element={<PrivateRoute><InventoryPage /></PrivateRoute>} />
      <Route path="/reports" element={<PrivateRoute><ReportsPage /></PrivateRoute>} />
      <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
      <Route path="/components-demo" element={<PrivateRoute><ComponentsDemoPage /></PrivateRoute>} />
      
      {/* Nuevas rutas para los módulos del navbar */}
      <Route path="/picking" element={<PrivateRoute><PickingPage /></PrivateRoute>} />
      <Route path="/packing" element={<PrivateRoute><PackingPage /></PrivateRoute>} />
      <Route path="/control" element={<PrivateRoute><ControlPage /></PrivateRoute>} />
      <Route path="/remito" element={<PrivateRoute><RemitoPage /></PrivateRoute>} />
      
      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
