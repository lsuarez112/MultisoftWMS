import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './guards/PrivateRoute';
import LoginPage from '@/modules/auth/pages/LoginPage';
import ForgotPasswordPage from '@/modules/auth/pages/ForgotPasswordPage';
import DashboardPage from '@/modules/dashboard/pages/DashboardPage';
import InventoryPage from '@/modules/inventory/pages/InventoryPage';
import ReportsPage from '@/modules/reports/pages/ReportsPage';
import SettingsPage from '@/modules/settings/pages/SettingsPage';
import ComponentsDemoPage from '@/modules/components-demo/pages/ComponentsDemoPage';
import PickingPage from '@/modules/picking/pages/PickingPage';
import PickingItemsPage from '@/modules/picking/pages/PickingItemsPage';
import ControlPage from '@/modules/picking/pages/ControlPage';
import PickingControlItemsPage from '@/modules/picking/pages/PickingControlItemsPage';
import PackingPage from '@/modules/packing/pages/PackingPage';
import PackingDocumentPage from '@/modules/packing/pages/PackingDocumentPage';
import { PackingControlPage, PackingControlDocumentPage } from '@/modules/packing-control';
import { RemitoPage } from '@/modules/remito';
import TestPage from '@/modules/test/pages/TestPage';

// Páginas temporales para los nuevos módulos

export default function AppRouter() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/loginPage" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      
      {/* Rutas protegidas */}
      <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/inventory" element={<PrivateRoute><InventoryPage /></PrivateRoute>} />
      <Route path="/reports" element={<PrivateRoute><ReportsPage /></PrivateRoute>} />
      <Route path="/settingsPage" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
      <Route path="/components-demo" element={<PrivateRoute><ComponentsDemoPage /></PrivateRoute>} />
      
      {/* Nuevas rutas para los módulos del navbar */}
      <Route path="/pickingPage" element={<PrivateRoute><PickingPage /></PrivateRoute>} />
      <Route path="/pickingPage/items" element={<PrivateRoute><PickingItemsPage /></PrivateRoute>} />
      <Route path="/pickingPage/control" element={<PrivateRoute><ControlPage /></PrivateRoute>} />
      <Route path="/pickingPage/control/items" element={<PrivateRoute><PickingControlItemsPage /></PrivateRoute>} />
      <Route path="/packingPage" element={<PrivateRoute><PackingPage /></PrivateRoute>} />
      <Route path="/packingPage/document" element={<PrivateRoute><PackingDocumentPage /></PrivateRoute>} />
      <Route path="/packingPage/control" element={<PrivateRoute><PackingControlPage /></PrivateRoute>} />
      <Route path="/packingPage/control/document" element={<PrivateRoute><PackingControlDocumentPage /></PrivateRoute>} />
      <Route path="/controlPage" element={<PrivateRoute><PackingControlPage /></PrivateRoute>} />
      <Route path="/remitoPage" element={<PrivateRoute><RemitoPage /></PrivateRoute>} />
      <Route path="/test" element={<PrivateRoute><TestPage /></PrivateRoute>} />
      
      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
