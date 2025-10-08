import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSButton,
  MTSBadge,
  AppLayout,
  MTSIcon
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import type { PackingControlDocument, PackingControlItem } from '../api/packing-control.api';

export default function PackingControlDocumentPage() {
  const { theme } = useTheme();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showNotification, NotificationComponent } = useNotification();

  // Estados
  const [document, setDocument] = useState<PackingControlDocument | null>(null);
  const [items, setItems] = useState<PackingControlItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados para control de items
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  // Obtener parámetros de la URL
  const documentId = searchParams.get('recno') || searchParams.get('id');

  // Cargar datos del documento cuando el componente se monta
  useEffect(() => {
    if (documentId) {
      loadPackingControlDocument();
    } else {
      showNotification('ID del documento no encontrado', 'error');
      navigate('/packingPage/control');
    }
  }, [documentId]);

  // Función para cargar datos del documento de packing control
  const loadPackingControlDocument = async () => {
    if (!documentId) return;
    
    setLoading(true);
    try {
      const response = await API.packingControl.getPackingControlData({ recno: documentId });
      
      if (response.data && response.data.documents && response.data.documents.length > 0) {
        const doc = response.data.documents[0]; // Solo debe haber un documento
        setDocument(doc);
        setItems(doc.items || []);
      } else {
        showNotification('Documento no encontrado', 'error');
        navigate('/packingPage/control');
      }
    } catch (error) {
      console.error('Error cargando documento de packing control:', error);
      showNotification('Error cargando el documento', 'error');
      navigate('/packingPage/control');
    } finally {
      setLoading(false);
    }
  };

  // Ordenar items por renglon y eliminar duplicados
  const sortedItems = [...items]
    .filter((item, index, self) => 
      // Eliminar duplicados por id + renglon
      index === self.findIndex(t => t.id === item.id && t.renglon === item.renglon)
    )
    .sort((a, b) => parseInt(a.renglon || '0') - parseInt(b.renglon || '0'));

  // Función para manejar el check de un item individual
  const handleItemCheck = (itemId: string, renglon: string) => {
    const itemKey = `${itemId}-${renglon}`;
    setCheckedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemKey)) {
        newSet.delete(itemKey);
      } else {
        newSet.add(itemKey);
      }
      return newSet;
    });
  };

  // Función para tildar todos los items
  const handleCheckAll = () => {
    const allItemKeys = sortedItems.map(item => `${item.id}-${item.renglon}`);
    setCheckedItems(new Set(allItemKeys));
  };

  // Función para destildar todos los items
  const handleUncheckAll = () => {
    setCheckedItems(new Set());
  };

  // Función para cerrar el control
  const handleCloseControl = async () => {
    if (!allItemsChecked || !document) return;

    try {
      const payload = {
        recno: document.id
      };

      const response = await API.packingControl.closePackingControl(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Control completado exitosamente',
          'success'
        );
        
        // Redirigir a la lista de control después de un breve delay
        setTimeout(() => {
          navigate('/packingPage/control');
        }, 1500);
      } else {
        showNotification(
          response.statusMsg || 'Error al cerrar el control',
          'error'
        );
      }
    } catch (error) {
      console.error('❌ Error cerrando control:', error);
      showNotification(
        'Error de conexión al cerrar el control',
        'error'
      );
    }
  };

  // Verificar si todos los items están tildados
  const allItemsChecked = sortedItems.length > 0 && sortedItems.every(item => 
    checkedItems.has(`${item.id}-${item.renglon}`)
  );

  // Verificar si algún item está tildado
  const someItemsChecked = checkedItems.size > 0;

  return (
    <AppLayout
      title="Control de Documento"
      subtitle={document ? `${document.letter}-${document.prefix?.number?.padStart(4, '0') || '0000'}-${document.number}` : 'Cargando...'}
    >
      <div className="space-y-6">
        {/* Header del Documento - REESTILIZADO */}
        {document && (
          <MTSCard variant="elevated" padding="none">
            <div className="p-4 sm:p-5 space-y-2">
              {/* LÍNEA 1: Documento ID + Estado */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h1 
                  className="text-xl sm:text-2xl font-bold tracking-tight"
                  style={{ color: theme.palette.text.primary }}
                >
                  {`${document.letter}-${document.prefix?.number?.padStart(4, '0') || '0000'}-${document.number}`}
                </h1>
                <MTSBadge 
                  variant="primary"
                  className="self-start sm:self-center"
                >
                  {document.status || 'N/A'}
                </MTSBadge>
              </div>

              {/* LÍNEA 2: Cliente */}
              <div className="flex flex-wrap gap-2">
                <div
                  className="chip-metadata flex items-center gap-2 px-3 py-2 rounded-full text-sm border"
                  style={{
                    backgroundColor: '#f9fafb',
                    borderColor: '#e5e7eb',
                    color: theme.palette.text.primary
                  }}
                  title={`Cliente: ${document.client?.description || 'Sin descripción'}`}
                  aria-label={`Cliente: ${document.client?.description || 'Sin descripción'}`}
                >
                  <MTSIcon name="user" size="small" variant="solid" aria-hidden="true" />
                  <div className="flex items-center gap-2">
                    <span className="font-semibold whitespace-nowrap">
                      {document.client?.id || 'N/A'}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-xs truncate max-w-[200px]" style={{ color: theme.palette.text.secondary }}>
                      {document.client?.description || 'Sin descripción'}
                    </span>
                  </div>
                </div>
              </div>

              {/* LÍNEA 3: Metadata en chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {/* Chip: Zona */}
                {document.zone && (
                  <div 
                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                    style={{
                      backgroundColor: '#f9fafb',
                      borderColor: '#e5e7eb',
                      color: theme.palette.text.primary
                    }}
                    title={`Zona: ${document.zone}`}
                    aria-label={`Zona: ${document.zone}`}
                  >
                    <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
                    <span className="font-medium whitespace-nowrap truncate">
                      {document.zone}
                    </span>
                  </div>
                )}

                {/* Chip: Sucursal */}
                {document.branch && (
                  <div 
                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                    style={{
                      backgroundColor: '#f9fafb',
                      borderColor: '#e5e7eb',
                      color: theme.palette.text.primary
                    }}
                    title={`Sucursal: ${document.branch}`}
                    aria-label={`Sucursal: ${document.branch}`}
                  >
                    <MTSIcon name="building" size="small" variant="solid" aria-hidden="true" />
                    <span className="font-medium whitespace-nowrap truncate">
                      {document.branch}
                    </span>
                  </div>
                )}

                {/* Chip: Centro de Costo */}
                {document.costCenter && (
                  <div 
                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                    style={{
                      backgroundColor: '#f9fafb',
                      borderColor: '#e5e7eb',
                      color: theme.palette.text.primary
                    }}
                    title={`Centro de Costo: ${document.costCenter.id} - ${document.costCenter.description}`}
                    aria-label={`Centro de costo: ${document.costCenter.id}`}
                  >
                    <MTSIcon name="info" size="small" variant="solid" aria-hidden="true" />
                    <span className="font-medium whitespace-nowrap truncate">
                      C.C: {document.costCenter.id}
                    </span>
                  </div>
                )}
              </div>

              {/* Observaciones (si existen) */}
              {document.observations && (
                <div className="pt-3 border-t border-gray-200">
                  <span 
                    className="text-xs font-medium uppercase tracking-wide"
                    style={{ color: theme.palette.text.secondary }}
                  >
                    Observaciones del Documento
                  </span>
                  <p className="text-sm mt-2" style={{ color: theme.palette.text.primary }}>
                    {document.observations}
                  </p>
                </div>
              )}
            </div>
          </MTSCard>
        )}

        {/* Controles de selección */}
        {!loading && sortedItems.length > 0 && (
          <MTSCard variant="elevated" padding="none">
            <div className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-base font-semibold" style={{ color: theme.palette.text.primary }}>
                    Control de Items
                  </h3>
                  <MTSBadge variant="info" size="small">
                    {checkedItems.size} / {sortedItems.length}
                  </MTSBadge>
                </div>
                <div className="flex gap-2">
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={handleCheckAll}
                    disabled={allItemsChecked}
                  >
                    Tildar Todos
                  </MTSButton>
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={handleUncheckAll}
                    disabled={!someItemsChecked}
                  >
                    Destildar Todos
                  </MTSButton>
                </div>
              </div>
            </div>
          </MTSCard>
        )}

        {/* Lista de items */}
        {loading ? (
          <div className="flex flex-col gap-4">
            {[...Array(6)].map((_, index) => (
              <MTSCard key={index} className="animate-pulse">
                <div className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="h-2 bg-gray-200 rounded mb-2"></div>
                  <div className="h-2 bg-gray-200 rounded"></div>
                </div>
              </MTSCard>
            ))}
          </div>
        ) : sortedItems.length === 0 ? (
          <MTSCard>
            <div className="p-8 text-center">
              <MTSIcon name="archive-box" className="text-6xl text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No hay items
              </h3>
              <p className="text-gray-600">
                Este documento no tiene items para controlar
              </p>
            </div>
          </MTSCard>
        ) : (
          <div className="flex flex-col gap-4">
            {sortedItems.map((item) => {
              const itemKey = `${item.id}-${item.renglon}`;
              const isChecked = checkedItems.has(itemKey);
              
              return (
                <div
                  key={itemKey}
                  style={{
                    backgroundColor: isChecked ? '#f0fdf4' : undefined
                  }}
                  className="rounded-lg"
                >
                  <MTSCard 
                    variant="elevated"
                    padding="none"
                    className={`hover:shadow-lg transition-all duration-200 ${
                      isChecked ? 'ring-2 ring-green-500' : ''
                    }`}
                  >
                  <div className="p-2.5 sm:p-3 flex flex-col gap-2">
                    {/* FILA 1: Header (Código + Badges + Checkbox) */}
                    <div className="flex items-center justify-between gap-2">
                      {/* Izquierda: Código */}
                      <div className="flex items-baseline gap-1.5">
                        <h3 
                          className="font-semibold text-base leading-none"
                          style={{ color: theme.palette.text.primary }}
                        >
                          {item.code || 'N/A'}
                        </h3>
                        {item.alternativeCode && (
                          <span 
                            className="text-xs leading-none"
                            style={{ color: theme.palette.text.secondary }}
                          >
                            ({item.alternativeCode})
                          </span>
                        )}
                      </div>

                      {/* Derecha: Cantidad + Estado + Checkbox */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {/* Badge de cantidad */}
                        <MTSBadge 
                          variant={
                            (item.packed || 0) >= (item.quantity || 0) ? 'success' : 
                            (item.packed || 0) > 0 ? 'warning' : 'secondary'
                          }
                          size="small"
                        >
                          {item.packed || 0}/{item.quantity || 0}
                        </MTSBadge>

                        {/* Badge de estado */}
                        {isChecked ? (
                          <MTSBadge variant="success" size="small">
                            ✓
                          </MTSBadge>
                        ) : (
                          <MTSBadge variant="secondary" size="small">
                            Pendiente
                          </MTSBadge>
                        )}

                        {/* Checkbox */}
                        <input
                          type="checkbox"
                          id={`control-${itemKey}`}
                          checked={isChecked}
                          onChange={() => handleItemCheck(item.id, item.renglon)}
                          className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded cursor-pointer flex-shrink-0"
                        />
                      </div>
                    </div>

                    {/* FILA 2: Descripción */}
                    <div>
                      <p 
                        className="text-sm leading-tight truncate"
                        style={{ color: theme.palette.text.secondary }}
                        title={item.description || 'Sin descripción'}
                      >
                        {item.description || 'Sin descripción'}
                      </p>
                    </div>

                    {/* FILA 3: Metadatos (Ubicación + Depósito) */}
                    <div className="flex items-center gap-2">
                      {/* Chip: Ubicación */}
                      <div 
                        className="chip-metadata flex items-center gap-1 px-2 py-1 rounded-full text-xs border flex-shrink-0"
                        style={{
                          backgroundColor: '#f9fafb',
                          borderColor: '#e5e7eb',
                          color: theme.palette.text.primary
                        }}
                        title={`Ubicación: ${item.location || 'N/A'}`}
                        aria-label={`Ubicación: ${item.location || 'N/A'}`}
                      >
                        <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
                        <span className="font-medium whitespace-nowrap">
                          {item.location || 'N/A'}
                        </span>
                      </div>

                      {/* Chip: Depósito */}
                      <div 
                        className="chip-metadata flex items-center gap-1 px-2 py-1 rounded-full text-xs border flex-shrink-0"
                        style={{
                          backgroundColor: '#f9fafb',
                          borderColor: '#e5e7eb',
                          color: theme.palette.text.primary
                        }}
                        title={`Depósito: ${item.deposit || 'N/A'}`}
                        aria-label={`Depósito: ${item.deposit || 'N/A'}`}
                      >
                        <MTSIcon name="building" size="small" variant="solid" aria-hidden="true" />
                        <span className="font-medium whitespace-nowrap">
                          {item.deposit || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                  </MTSCard>
                </div>
              );
            })}
          </div>
        )}

        {/* Botón de cerrar control */}
        {!loading && sortedItems.length > 0 && (
          <div className="flex justify-center">
            <MTSButton
              variant="primary"
              size="large"
              onClick={handleCloseControl}
              disabled={!allItemsChecked}
              className="min-w-[200px]"
            >
              {allItemsChecked ? (
                <>
                  <MTSIcon name="check" className="mr-2" />
                  Cerrar Control
                </>
              ) : (
                <>
                  <MTSIcon name="lock" className="mr-2" />
                  Controlar Todos los Items
                </>
              )}
            </MTSButton>
          </div>
        )}

        <NotificationComponent />
      </div>
    </AppLayout>
  );
}
