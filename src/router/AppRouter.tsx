import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '@/pages/LoginPage';
import IndexPage from '@/pages/IndexPage';

export default function AppRouter() {
  return (
    <Routes>
      {/* Página principal (Index) */}
      <Route path="/" element={<IndexPage />} />

      {/* Página de login */}
      <Route path="/login" element={<LoginPage />} />

      {/* Cualquier ruta no definida redirige al login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
