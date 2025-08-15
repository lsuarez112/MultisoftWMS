import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MTSButton,
  MTSCard,
  MTSCardHeader,
  MTSCardContent,
  MTSBadge,
  MTSIcon,
  MTSNotification
} from '@/components';
import { useTheme } from '@/theme/ThemeContext';
import { useAuth } from '@/modules/auth/hooks/useAuth';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBack?: () => void;
}

export default function AppLayout({ 
  children, 
  title, 
  subtitle, 
  showBackButton = false,
  onBack 
}: AppLayoutProps) {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="px-6 py-4 shadow-sm"
        style={{ backgroundColor: theme.palette.background.paper }}
      >
        <div className="flex items-center justify-between">
          {/* Logo y título */}
          <div className="flex items-center space-x-4">
            {showBackButton && (
              <MTSButton
                variant="ghost"
                size="small"
                onClick={handleBack}
                leftIcon={<MTSIcon name="arrow-left" size="small" />}
              >
                Volver
              </MTSButton>
            )}
            
            <div
              className="flex items-center justify-center w-10 h-10 rounded-lg cursor-pointer"
              style={{ backgroundColor: theme.palette.primary.main }}
              onClick={() => navigate('/')}
            >
              <span
                className="text-lg font-bold"
                style={{ color: theme.palette.primary.contrastText }}
              >
                MS
              </span>
            </div>
            
            <div>
              <h1
                className="text-xl font-bold"
                style={{ color: theme.palette.text.primary }}
              >
                {title || 'MultiSoft WMS'}
              </h1>
              <p
                className="text-sm"
                style={{ color: theme.palette.text.secondary }}
              >
                {subtitle || 'Sistema de Gestión de Almacén'}
              </p>
            </div>
          </div>

          {/* Acciones del header */}
          <div className="flex items-center space-x-4">
            {/* Botón de configuración */}
            <MTSButton
              variant="ghost"
              size="small"
              onClick={() => navigate('/settings')}
              leftIcon={<MTSIcon name="settings" size="small" />}
            >
              Configuración
            </MTSButton>

            {/* Notificaciones */}
            <div className="relative">
              <MTSButton
                variant="ghost"
                size="small"
                onClick={() => setShowNotifications(!showNotifications)}
                leftIcon={<MTSIcon name="bell" size="small" />}
              >
                <MTSBadge
                  content="3"
                  variant="error"
                  size="small"
                  className="absolute -top-1 -right-1"
                />
              </MTSButton>

              {/* Panel de notificaciones */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 z-50">
                  <MTSCard variant="elevated" padding="medium">
                    <MTSCardHeader>
                      <h3 className="font-semibold">Notificaciones</h3>
                    </MTSCardHeader>
                    <MTSCardContent>
                      <div className="space-y-3">
                        <MTSNotification
                          title="Orden completada"
                          message="La orden #12345 ha sido completada exitosamente"
                          type="success"
                          timestamp="2 min"
                        />
                        <MTSNotification
                          title="Stock bajo"
                          message="El producto 'Laptop HP' tiene stock bajo"
                          type="warning"
                          timestamp="15 min"
                        />
                        <MTSNotification
                          title="Nuevo pedido"
                          message="Se ha recibido un nuevo pedido #12346"
                          type="info"
                          timestamp="1 hora"
                        />
                      </div>
                    </MTSCardContent>
                  </MTSCard>
                </div>
              )}
            </div>

            {/* Menú de usuario */}
            <div className="relative">
              <MTSButton
                variant="ghost"
                size="small"
                onClick={() => setShowUserMenu(!showUserMenu)}
                rightIcon={<MTSIcon name="chevron-down" size="small" />}
              >
                <div className="flex items-center space-x-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold"
                    style={{ 
                      backgroundColor: theme.palette.primary.main,
                      color: theme.palette.primary.contrastText
                    }}
                  >
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden md:block">{user?.name || 'Usuario'}</span>
                </div>
              </MTSButton>

              {/* Menú desplegable */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-64 z-50">
                  <MTSCard variant="elevated" padding="medium">
                    <MTSCardContent>
                      <div className="space-y-3">
                        {/* Información del usuario */}
                        <div className="pb-3 border-b">
                          <div className="flex items-center space-x-3">
                            <div
                              className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-semibold"
                              style={{ 
                                backgroundColor: theme.palette.primary.main,
                                color: theme.palette.primary.contrastText
                              }}
                            >
                              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div>
                              <p className="font-semibold">{user?.name || 'Usuario'}</p>
                              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                                {user?.role || 'Usuario'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Opciones del menú */}
                        <div className="space-y-1">
                          <MTSButton
                            variant="ghost"
                            fullWidth
                            justifyContent="start"
                            leftIcon={<MTSIcon name="user" size="small" />}
                            onClick={() => navigate('/profile')}
                          >
                            Mi Perfil
                          </MTSButton>
                          
                          <MTSButton
                            variant="ghost"
                            fullWidth
                            justifyContent="start"
                            leftIcon={<MTSIcon name="settings" size="small" />}
                            onClick={() => navigate('/settings')}
                          >
                            Configuración
                          </MTSButton>
                          
                          <MTSButton
                            variant="ghost"
                            fullWidth
                            justifyContent="start"
                            leftIcon={<MTSIcon name="help-circle" size="small" />}
                            onClick={() => navigate('/help')}
                          >
                            Ayuda
                          </MTSButton>
                        </div>

                        {/* Separador */}
                        <div className="border-t pt-3">
                          <MTSButton
                            variant="ghost"
                            fullWidth
                            justifyContent="start"
                            leftIcon={<MTSIcon name="log-out" size="small" />}
                            onClick={handleLogout}
                            style={{ color: theme.palette.error.main }}
                          >
                            Cerrar Sesión
                          </MTSButton>
                        </div>
                      </div>
                    </MTSCardContent>
                  </MTSCard>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer
        className="px-6 py-4 border-t"
        style={{ 
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.divider
        }}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            <div
              className="flex items-center justify-center w-8 h-8 rounded-lg"
              style={{ backgroundColor: theme.palette.primary.main }}
            >
              <span
                className="text-sm font-bold"
                style={{ color: theme.palette.primary.contrastText }}
              >
                MS
              </span>
            </div>
            <p
              className="text-sm"
              style={{ color: theme.palette.text.secondary }}
            >
              © 2025 MultiSoft. Todos los derechos reservados.
            </p>
          </div>
          
          <div className="flex items-center space-x-6">
            <button
              className="text-sm hover:underline"
              style={{ color: theme.palette.text.secondary }}
              onClick={() => navigate('/privacy')}
            >
              Privacidad
            </button>
            <button
              className="text-sm hover:underline"
              style={{ color: theme.palette.text.secondary }}
              onClick={() => navigate('/terms')}
            >
              Términos
            </button>
            <button
              className="text-sm hover:underline"
              style={{ color: theme.palette.text.secondary }}
              onClick={() => navigate('/support')}
            >
              Soporte
            </button>
          </div>
        </div>
      </footer>

      {/* Overlay para cerrar menús */}
      {(showUserMenu || showNotifications) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowUserMenu(false);
            setShowNotifications(false);
          }}
        />
      )}
    </div>
  );
}
