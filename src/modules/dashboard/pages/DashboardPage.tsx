import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MTSCard, MTSCardHeader, MTSCardContent, MTSIcon, AppLayout } from '@/components';
import { useTheme } from '@/theme/ThemeContext';

interface ModuleCard {
  title: string;
  description: string;
  icon: 'picking' | 'packing' | 'control' | 'remito' | 'orders' | 'inventory' | 'reports' | 'settings';
  path: string;
  stats?: {
    label: string;
    value: string;
    trend?: 'up' | 'down';
  };
  color: string;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();

  const modules: ModuleCard[] = [
    {
      title: 'Picking',
      description: 'Gestión de órdenes de picking y preparación de pedidos',
      icon: 'picking',
      path: '/picking',
      stats: {
        label: 'Órdenes pendientes',
        value: '24',
        trend: 'up'
      },
      color: 'bg-blue-500'
    },
    {
      title: 'Packing',
      description: 'Empaquetado y preparación para envío',
      icon: 'packing',
      path: '/packing',
      stats: {
        label: 'Pendientes de empaque',
        value: '12',
        trend: 'down'
      },
      color: 'bg-green-500'
    },
    {
      title: 'Control',
      description: 'Control de calidad y verificación de productos',
      icon: 'control',
      path: '/control',
      stats: {
        label: 'En revisión',
        value: '8',
        trend: 'up'
      },
      color: 'bg-yellow-500'
    },
    {
      title: 'Remito',
      description: 'Generación y gestión de remitos de entrega',
      icon: 'remito',
      path: '/remito',
      stats: {
        label: 'Remitos generados',
        value: '156',
        trend: 'up'
      },
      color: 'bg-purple-500'
    },
    {
      title: 'Órdenes',
      description: 'Gestión completa de órdenes de trabajo',
      icon: 'orders',
      path: '/orders',
      stats: {
        label: 'Órdenes activas',
        value: '45',
        trend: 'up'
      },
      color: 'bg-indigo-500'
    },
    {
      title: 'Inventario',
      description: 'Control de stock y gestión de productos',
      icon: 'inventory',
      path: '/inventory',
      stats: {
        label: 'Productos en stock',
        value: '1,234',
        trend: 'down'
      },
      color: 'bg-red-500'
    },
    {
      title: 'Reportes',
      description: 'Análisis y reportes de operaciones',
      icon: 'reports',
      path: '/reports',
      stats: {
        label: 'Reportes generados',
        value: '23',
        trend: 'up'
      },
      color: 'bg-teal-500'
    },
    {
      title: 'Configuración',
      description: 'Configuración del sistema y usuarios',
      icon: 'settings',
      path: '/settings',
      color: 'bg-gray-500'
    }
  ];

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Panel de control del sistema WMS"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {modules.map((module) => (
          <MTSCard
            key={module.path}
            variant="elevated"
            padding="medium"
            className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105"
            onClick={() => navigate(module.path)}
          >
            <MTSCardHeader>
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg ${module.color}`}>
                  <MTSIcon 
                    name={module.icon} 
                    size="large" 
                    color="white"
                  />
                </div>
                {module.stats?.trend && (
                  <div className={`text-sm font-medium ${
                    module.stats.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {module.stats.trend === 'up' ? '↗' : '↘'}
                  </div>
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
              
              {module.stats && (
                <div className="border-t pt-3" style={{ borderColor: theme.palette.grey[200] }}>
                  <div className="flex justify-between items-center">
                    <span 
                      className="text-xs"
                      style={{ color: theme.palette.text.secondary }}
                    >
                      {module.stats.label}
                    </span>
                    <span 
                      className="text-lg font-bold"
                      style={{ color: theme.palette.text.primary }}
                    >
                      {module.stats.value}
                    </span>
                  </div>
                </div>
              )}
            </MTSCardContent>
          </MTSCard>
        ))}
      </div>
    </AppLayout>
  );
}
