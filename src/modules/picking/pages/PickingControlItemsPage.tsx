import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import { AppLayout, MTSCard, MTSCardContent, MTSBadge, MTSButton, MTSIcon } from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { PickingControlAPI, type PickingControlItem, type PickingControlDocumentItem, type PickingControlItemDetail } from '../api/picking-control.api';

export default function PickingControlItemsPage() {
  const { theme } = useTheme();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showNotification, NotificationComponent } = useNotification();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [controlData, setControlData] = useState<PickingControlItem | null>(null);
  const [selectedItemForModal, setSelectedItemForModal] = useState<string | null>(null);
  const [returnToPickingModal, setReturnToPickingModal] = useState<{
    isOpen: boolean;
    itemCode: string | null;
    itemDescription: string | null;
    observation: string;
    reprocessReasons: string;
  }>({
    isOpen: false,
    itemCode: null,
    itemDescription: null,
    observation: '',
    reprocessReasons: ''
  });

  // Estado para finalizar control
  const [finalizeControlModal, setFinalizeControlModal] = useState<{
    isOpen: boolean;
    observation: string;
  }>({
    isOpen: false,
    observation: ''
  });

  // Obtener parámetros de la URL
  const prefix = searchParams.get('prefix') || '';
  const number = searchParams.get('number') || '';

  // Función para obtener los datos de control
  const fetchControlItems = async () => {
    if (!prefix || !number) {
      setError('Parámetros de picking no válidos');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await PickingControlAPI.getData({ prefix, number });
      
      if (response.status === 'OK') {
        
        // Obtener el primer picking de control
        const pickingControl = response.data?.pickingsControl?.[0];
        setControlData(pickingControl || null);
        
      // La observación del control se maneja solo en el modal
      } else {
        setError(response.statusMsg || 'Error al obtener items de control');
      }
    } catch (error) {
      console.error('❌ Error al obtener items de control:', error);
      setError('Error de conexión al obtener items de control');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchControlItems();
  }, [prefix, number]);

  // Función para volver a la página anterior
  const handleGoBack = () => {
    navigate('/pickingPage/control');
  };

  // Función para consolidar items por código de artículo
  const consolidateItems = () => {
    if (!controlData) return [];

    // Intentar diferentes estructuras de datos
    let documents: PickingControlDocumentItem[] = [];
    
    if (controlData.documents && Array.isArray(controlData.documents)) {
      documents = controlData.documents;
    } else if (Array.isArray(controlData)) {
      // Si controlData es directamente un array de documentos
      documents = controlData as PickingControlDocumentItem[];
    } else {
      return [];
    }


    const itemsMap = new Map<string, {
      code: string;
      description: string;
      alternativeCode: string;
      totalRequested: number;
      totalPicked: number;
      pickingObs: string;
      pickingStatus: string;
      reprocessQuantity: number;
      documents: Array<{
        documentId: string;
        documentType: string;
        letter: string;
        prefix: string;
        number: string;
        requestedQuantity: number;
        pickedQuantity: number;
        location: string;
        client: string;
        zone: string;
        reprocessReasons: string;
      }>;
    }>();

    // Recorrer todos los documentos y sus items
    documents.forEach((document: PickingControlDocumentItem) => {
      if (document.items) {
        document.items.forEach((item: PickingControlItemDetail) => {
          const key = item.code;
          
          if (itemsMap.has(key)) {
            // Si ya existe, solo sumar cantidades solicitadas
            const existing = itemsMap.get(key)!;
            existing.totalRequested += item.quantity;
            // El totalPicked se mantiene del primer registro (es compartido)
            existing.documents.push({
              documentId: document.id,
              documentType: document.docType,
              letter: document.letter,
              prefix: document.prefix,
              number: document.number,
              requestedQuantity: item.quantity,
              pickedQuantity: item.picked, // Individual por documento
              location: item.location,
              client: document.client?.description || 'Sin cliente',
              zone: document.zone || 'Sin zona',
              reprocessReasons: item.reprocessReasons
            });
          } else {
            // Si no existe, crear nuevo
            itemsMap.set(key, {
              code: item.code,
              description: item.description,
              alternativeCode: item.alternativeCode,
              totalRequested: item.quantity,
              totalPicked: item.picked, // Total compartido (del primer registro)
              pickingObs: item.pickingObs,
              pickingStatus: item.pickingStatus,
              reprocessQuantity: item.reprocessQuantity,
              documents: [{
                documentId: document.id,
                documentType: document.docType,
                letter: document.letter,
                prefix: document.prefix,
                number: document.number,
                requestedQuantity: item.quantity,
                pickedQuantity: item.picked, // Individual por documento
                location: item.location,
                client: document.client?.description || 'Sin cliente',
                zone: document.zone || 'Sin zona',
                reprocessReasons: item.reprocessReasons
              }]
            });
          }
        });
      }
    });

    return Array.from(itemsMap.values());
  };

  const consolidatedItems = consolidateItems();

  // Función para retornar item al pickeo
  const handleReturnToPicking = (itemCode: string, itemDescription: string) => {
    // Buscar el item para obtener el reprocessReasons y verificar el estado
    const item = consolidatedItems.find(item => item.code === itemCode);
    
    // Verificar que el item esté en estado CONTROLAR
    if (item?.pickingStatus !== 'CONTROLAR') {
      console.log('No se puede retornar item al pickeo:', {
        itemCode,
        currentStatus: item?.pickingStatus
      });
      showNotification('Solo se pueden retornar items en estado CONTROLAR', 'error');
      return;
    }
    
    const reprocessReasons = item?.documents[0]?.reprocessReasons || '';
    
    setReturnToPickingModal({
      isOpen: true,
      itemCode: itemCode,
      itemDescription: itemDescription,
      observation: reprocessReasons, // Precargar con el motivo anterior
      reprocessReasons: reprocessReasons
    });
  };

  const handleConfirmReturnToPicking = async () => {
    if (!returnToPickingModal.itemCode) return;
    
    try {
      // Llamada al API para retornar al pickeo
      const response = await PickingControlAPI.returnToPicking(
        {
          prefix,
          number,
          code: returnToPickingModal.itemCode
        },
        {
          reprocessReasons: returnToPickingModal.observation
        }
      );
      
      
      // Verificar si el reproceso fue exitoso
      if (response.status === 'OK') {
        // Cerrar modal
        setReturnToPickingModal({
          isOpen: false,
          itemCode: null,
          itemDescription: null,
          observation: '',
          reprocessReasons: ''
        });
        
        // Mostrar notificación de éxito
        showNotification('Item retornado al pickeo exitosamente. Recargando datos...', 'success');
        // Recargar datos para reflejar cambios
        await fetchControlItems();
        
      } else {
        // Mostrar mensaje de error
        console.error('❌ Error en el reproceso:', response.message);
        // TODO: Mostrar notificación de error
        // showNotification(response.message || 'Error al retornar item al pickeo', 'error');
      }
      
    } catch (error) {
      console.error('Error al retornar item al pickeo:', error);
      // TODO: Mostrar notificación de error
      // showNotification('Error de conexión al retornar item al pickeo', 'error');
    }
  };

  const handleCancelReturnToPicking = () => {
    setReturnToPickingModal({
      isOpen: false,
      itemCode: null,
      itemDescription: null,
      observation: '',
      reprocessReasons: ''
    });
  };

  const openDocumentsModal = (itemCode: string) => {
    setSelectedItemForModal(itemCode);
  };

  const closeDocumentsModal = () => {
    setSelectedItemForModal(null);
  };

  // Función para verificar si todos los items están en estado CONTROLAR
  const allItemsInControlState = () => {
    return consolidatedItems.every(item => item.pickingStatus === 'CONTROLAR');
  };

  // Función para abrir modal de finalización
  const handleFinalizeControl = () => {
    setFinalizeControlModal({
      isOpen: true,
      observation: controlData?.controlObservations || ''
    });
  };

  // Función para confirmar finalización
  const handleConfirmFinalizeControl = async () => {
    try {
      console.log('Finalizando control:', {
        prefix,
        number,
        observation: finalizeControlModal.observation
      });
      
      // Llamar al API para cerrar el control
      const response = await PickingControlAPI.closeControl({
        prefix,
        number,
        observation: finalizeControlModal.observation
      });
      
      if (response.status === 'OK') {
        // Cerrar modal
        setFinalizeControlModal({
          isOpen: false,
          observation: ''
        });
        
        // No hay observación externa que limpiar
        
        
        // Mostrar notificación de éxito
        showNotification('Control finalizado exitosamente. Redirigiendo a la página de control...', 'success');
        
        // Redirigir a la página de control después de unos segundos
        setTimeout(() => {
          navigate('/pickingPage/control');
        }, 2000);
      } else {
        console.error('❌ Error al finalizar el control:', response.message);
        // TODO: showNotification(`Error: ${response.message}`, 'error');
      }
      
    } catch (error) {
      console.error('❌ Error al finalizar el control:', error);
      // TODO: showNotification('Error al finalizar el control', 'error');
    }
  };

  // Función para cancelar finalización
  const handleCancelFinalizeControl = () => {
    setFinalizeControlModal({
      isOpen: false,
      observation: ''
    });
  };

  // Debug logs

  return (
    <AppLayout
      title="Control de Picking"
      subtitle="Verificación y validación de items"
    >
      <div className="space-y-6">
        {/* Header del Control - REESTILIZADO */}
        <MTSCard variant="elevated" padding="none">
          <div className="p-4 sm:p-5 space-y-4">
            {/* LÍNEA 1: Picking ID + Botón Volver */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h1 
                className="text-xl sm:text-2xl font-bold tracking-tight"
                style={{ color: theme.palette.text.primary }}
              >
                Control: {prefix}-{number}
              </h1>
              <MTSButton
                variant="outline"
                size="small"
                onClick={handleGoBack}
                className="self-start sm:self-center"
              >
                <MTSIcon name="back" size="small" />
                Volver al Control
              </MTSButton>
            </div>

            {/* LÍNEA 2: Usuario de Picking (si existe) */}
            {controlData?.pickingUserData && (
              <div className="space-y-2">
                <span 
                  className="text-xs font-medium uppercase tracking-wide"
                  style={{ color: theme.palette.text.secondary }}
                >
                  Usuario que realizó el picking
                </span>
                <div className="flex flex-wrap gap-2">
                  <div
                    className="chip-metadata flex items-center gap-2 px-3 py-2 rounded-full text-sm border"
                    style={{
                      backgroundColor: '#f9fafb',
                      borderColor: '#e5e7eb',
                      color: theme.palette.text.primary
                    }}
                    title={`Usuario: ${controlData.pickingUserData.name} ${controlData.pickingUserData.lastName}`}
                    aria-label={`Usuario: ${controlData.pickingUserData.name} ${controlData.pickingUserData.lastName}`}
                  >
                    <MTSIcon name="user" size="small" variant="solid" aria-hidden="true" />
                    <span className="font-semibold whitespace-nowrap">
                      {controlData.pickingUserData.name} {controlData.pickingUserData.lastName}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* LÍNEA 3: Progreso de Items */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center text-sm">
                <span 
                  className="font-medium"
                  style={{ color: theme.palette.text.secondary }}
                >
                  Progreso de Control
                </span>
                <span 
                  className="font-bold tabular-nums"
                  style={{ color: theme.palette.text.primary }}
                >
                  {loading ? 'Cargando...' : `${consolidatedItems.length} items`}
                </span>
              </div>
            </div>
          </div>
        </MTSCard>

        {/* Estado de carga */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent rounded-full mb-4"></div>
              <p className="text-lg" style={{ color: theme.palette.text.secondary }}>
                Cargando items de control...
              </p>
            </div>
          </div>
        )}

        {/* Estado de error */}
        {error && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="text-6xl mb-4">❌</div>
              <p className="text-lg text-red-600 mb-4">{error}</p>
              <MTSButton
                variant="primary"
                size="medium"
                onClick={handleGoBack}
              >
                Volver al Control
              </MTSButton>
            </div>
          </div>
        )}

        {/* Contenido cuando hay datos */}
        {!loading && !error && controlData && (
          <div className="space-y-6">
            {/* Items consolidados */}
            {consolidatedItems.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
                    Items a Controlar
                  </h2>
                  <MTSBadge variant="primary">
                    {consolidatedItems.length} items
                  </MTSBadge>
                </div>
                <div className="flex flex-col gap-4">
                  {consolidatedItems.map((item, index) => (
                    <MTSCard key={`${item.code}-${index}`} variant="elevated" padding="none" className="hover:shadow-lg transition-shadow">
                      <div className="p-3 sm:p-4 flex flex-col gap-3">
                        {/* BLOQUE 1: Header + Código + Badges Estado */}
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                              <h3 className="text-base font-semibold" style={{ color: theme.palette.text.primary }}>
                                {item.code}
                              </h3>
                              {item.alternativeCode && (
                                <span className="text-xs" style={{ color: theme.palette.text.secondary }}>
                                  ({item.alternativeCode})
                                </span>
                              )}
                              {item.reprocessQuantity > 0 && (
                                <MTSBadge variant="warning" size="small">
                                  Repickeado {item.reprocessQuantity}x
                                </MTSBadge>
                              )}
                            </div>
                            <p className="text-sm line-clamp-2" style={{ color: theme.palette.text.secondary }} title={item.description}>
                              {item.description}
                            </p>
                          </div>
                          
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {/* Estado de picking */}
                            {item.pickingStatus === 'PICKEANDO' ? (
                              <MTSBadge variant="warning" size="small">PICKEANDO</MTSBadge>
                            ) : item.pickingStatus === 'CONTROLAR' ? (
                              <MTSBadge variant="info" size="small">CONTROLAR</MTSBadge>
                            ) : (
                              <MTSBadge variant="secondary" size="small">{item.pickingStatus}</MTSBadge>
                            )}
                            
                            {/* Estado del item */}
                            {item.totalPicked === item.totalRequested ? (
                              <MTSBadge variant="success" size="small">Completo</MTSBadge>
                            ) : item.totalPicked > item.totalRequested ? (
                              <MTSBadge variant="info" size="small">Sobrepickeo</MTSBadge>
                            ) : item.totalPicked > 0 ? (
                              <MTSBadge variant="warning" size="small">Parcial</MTSBadge>
                            ) : (
                              <MTSBadge variant="error" size="small">Sin Pickear</MTSBadge>
                            )}
                          </div>
                        </div>

                        {/* BLOQUE 2: Metadata en chips */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {/* Chip: Solicitado */}
                          <div 
                            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                            style={{
                              backgroundColor: '#f9fafb',
                              borderColor: '#e5e7eb',
                              color: theme.palette.text.primary
                            }}
                            title={`Cantidad Solicitada: ${item.totalRequested}`}
                            aria-label={`Cantidad solicitada: ${item.totalRequested}`}
                          >
                            <MTSIcon name="package" size="small" variant="solid" aria-hidden="true" />
                            <span className="font-medium whitespace-nowrap">
                              Solic: {item.totalRequested}
                            </span>
                          </div>

                          {/* Chip: Pickeado */}
                          <div 
                            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                            style={{
                              backgroundColor: '#f9fafb',
                              borderColor: '#e5e7eb',
                              color: theme.palette.text.primary
                            }}
                            title={`Cantidad Pickeada: ${item.totalPicked}`}
                            aria-label={`Cantidad pickeada: ${item.totalPicked}`}
                          >
                            <MTSIcon name="check" size="small" variant="solid" aria-hidden="true" />
                            <span className="font-medium whitespace-nowrap">
                              Pick: {item.totalPicked}
                            </span>
                          </div>

                          {/* Chip: Ver Documentos */}
                          <button
                            onClick={() => openDocumentsModal(item.code)}
                            className="chip-metadata flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border cursor-pointer transition-all hover:bg-gray-100"
                            style={{
                              backgroundColor: '#f9fafb',
                              borderColor: '#e5e7eb',
                              color: theme.palette.text.primary
                            }}
                            title="Ver documentos asociados"
                            aria-label="Ver documentos asociados"
                          >
                            <MTSIcon name="info" size="small" variant="solid" aria-hidden="true" />
                            <span className="font-medium whitespace-nowrap">
                              Ver Docs
                            </span>
                          </button>

                          {/* Chip: Retornar al Pickeo */}
                          <button
                            onClick={() => handleReturnToPicking(item.code, item.description)}
                            disabled={item.pickingStatus !== 'CONTROLAR'}
                            className={`chip-metadata flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border transition-all ${
                              item.pickingStatus === 'CONTROLAR'
                                ? 'cursor-pointer hover:bg-gray-100'
                                : 'cursor-not-allowed opacity-50'
                            }`}
                            style={{
                              backgroundColor: '#f9fafb',
                              borderColor: '#e5e7eb',
                              color: theme.palette.text.primary
                            }}
                            title={item.pickingStatus === 'CONTROLAR' ? 'Retornar al Pickeo' : 'Solo se pueden retornar items en estado CONTROLAR'}
                            aria-label={item.pickingStatus === 'CONTROLAR' ? 'Retornar al pickeo' : 'No disponible para retornar'}
                          >
                            <MTSIcon name="back" size="small" variant="solid" aria-hidden="true" />
                            <span className="font-medium whitespace-nowrap">
                              Retornar
                            </span>
                          </button>
                        </div>

                        {/* Observación del picking (si existe) */}
                        {item.pickingObs && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2.5">
                            <p className="text-xs font-medium text-yellow-800 mb-1">
                              💬 Observación:
                            </p>
                            <p className="text-xs text-yellow-700">
                              {item.pickingObs}
                            </p>
                          </div>
                        )}
                      </div>
                    </MTSCard>
                  ))}
                </div>
              </div>
            )}

            {/* Estado vacío si no hay items */}
            {consolidatedItems.length === 0 && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="text-6xl mb-4">📦</div>
                  <h3 className="text-xl font-semibold mb-2" style={{ color: theme.palette.text.primary }}>
                    No hay items
                  </h3>
                  <p className="text-lg" style={{ color: theme.palette.text.secondary }}>
                    Este picking no tiene items para controlar
                  </p>
                </div>
              </div>
            )}

            {/* Botón de finalizar control - Solo si hay items */}
            {consolidatedItems.length > 0 && (
              <div className="mt-8">
                {/* Mensaje de estado cuando está deshabilitado */}
                {!allItemsInControlState() && (
                  <div className="mb-4 text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded p-3">
                    <MTSIcon name="warning" size="small" className="inline mr-2" />
                    Para finalizar el control, todos los items deben estar en estado "CONTROLAR"
                  </div>
                )}
                
                <div className="flex justify-end">
                  <MTSButton
                    variant="primary"
                    size="medium"
                    onClick={handleFinalizeControl}
                    disabled={!allItemsInControlState()}
                    className="flex items-center gap-2"
                  >
                    <MTSIcon name="check" size="small" />
                    Finalizar Control
                  </MTSButton>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
        {/* Modal de documentos */}
        {selectedItemForModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
              {/* Header del modal */}
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-semibold">
                  Documentos del Item: {selectedItemForModal}
                </h3>
                <button
                  onClick={closeDocumentsModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <MTSIcon name="close" size="small" />
                </button>
              </div>
              
              {/* Contenido del modal */}
              <div className="flex-1 overflow-y-auto p-4">
                {(() => {
                  const selectedItem = consolidatedItems.find(item => item.code === selectedItemForModal);
                  if (!selectedItem) return null;
                  
                  return (
                    <div className="space-y-3">
                      {selectedItem.documents.map((doc, docIndex) => (
                        <div key={docIndex} className="bg-gray-50 p-3 rounded border">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="font-medium text-sm">
                                {doc.letter}-{doc.prefix.padStart(4, '0')}-{doc.number}
                              </div>
                              <div className="text-gray-600 text-xs mt-1">
                                Cliente: {doc.client}
                              </div>
                              <div className="text-gray-500 text-xs">
                                Zona: {doc.zone || 'N/A'}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-blue-600 font-medium text-sm">
                                {doc.requestedQuantity} unidades
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
              
              {/* Footer del modal */}
              <div className="flex justify-end p-4 border-t">
                <MTSButton
                  variant="secondary"
                  size="medium"
                  onClick={closeDocumentsModal}
                >
                  Cerrar
                </MTSButton>
              </div>
            </div>
          </div>
        )}

        {/* Modal de confirmación para retornar al pickeo */}
        {returnToPickingModal.isOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              {/* Header del modal */}
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-semibold">
                  Retornar al Pickeo
                </h3>
                <button
                  onClick={handleCancelReturnToPicking}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <MTSIcon name="close" size="small" />
                </button>
              </div>
              
              {/* Contenido del modal */}
              <div className="p-4">
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    ¿Está seguro que desea enviar a re-pickear el item <strong>{returnToPickingModal.itemDescription}</strong> (<strong>{returnToPickingModal.itemCode}</strong>)?
                  </p>
                  <p className="text-xs text-gray-500">
                    Esta acción marcará el item para ser procesado nuevamente en el picking.
                  </p>
                </div>
                
                <div className="mb-4">
                  <label htmlFor="observation" className="block text-sm font-medium text-gray-700 mb-2">
                    Observación o motivo (opcional)
                  </label>
                  <textarea
                    id="observation"
                    value={returnToPickingModal.observation}
                    onChange={(e) => setReturnToPickingModal(prev => ({
                      ...prev,
                      observation: e.target.value
                    }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Ingrese el motivo del retorno al pickeo..."
                  />
                </div>
              </div>
              
              {/* Footer del modal */}
              <div className="flex justify-end gap-3 p-4 border-t">
                <MTSButton
                  variant="secondary"
                  size="medium"
                  onClick={handleCancelReturnToPicking}
                >
                  Cancelar
                </MTSButton>
                <MTSButton
                  variant="primary"
                  size="medium"
                  onClick={handleConfirmReturnToPicking}
                >
                  <MTSIcon name="back" size="small" className="mr-2" />
                  Retornar al Pickeo
                </MTSButton>
              </div>
            </div>
          </div>
        )}

        {/* Modal de confirmación para finalizar control */}
        {finalizeControlModal.isOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              {/* Header del modal */}
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-semibold">
                  Finalizar Control
                </h3>
                <button
                  onClick={handleCancelFinalizeControl}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <MTSIcon name="close" size="small" />
                </button>
              </div>
              
              {/* Contenido del modal */}
              <div className="p-4">
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    ¿Está seguro que desea finalizar el control del picking <strong>{prefix}-{number}</strong>?
                  </p>
                  <p className="text-xs text-gray-500">
                    Esta acción marcará el control como completado y no podrá ser modificado.
                  </p>
                </div>
                
                <div className="mb-4">
                  <label htmlFor="finalizeObservation" className="block text-sm font-medium text-gray-700 mb-2">
                    Observación del Control (opcional)
                  </label>
                  <textarea
                    id="finalizeObservation"
                    value={finalizeControlModal.observation}
                    onChange={(e) => setFinalizeControlModal(prev => ({
                      ...prev,
                      observation: e.target.value
                    }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Ingrese observaciones sobre el control realizado..."
                  />
                </div>
              </div>
              
              {/* Footer del modal */}
              <div className="flex justify-end gap-3 p-4 border-t">
                <MTSButton
                  variant="secondary"
                  size="medium"
                  onClick={handleCancelFinalizeControl}
                >
                  Cancelar
                </MTSButton>
                <MTSButton
                  variant="primary"
                  size="medium"
                  onClick={handleConfirmFinalizeControl}
                >
                  <MTSIcon name="check" size="small" className="mr-2" />
                  Finalizar Control
                </MTSButton>
              </div>
            </div>
          </div>
        )}

        {/* Componente de notificaciones */}
        <NotificationComponent />

      </AppLayout>
    );
  }
