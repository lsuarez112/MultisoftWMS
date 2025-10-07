import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Drawer } from '@mui/material';
import { MTSIcon, useNotification } from '@/components';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { useTheme } from '@/theme/ThemeContext';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const { theme } = useTheme();
  const { showNotification, NotificationComponent } = useNotification();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPickingDropdownOpen, setIsPickingDropdownOpen] = useState(false);
  const [dropdownTimeout, setDropdownTimeout] = useState<NodeJS.Timeout | null>(null);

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

  // Limpiar timeout al desmontar el componente
  useEffect(() => {
    return () => {
      if (dropdownTimeout) {
        clearTimeout(dropdownTimeout);
      }
    };
  }, [dropdownTimeout]);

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

  const isPickingActive = () => {
    return location.pathname.startsWith('/pickingPage');
  };

  const handleMouseEnter = () => {
    // Limpiar timeout si existe
    if (dropdownTimeout) {
      clearTimeout(dropdownTimeout);
      setDropdownTimeout(null);
    }
    setIsPickingDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    // Crear timeout para ocultar después de 500ms
    const timeout = setTimeout(() => {
      setIsPickingDropdownOpen(false);
    }, 500);
    setDropdownTimeout(timeout);
  };

  const menuItems = [
    { 
      name: 'Picking', 
      path: '/pickingPage', 
      icon: 'picking',
      hasSubmenu: true,
      submenu: [
        { name: 'Control', path: '/pickingPage/control', icon: 'control' }
      ]
    },
    { name: 'Armado', path: '/packingPage', icon: 'packing' },
    { name: 'Control', path: '/packingPage/control', icon: 'control' },
    { name: 'Remito', path: '/remitoPage', icon: 'remito' },
  ];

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
              <div key={item.path}>
                <button
                  onClick={() => {
                    navigate(item.path);
                    setIsDrawerOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left rounded-lg transition-all duration-200 hover:scale-105 ${
                    (item.hasSubmenu ? isPickingActive() : isActive(item.path))
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center">
                    <MTSIcon name={item.icon as any} size="small" className="mr-3" />
                    {item.name}
                  </div>
                  {item.hasSubmenu && (
                    <MTSIcon name="chevron-right" size="small" />
                  )}
                </button>
                
                {/* Submenú en móvil - expandible */}
                {item.hasSubmenu && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.submenu?.map((subItem) => (
                      <button
                        key={subItem.path}
                        onClick={() => {
                          navigate(subItem.path);
                          setIsDrawerOpen(false);
                        }}
                        className={`w-full flex items-center px-3 py-2 text-left rounded-lg transition-all duration-200 text-sm ${
                          isActive(subItem.path)
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        <MTSIcon name={subItem.icon as any} size="small" className="mr-3" />
                        {subItem.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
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
              <div
                key={item.path}
                className="relative"
                onMouseEnter={() => item.hasSubmenu && handleMouseEnter()}
                onMouseLeave={() => item.hasSubmenu && handleMouseLeave()}
              >
                <button
                  onClick={() => navigate(item.path)}
                  className={`capitalize transition-all duration-300 transform border-b-2 cursor-pointer hover:scale-105 flex items-center ${
                    (item.hasSubmenu ? isPickingActive() : isActive(item.path))
                      ? 'text-gray-800 border-blue-500'
                      : 'text-gray-600 border-transparent hover:text-gray-800 hover:border-blue-500'
                  }`}
                >
                  {item.name}
                  {item.hasSubmenu && (
                    <MTSIcon name="chevron-down" size="small" className="ml-1" />
                  )}
                </button>
                
                {/* Submenú desplegable */}
                {item.hasSubmenu && isPickingDropdownOpen && (
                  <div 
                    className="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    {item.submenu?.map((subItem) => (
                      <button
                        key={subItem.path}
                        onClick={() => {
                          navigate(subItem.path);
                          setIsPickingDropdownOpen(false);
                          if (dropdownTimeout) {
                            clearTimeout(dropdownTimeout);
                            setDropdownTimeout(null);
                          }
                        }}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors duration-200 flex items-center ${
                          isActive(subItem.path)
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <MTSIcon name={subItem.icon as any} size="small" className="mr-2" />
                        {subItem.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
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
