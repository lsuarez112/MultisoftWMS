import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Drawer } from '@mui/material';
import { MTSIcon, useNotification } from '@/components';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { useAccess } from '@/modules/auth/hooks/useAccess';
import { useTheme } from '@/theme/ThemeContext';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const { hasAccess } = useAccess();
  const { theme } = useTheme();
  const { showNotification, NotificationComponent } = useNotification();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Efecto para detectar scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const newIsScrolled = scrollTop > 5;
      setIsScrolled(newIsScrolled);
    };

    // Verificar estado inicial
    handleScroll();
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    showNotification('¡Sesión cerrada exitosamente!', 'success');
    
    // Esperar 1.5 segundos antes de redirigir para que se vea la notificación
    setTimeout(() => {
      navigate('/loginPage');
    }, 1500);
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  // Construir menú dinámicamente basado en permisos
  const allMenuItems = [
    { 
      name: 'Picking', 
      path: '/pickingPage', 
      icon: 'picking',
      accessKey: 'picking' as const
    },
    { 
      name: 'Picking Control', 
      path: '/pickingPage/control', 
      icon: 'control',
      accessKey: 'pickingControl' as const
    },
    { 
      name: 'Armado', 
      path: '/packingPage', 
      icon: 'packing',
      accessKey: 'packing' as const
    },
    { 
      name: 'Control Armado', 
      path: '/packingPage/control', 
      icon: 'control',
      accessKey: 'packingControl' as const
    },
    { 
      name: 'Remito', 
      path: '/remitoPage', 
      icon: 'remito',
      accessKey: 'remitos' as const
    },
  ];

  // Filtrar items según permisos
  const menuItems = allMenuItems.filter(item => hasAccess(item.accessKey));

  const actionItems = [
    { name: 'Configuración', icon: 'settings', action: () => navigate('/settingsPage') },
    { name: 'Log Out', icon: 'logout', action: handleLogout },
  ];

  const toggleDrawer = (open: boolean) => (event: React.KeyboardEvent | React.MouseEvent) => {
    if (
      event.type === 'keydown' &&
      ((event as React.KeyboardEvent).key === 'Tab' ||
        (event as React.KeyboardEvent).key === 'Shift')
    ) {
      return;
    }
    setIsDrawerOpen(open);
  };

  const DrawerList = () => (
    <div className="flex flex-col h-full w-80">
      {/* Header del drawer */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">
          Menú
        </h2>
        <button
          onClick={toggleDrawer(false)}
          className="p-2 text-gray-600 hover:text-gray-800 transition-colors duration-300"
        >
          <MTSIcon name="close" size="medium" />
        </button>
      </div>

      {/* Contenido del drawer */}
      <div className="flex-1 overflow-y-auto">
        {/* Menú principal */}
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
            Módulos
          </h3>
          <div className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setIsDrawerOpen(false);
                }}
                className={`w-full flex items-center px-3 py-2 text-left rounded-lg transition-all duration-200 hover:scale-105 ${
                  isActive(item.path)
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <MTSIcon name={item.icon as any} size="small" className="mr-3" />
                {item.name}
              </button>
            ))}
          </div>
        </div>

        {/* Acciones */}
        <div className="p-4 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
            Acciones
          </h3>
          <div className="space-y-2">
            {actionItems.map((item) => (
              <button
                key={item.name}
                onClick={() => {
                  item.action();
                  setIsDrawerOpen(false);
                }}
                className="w-full flex items-center px-3 py-2 text-left text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:scale-105"
              >
                <MTSIcon name={item.icon as any} size="small" className="mr-3" />
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Navbar Desktop */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${
        isScrolled 
          ? 'bg-white/95 backdrop-blur-md shadow-xl' 
          : 'bg-white shadow-md'
      }`}>
        <div className={`container flex items-center justify-between mx-auto transition-all duration-500 ease-in-out ${
          isScrolled ? 'py-3 px-6' : 'py-6 px-6'
        }`}>
          {/* Logo - Redirige al index */}
          <div 
            className="flex items-center cursor-pointer transition-all duration-300 hover:scale-105"
            onClick={() => navigate('/')}
            style={{ color: theme.palette.primary.main }}
          >
            <span className={`font-bold transition-all duration-500 ease-in-out ${
              isScrolled ? 'text-lg' : 'text-xl'
            }`}>
              MultiSoft WMS
            </span>
          </div>

          {/* Menú central - Solo visible en desktop */}
          <div className="hidden md:flex items-center space-x-8">
            {menuItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`capitalize transition-all duration-300 transform border-b-2 cursor-pointer hover:scale-105 ${
                  isActive(item.path)
                    ? 'text-gray-800 border-blue-500'
                    : 'text-gray-600 border-transparent hover:text-gray-800 hover:border-blue-500'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          {/* Acciones de la derecha - Solo visible en desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {actionItems.map((item) => (
              <button
                key={item.name}
                onClick={item.action}
                className="p-2 text-gray-600 hover:text-gray-800 transition-all duration-300 hover:scale-110 hover:rotate-3"
                title={item.name}
              >
                <MTSIcon name={item.icon as any} size="medium" />
              </button>
            ))}
          </div>

          {/* Botón hamburguesa - Solo visible en móvil */}
          <button
            className="md:hidden p-2 text-gray-600 hover:text-gray-800 transition-all duration-300 hover:scale-110 hover:rotate-90"
            onClick={toggleDrawer(true)}
          >
            <MTSIcon name="menu" size="medium" />
          </button>
        </div>
      </nav>

      {/* Drawer de MUI para móviles */}
      <Drawer
        anchor="right"
        open={isDrawerOpen}
        onClose={toggleDrawer(false)}
        sx={{
          '& .MuiDrawer-paper': {
            width: 320,
            boxSizing: 'border-box',
          },
        }}
      >
        <DrawerList />
      </Drawer>
      
      {/* Spacer para compensar el navbar fijo */}
      <div className={`transition-all duration-500 ease-in-out ${isScrolled ? 'h-16' : 'h-20'}`}></div>
      
      {/* Componente de notificación */}
      <NotificationComponent />
    </>
  );
}
