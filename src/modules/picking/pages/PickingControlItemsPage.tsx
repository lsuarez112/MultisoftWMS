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
      title={`Control de Picking ${prefix}-${number}`}
      subtitle="Detalle de items del picking de control"
    >
      <div className="space-y-6">
        {/* Botón de regreso */}
        <div className="flex justify-start">
          <button
            onClick={handleGoBack}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            ← Volver al Control
          </button>
        </div>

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
              <button
                onClick={handleGoBack}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Volver al Control
              </button>
            </div>
          </div>
        )}

        {/* Contenido cuando hay datos */}
        {!loading && !error && controlData && (
          <div className="space-y-6">
            {/* Items consolidados */}
            {consolidatedItems.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold" style={{ color: theme.palette.text.primary }}>
                  Items Consolidados ({consolidatedItems.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {consolidatedItems.map((item, index) => (
                    <MTSCard key={`${item.code}-${index}`} className="hover:shadow-md transition-shadow">
                      <MTSCardContent className="p-4">
                        <div className="space-y-3">
                          {/* Header del item */}
                          <div className="space-y-2">
                            {/* Primera fila: Código y cantidad de repiqueos */}
                            <div className="flex justify-between items-center">
                              <h3 className="font-semibold text-lg" style={{ color: theme.palette.text.primary }}>
                                {item.code}
                              </h3>
                              
                              {/* Información de repiqueo */}
                              {item.reprocessQuantity > 0 && (
                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                  Repickeado {item.reprocessQuantity} vez{item.reprocessQuantity > 1 ? 'es' : ''}
                                </span>
                              )}
                            </div>
                            
                            {/* Segunda fila: Descripción del artículo */}
                            <div>
                              <p className="text-sm text-gray-600 line-clamp-2">
                                {item.description}
                              </p>
                              {item.alternativeCode && (
                                <p className="text-xs text-gray-500 mt-1">
                                  Alt: {item.alternativeCode}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Cantidades totales */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
                              <p className="text-lg font-bold text-blue-700">{item.totalRequested}</p>
                              <p className="text-xs text-blue-600 font-medium">Solicitado</p>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                              <p className="text-lg font-bold text-green-700">{item.totalPicked}</p>
                              <p className="text-xs text-green-600 font-medium">Pickeado</p>
                            </div>
                          </div>


                          {/* Estados de picking y completitud */}
                          <div className="flex items-center justify-between">
                            {/* Estado de picking */}
                            <div>
                              {item.pickingStatus === 'PICKEANDO' ? (
                                <MTSBadge variant="warning">PICKEANDO</MTSBadge>
                              ) : item.pickingStatus === 'CONTROLAR' ? (
                                <MTSBadge variant="info">CONTROLAR</MTSBadge>
                              ) : (
                                <MTSBadge variant="secondary">{item.pickingStatus}</MTSBadge>
                              )}
                            </div>
                            
                            {/* Estado del item */}
                            <div>
                              {item.totalPicked === item.totalRequested ? (
                                <MTSBadge variant="success">Completo</MTSBadge>
                              ) : item.totalPicked > item.totalRequested ? (
                                <MTSBadge variant="info">Sobrepickeo</MTSBadge>
                              ) : item.totalPicked > 0 ? (
                                <MTSBadge variant="warning">Parcial</MTSBadge>
                              ) : (
                                <MTSBadge variant="error">Sin Pickear</MTSBadge>
                              )}
                            </div>
                          </div>

                          {/* Observación del picking */}
                          {item.pickingObs && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded p-2">
                              <p className="text-xs text-yellow-700 font-medium mb-1">Observación:</p>
                              <p className="text-xs text-yellow-800">{item.pickingObs}</p>
                            </div>
                          )}

                          {/* Botones de documentos y retorno */}
                          <div className="border-t pt-3">
                            <div className="grid grid-cols-2 gap-2">
                              {/* Botón para ver documentos */}
                              <button
                                onClick={() => openDocumentsModal(item.code)}
                                className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors py-2 px-3 border border-blue-200 rounded hover:bg-blue-50 cursor-pointer"
                              >
                                Ver Documentos
                              </button>
                              
                              {/* Botón para retornar al pickeo */}
                              <button
                                onClick={() => handleReturnToPicking(item.code, item.description)}
                                disabled={item.pickingStatus !== 'CONTROLAR'}
                                className={`flex items-center justify-center p-2 border rounded transition-colors ${
                                  item.pickingStatus === 'CONTROLAR'
                                    ? 'border-gray-300 hover:bg-gray-50 cursor-pointer'
                                    : 'border-gray-200 bg-gray-100 cursor-not-allowed opacity-50'
                                }`}
                                title={item.pickingStatus === 'CONTROLAR' ? 'Retornar al Pickeo' : 'Solo se pueden retornar items en estado CONTROLAR'}
                              >
                                <MTSIcon name="back" size="small" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </MTSCardContent>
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
