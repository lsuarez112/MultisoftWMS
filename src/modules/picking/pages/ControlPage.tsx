import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import { AppLayout } from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { PickingControlAPI, type PickingControlData, type PickingControlItem, type PickingControlDocumentItem } from '../api/picking-control.api';
import { ControlCard } from '../components';

export default function ControlPage() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { showNotification, NotificationComponent } = useNotification();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [controlData, setControlData] = useState<PickingControlData | null>(null);

  useEffect(() => {
    const fetchControlData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await PickingControlAPI.getData();

        if (response.status === 'OK') {
          // La respuesta tiene pickingsControl, no la estructura PickingControlData
          const dataToSet: PickingControlData = {
            pickings: response.data?.pickingsControl || [],
            documents: [],
            documentsCount: 0,
            pickingsCount: response.data?.pickingsControl?.length || 0
          };
          setControlData(dataToSet);
        } else {
          setError(response.statusMsg || 'Error al obtener datos');
        }
      } catch (error) {
        setError('Error de conexión al obtener datos');
      } finally {
        setLoading(false);
      }
    };

    fetchControlData();
  }, []);

  // Función para manejar clic en tarjeta
  const handleCardClick = async (item: PickingControlItem | PickingControlDocumentItem) => {
      try {
        // Hacer POST a /pickingcontrol/start
        const response = await PickingControlAPI.startControl({
          prefix: item.prefix,
          number: item.number
        });
 
        if (response.status === 'OK') {
          navigate(`/pickingPage/control/items?prefix=${item.prefix}&number=${item.number}`);
        } else {
          showNotification(`Error al iniciar control: ${response.message}`, 'error');
        }
      } catch (error) {
        showNotification('Error de conexión al iniciar control', 'error');
      }
  };

  // Combinar pickings y documents en un solo array para mostrar
  // Manejar diferentes estructuras de datos
  const getPickings = () => {
    if (!controlData) return [];

    // Si hay una propiedad 'pickings'
    if ('pickings' in controlData && Array.isArray(controlData.pickings)) {
      return controlData.pickings;
    }

    // Si hay una propiedad 'pickingsControl' (estructura anterior)
    if ('pickingsControl' in controlData && Array.isArray(controlData.pickingsControl)) {
      return controlData.pickingsControl;
    }

    // Si los datos vienen directamente como array
    if (Array.isArray(controlData)) {
      return controlData;
    }

    return [];
  };

  const getDocuments = () => {
    if (!controlData) return [];

    // Si hay una propiedad 'documents'
    if ('documents' in controlData && Array.isArray(controlData.documents)) {
      return controlData.documents;
    }

    return [];
  };

  const allItems: (PickingControlItem | PickingControlDocumentItem)[] = [
    ...getPickings(),
    ...getDocuments()
  ];


  return (
    <AppLayout
      title="Control de Picking"
      subtitle="Gestión y monitoreo de procesos de picking"
    >
      <div className="space-y-6">

        {/* Estado de carga */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent rounded-full mb-4"></div>
              <p className="text-lg" style={{ color: theme.palette.text.secondary }}>
                Cargando datos de control...
              </p>
            </div>
          </div>
        )}

        {/* Estado de error */}
        {error && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="text-6xl mb-4">❌</div>
              <p className="text-lg text-red-600">{error}</p>
            </div>
          </div>
        )}

        {/* Grid de tarjetas */}
        {!loading && !error && allItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allItems.map((item, index) => (
              <ControlCard
                key={`${item.prefix}-${item.number}-${index}`}
                item={item}
                onCardClick={handleCardClick}
              />
            ))}
          </div>
        )}

        {/* Estado vacío */}
        {!loading && !error && allItems.length === 0 && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: theme.palette.text.primary }}>
                No se encuentran Pickings para Controlar
              </h3>
              <p className="text-lg" style={{ color: theme.palette.text.secondary }}>
                No hay elementos de control disponibles en este momento
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Componente de notificaciones */}
      <NotificationComponent />
    </AppLayout>
  );
}
