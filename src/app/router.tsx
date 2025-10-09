import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './guards/PrivateRoute';
import ModuleGuard from './guards/ModuleGuard';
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
      <Route path="/pickingPage" element={<PrivateRoute><ModuleGuard module="picking"><PickingPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/pickingPage/items" element={<PrivateRoute><ModuleGuard module="picking"><PickingItemsPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/pickingPage/control" element={<PrivateRoute><ModuleGuard module="pickingControl"><ControlPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/pickingPage/control/items" element={<PrivateRoute><ModuleGuard module="pickingControl"><PickingControlItemsPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/packingPage" element={<PrivateRoute><ModuleGuard module="packing"><PackingPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/packingPage/document" element={<PrivateRoute><ModuleGuard module="packing"><PackingDocumentPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/packingPage/control" element={<PrivateRoute><ModuleGuard module="packingControl"><PackingControlPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/packingPage/control/document" element={<PrivateRoute><ModuleGuard module="packingControl"><PackingControlDocumentPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/controlPage" element={<PrivateRoute><ModuleGuard module="packingControl"><PackingControlPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/remitoPage" element={<PrivateRoute><ModuleGuard module="remitos"><RemitoPage /></ModuleGuard></PrivateRoute>} />
      <Route path="/test" element={<PrivateRoute><TestPage /></PrivateRoute>} />
      
      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
