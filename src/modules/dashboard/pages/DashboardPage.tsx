import { useNavigate } from 'react-router-dom';
import { MTSCard, MTSCardHeader, MTSCardContent, MTSIcon, AppLayout } from '@/components';
import { useTheme } from '@/theme/ThemeContext';
import { useAccess, type UserAccess } from '@/modules/auth/hooks/useAccess';

interface ModuleCard {
  title: string;
  description: string;
  icon: 'picking' | 'packing' | 'control' | 'remito';
  path: string;
  color: string;
  accessKey: keyof UserAccess;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { hasAccess } = useAccess();

  const allModules: ModuleCard[] = [
    {
      title: 'Picking',
      description: 'Procesar órdenes de picking, escanear ubicaciones y artículos, registrar cantidades piqueadas',
      icon: 'picking',
      path: '/pickingPage',
      color: 'bg-blue-500',
      accessKey: 'picking'
    },
    {
      title: 'Picking Control',
      description: 'Controlar el pickeo de documentos, verificar cantidades y calidad de los items piqueados',
      icon: 'control',
      path: '/pickingPage/control',
      color: 'bg-indigo-500',
      accessKey: 'pickingControl'
    },
    {
      title: 'Packing',
      description: 'Empaquetar pedidos completados, generar documentos de empaque y preparar para facturación',
      icon: 'packing',
      path: '/packingPage',
      color: 'bg-green-500',
      accessKey: 'packing'
    },
    {
      title: 'Control Armado',
      description: 'Controlar el armado de documentos, verificar completitud para posterior flujo de empaque',
      icon: 'control',
      path: '/packingPage/control',
      color: 'bg-yellow-500',
      accessKey: 'packingControl'
    },
    {
      title: 'Remito',
      description: 'Generar y gestionar remitos de entrega, controlar documentos de despacho',
      icon: 'remito',
      path: '/remitoPage',
      color: 'bg-orange-500',
      accessKey: 'remitos'
    }
  ];

  // Filtrar módulos según permisos del usuario
  const modules = allModules.filter(module => hasAccess(module.accessKey));

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Panel de control del sistema WMS"
    >
      {modules.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {modules.map((module) => (
            <MTSCard
              key={module.path}
              variant="elevated"
              padding="medium"
              className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105"
              onClick={() => navigate(module.path)}
            >
              <MTSCardHeader>
                <div className="flex items-center">
                  <div className={`p-3 rounded-lg ${module.color}`}>
                    <MTSIcon 
                      name={module.icon} 
                      size="large" 
                      color="white"
                    />
                  </div>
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
                  className="text-sm"
                  style={{ color: theme.palette.text.secondary }}
                >
                  {module.description}
                </p>
              </MTSCardContent>
            </MTSCard>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="text-6xl mb-4">🔒</div>
          <h3 
            className="text-xl font-semibold mb-2"
            style={{ color: theme.palette.text.primary }}
          >
            No tienes acceso a ningún módulo
          </h3>
          <p 
            className="text-sm text-center max-w-md"
            style={{ color: theme.palette.text.secondary }}
          >
            Contacta con el administrador del sistema para solicitar permisos de acceso a los módulos del WMS.
          </p>
        </div>
      )}
    </AppLayout>
  );
}
