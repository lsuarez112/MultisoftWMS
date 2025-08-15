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

interface ModuleCard {
  id: string;
  title: string;
  description: string;
  icon: "warning" | "user" | "info" | "check" | "search" | "lock" | "eye" | "eye-off" | "email" | "phone" | "calendar" | "chevron-down" | "chevron-up" | "close";
  path: string;
  badge?: {
    text: string;
    variant: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  };
  stats?: {
    label: string;
    value: string;
  }[];
}

const modules: ModuleCard[] = [
  {
    id: 'orders',
    title: 'Órdenes',
    description: 'Gestiona órdenes de trabajo, pedidos y solicitudes',
    icon: 'user',
    path: '/orders',
    badge: {
      text: '5 pendientes',
      variant: 'warning'
    },
    stats: [
      { label: 'Pendientes', value: '5' },
      { label: 'En proceso', value: '12' },
      { label: 'Completadas', value: '28' }
    ]
  },
  {
    id: 'inventory',
    title: 'Inventario',
    description: 'Control de stock, productos y ubicaciones',
    icon: 'info',
    path: '/inventory',
    badge: {
      text: '3 bajos',
      variant: 'error'
    },
    stats: [
      { label: 'Productos', value: '1,234' },
      { label: 'Ubicaciones', value: '45' },
      { label: 'Stock bajo', value: '3' }
    ]
  },
  {
    id: 'reports',
    title: 'Reportes',
    description: 'Análisis, estadísticas y reportes del sistema',
    icon: 'check',
    path: '/reports',
    stats: [
      { label: 'Generados hoy', value: '8' },
      { label: 'Pendientes', value: '2' },
      { label: 'Favoritos', value: '5' }
    ]
  }
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleModuleClick = (path: string) => {
    navigate(path);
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
            <div
              className="flex items-center justify-center w-10 h-10 rounded-lg"
              style={{ backgroundColor: theme.palette.primary.main }}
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
                MultiSoft WMS
              </h1>
              <p
                className="text-sm"
                style={{ color: theme.palette.text.secondary }}
              >
                Sistema de Gestión de Almacén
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
            >
              <MTSIcon name="info" size="small" />
              Configuración
            </MTSButton>

            {/* Notificaciones */}
            <div className="relative">
              <MTSButton
                variant="ghost"
                size="small"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <MTSIcon name="info" size="small" />
                <span className="ml-2">Notificaciones</span>
                <MTSBadge
                  variant="error"
                  size="small"
                  className="absolute -top-1 -right-1"
                >
                  3
                </MTSBadge>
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
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                          <p className="font-medium text-green-800">Orden completada</p>
                          <p className="text-sm text-green-600">La orden #12345 ha sido completada exitosamente</p>
                          <p className="text-xs text-green-500 mt-1">2 min</p>
                        </div>
                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <p className="font-medium text-yellow-800">Stock bajo</p>
                          <p className="text-sm text-yellow-600">El producto 'Laptop HP' tiene stock bajo</p>
                          <p className="text-xs text-yellow-500 mt-1">15 min</p>
                        </div>
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <p className="font-medium text-blue-800">Nuevo pedido</p>
                          <p className="text-sm text-blue-600">Se ha recibido un nuevo pedido #12346</p>
                          <p className="text-xs text-blue-500 mt-1">1 hora</p>
                        </div>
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
                  <MTSIcon name="chevron-down" size="small" />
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
                             onClick={() => navigate('/profile')}
                           >
                             <MTSIcon name="user" size="small" />
                             <span className="ml-2">Mi Perfil</span>
                           </MTSButton>
                           
                           <MTSButton
                             variant="ghost"
                             fullWidth
                             onClick={() => navigate('/settings')}
                           >
                             <MTSIcon name="info" size="small" />
                             <span className="ml-2">Configuración</span>
                           </MTSButton>
                           
                           <MTSButton
                             variant="ghost"
                             fullWidth
                             onClick={() => navigate('/help')}
                           >
                             <MTSIcon name="info" size="small" />
                             <span className="ml-2">Ayuda</span>
                           </MTSButton>
                         </div>

                         {/* Separador */}
                         <div className="border-t pt-3">
                           <MTSButton
                             variant="ghost"
                             fullWidth
                             onClick={handleLogout}
                           >
                             <MTSIcon name="close" size="small" />
                             <span className="ml-2" style={{ color: theme.palette.error.main }}>Cerrar Sesión</span>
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
          {/* Título de bienvenida */}
          <div className="mb-8">
            <h2
              className="text-2xl font-bold mb-2"
              style={{ color: theme.palette.text.primary }}
            >
              ¡Bienvenido, {user?.name || 'Usuario'}!
            </h2>
            <p
              className="text-base"
              style={{ color: theme.palette.text.secondary }}
            >
              Selecciona un módulo para comenzar a trabajar
            </p>
          </div>

          {/* Tarjetas de módulos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => (
              <MTSCard
                key={module.id}
                variant="elevated"
                padding="large"
                className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
                onClick={() => handleModuleClick(module.path)}
              >
                <MTSCardHeader>
                  <div className="flex items-center justify-between">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: theme.palette.primary.light }}
                    >
                      <MTSIcon
                        name={module.icon}
                        size="medium"
                        color={theme.palette.primary.main}
                      />
                    </div>
                                         {module.badge && (
                       <MTSBadge
                         variant={module.badge.variant}
                         size="small"
                       >
                         {module.badge.text}
                       </MTSBadge>
                     )}
                  </div>
                </MTSCardHeader>
                
                <MTSCardContent>
                  <h3
                    className="text-lg font-semibold mb-2"
                    style={{ color: theme.palette.text.primary }}
                  >
                    {module.title}
                  </h3>
                  <p
                    className="text-sm mb-4"
                    style={{ color: theme.palette.text.secondary }}
                  >
                    {module.description}
                  </p>

                  {/* Estadísticas */}
                  {module.stats && (
                    <div className="grid grid-cols-3 gap-2">
                      {module.stats.map((stat, index) => (
                        <div key={index} className="text-center">
                          <p
                            className="text-lg font-bold"
                            style={{ color: theme.palette.primary.main }}
                          >
                            {stat.value}
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: theme.palette.text.secondary }}
                          >
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </MTSCardContent>
              </MTSCard>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        className="px-6 py-4 border-t"
        style={{ 
          backgroundColor: theme.palette.background.paper,
          borderColor: theme.palette.grey[200]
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
