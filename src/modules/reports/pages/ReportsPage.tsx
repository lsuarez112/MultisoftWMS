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

export default function ReportsPage() {
  const { theme } = useTheme();

  const reportCategories = [
    {
      title: 'Reportes de Ventas',
      description: 'Análisis de ventas, tendencias y rendimiento',
      icon: 'trending-up',
      reports: [
        { name: 'Ventas Diarias', status: 'disponible' },
        { name: 'Ventas Mensuales', status: 'disponible' },
        { name: 'Productos Más Vendidos', status: 'disponible' }
      ]
    },
    {
      title: 'Reportes de Inventario',
      description: 'Estado del stock, movimientos y alertas',
      icon: 'package',
      reports: [
        { name: 'Stock Actual', status: 'disponible' },
        { name: 'Movimientos de Stock', status: 'disponible' },
        { name: 'Productos con Stock Bajo', status: 'disponible' }
      ]
    },
    {
      title: 'Reportes de Órdenes',
      description: 'Estado de órdenes y tiempos de entrega',
      icon: 'shopping-cart',
      reports: [
        { name: 'Órdenes Pendientes', status: 'disponible' },
        { name: 'Tiempo de Entrega', status: 'disponible' },
        { name: 'Órdenes Completadas', status: 'disponible' }
      ]
    }
  ];

  const recentReports = [
    {
      name: 'Ventas Diarias - 15/01/2025',
      type: 'Ventas',
      status: 'completado',
      size: '2.3 MB'
    },
    {
      name: 'Stock Actual - 14/01/2025',
      type: 'Inventario',
      status: 'completado',
      size: '1.8 MB'
    },
    {
      name: 'Órdenes Pendientes - 13/01/2025',
      type: 'Órdenes',
      status: 'completado',
      size: '0.9 MB'
    }
  ];

  return (
    <AppLayout
      title="Reportes"
      subtitle="Análisis y estadísticas del sistema"
      showBackButton
    >
      <div className="space-y-6">
        {/* Acciones rápidas */}
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <h2 className="text-lg font-semibold">Generar Reporte</h2>
          </MTSCardHeader>
          <MTSCardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <MTSButton
                variant="primary"
                fullWidth
                leftIcon={<MTSIcon name="download" size="small" />}
              >
                Reporte de Ventas
              </MTSButton>
              <MTSButton
                variant="primary"
                fullWidth
                leftIcon={<MTSIcon name="download" size="small" />}
              >
                Reporte de Inventario
              </MTSButton>
              <MTSButton
                variant="primary"
                fullWidth
                leftIcon={<MTSIcon name="download" size="small" />}
              >
                Reporte de Órdenes
              </MTSButton>
            </div>
          </MTSCardContent>
        </MTSCard>

        {/* Categorías de reportes */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {reportCategories.map((category, index) => (
            <MTSCard key={index} variant="elevated" padding="large">
              <MTSCardHeader>
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: theme.palette.primary.light }}
                  >
                    <MTSIcon
                      name={category.icon}
                      size="medium"
                      style={{ color: theme.palette.primary.main }}
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold">{category.title}</h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      {category.description}
                    </p>
                  </div>
                </div>
              </MTSCardHeader>
              <MTSCardContent>
                <div className="space-y-2">
                  {category.reports.map((report, reportIndex) => (
                    <div key={reportIndex} className="flex items-center justify-between p-2 rounded hover:bg-gray-50">
                      <span className="text-sm">{report.name}</span>
                      <MTSBadge
                        content={report.status}
                        variant="success"
                        size="small"
                      />
                    </div>
                  ))}
                </div>
                <MTSButton
                  variant="outline"
                  fullWidth
                  className="mt-4"
                  leftIcon={<MTSIcon name="eye" size="small" />}
                >
                  Ver Todos
                </MTSButton>
              </MTSCardContent>
            </MTSCard>
          ))}
        </div>

        {/* Reportes recientes */}
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Reportes Recientes</h2>
              <MTSButton
                variant="ghost"
                size="small"
                leftIcon={<MTSIcon name="refresh" size="small" />}
              >
                Actualizar
              </MTSButton>
            </div>
          </MTSCardHeader>
          <MTSCardContent>
            <div className="space-y-4">
              {recentReports.map((report, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: theme.palette.success.light }}
                    >
                      <MTSIcon
                        name="file-text"
                        size="small"
                        style={{ color: theme.palette.success.main }}
                      />
                    </div>
                    <div>
                      <p className="font-medium">{report.name}</p>
                      <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                        {report.type} • {report.size}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MTSBadge
                      content={report.status}
                      variant="success"
                      size="small"
                    />
                    <MTSButton
                      variant="ghost"
                      size="small"
                      leftIcon={<MTSIcon name="download" size="small" />}
                    >
                      Descargar
                    </MTSButton>
                  </div>
                </div>
              ))}
            </div>
          </MTSCardContent>
        </MTSCard>

        {/* Estadísticas de reportes */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <MTSCard variant="elevated" padding="medium">
            <MTSCardContent>
              <div className="text-center">
                <p
                  className="text-2xl font-bold"
                  style={{ color: theme.palette.primary.main }}
                >
                  8
                </p>
                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                  Generados Hoy
                </p>
              </div>
            </MTSCardContent>
          </MTSCard>

          <MTSCard variant="elevated" padding="medium">
            <MTSCardContent>
              <div className="text-center">
                <p
                  className="text-2xl font-bold"
                  style={{ color: theme.palette.success.main }}
                >
                  45
                </p>
                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                  Este Mes
                </p>
              </div>
            </MTSCardContent>
          </MTSCard>

          <MTSCard variant="elevated" padding="medium">
            <MTSCardContent>
              <div className="text-center">
                <p
                  className="text-2xl font-bold"
                  style={{ color: theme.palette.info.main }}
                >
                  2
                </p>
                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                  En Cola
                </p>
              </div>
            </MTSCardContent>
          </MTSCard>

          <MTSCard variant="elevated" padding="medium">
            <MTSCardContent>
              <div className="text-center">
                <p
                  className="text-2xl font-bold"
                  style={{ color: theme.palette.warning.main }}
                >
                  5
                </p>
                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                  Favoritos
                </p>
              </div>
            </MTSCardContent>
          </MTSCard>
        </div>
      </div>
    </AppLayout>
  );
}
