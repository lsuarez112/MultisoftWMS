import React from 'react';
import {
  MTSCard,
  MTSCardHeader,
  MTSCardContent,
  MTSButton,
  MTSBadge,
  MTSIcon,
  AppLayout
} from '@/components';
import { useTheme } from '@/theme/ThemeContext';

export default function InventoryPage() {
  const { theme } = useTheme();

  const inventoryStats = [
    {
      title: 'Total de Productos',
      value: '1,234',
      icon: 'package',
      color: theme.palette.primary.main
    },
    {
      title: 'Stock Bajo',
      value: '3',
      icon: 'alert-triangle',
      color: theme.palette.warning.main
    },
    {
      title: 'Sin Stock',
      value: '0',
      icon: 'x-circle',
      color: theme.palette.error.main
    },
    {
      title: 'Ubicaciones',
      value: '45',
      icon: 'map-pin',
      color: theme.palette.info.main
    }
  ];

  return (
    <AppLayout
      title="Inventario"
      subtitle="Gestión de productos y stock"
      showBackButton
    >
      <div className="space-y-6">
        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {inventoryStats.map((stat, index) => (
            <MTSCard key={index} variant="elevated" padding="medium">
              <MTSCardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: theme.palette.text.secondary }}
                    >
                      {stat.title}
                    </p>
                    <p
                      className="text-2xl font-bold mt-1"
                      style={{ color: theme.palette.text.primary }}
                    >
                      {stat.value}
                    </p>
                  </div>
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${stat.color}20` }}
                  >
                    <MTSIcon
                      name={stat.icon}
                      size="medium"
                      style={{ color: stat.color }}
                    />
                  </div>
                </div>
              </MTSCardContent>
            </MTSCard>
          ))}
        </div>

        {/* Acciones rápidas */}
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <h2 className="text-lg font-semibold">Acciones Rápidas</h2>
          </MTSCardHeader>
          <MTSCardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <MTSButton
                variant="outline"
                fullWidth
                leftIcon={<MTSIcon name="plus" size="small" />}
              >
                Agregar Producto
              </MTSButton>
              <MTSButton
                variant="outline"
                fullWidth
                leftIcon={<MTSIcon name="search" size="small" />}
              >
                Buscar Producto
              </MTSButton>
              <MTSButton
                variant="outline"
                fullWidth
                leftIcon={<MTSIcon name="bar-chart" size="small" />}
              >
                Reporte de Stock
              </MTSButton>
            </div>
          </MTSCardContent>
        </MTSCard>

        {/* Productos con stock bajo */}
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Productos con Stock Bajo</h2>
              <MTSBadge content="3" variant="warning" />
            </div>
          </MTSCardHeader>
          <MTSCardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: theme.palette.warning.light }}
                  >
                    <MTSIcon
                      name="package"
                      size="small"
                      style={{ color: theme.palette.warning.main }}
                    />
                  </div>
                  <div>
                    <p className="font-medium">Laptop HP Pavilion</p>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      SKU: LAP-001
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold" style={{ color: theme.palette.warning.main }}>
                    Stock: 2
                  </p>
                  <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                    Mínimo: 5
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: theme.palette.warning.light }}
                  >
                    <MTSIcon
                      name="package"
                      size="small"
                      style={{ color: theme.palette.warning.main }}
                    />
                  </div>
                  <div>
                    <p className="font-medium">Mouse Inalámbrico Logitech</p>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      SKU: MOU-002
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold" style={{ color: theme.palette.warning.main }}>
                    Stock: 1
                  </p>
                  <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                    Mínimo: 10
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: theme.palette.warning.light }}
                  >
                    <MTSIcon
                      name="package"
                      size="small"
                      style={{ color: theme.palette.warning.main }}
                    />
                  </div>
                  <div>
                    <p className="font-medium">Teclado Mecánico RGB</p>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      SKU: TEC-003
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold" style={{ color: theme.palette.warning.main }}>
                    Stock: 3
                  </p>
                  <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                    Mínimo: 8
                  </p>
                </div>
              </div>
            </div>
          </MTSCardContent>
        </MTSCard>
      </div>
    </AppLayout>
  );
}
