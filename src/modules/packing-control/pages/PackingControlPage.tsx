import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout, MTSIcon, MTSCard, MTSCardContent, MTSBadge, MTSButton } from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import type { PackingControlDocument, PackingControlItem } from '../api/packing-control.api';

export default function PackingControlPage() {
  const navigate = useNavigate();
  const { showNotification, NotificationComponent } = useNotification();
  
  // Estados
  const [documents, setDocuments] = useState<PackingControlDocument[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar datos cuando el componente se monta
  useEffect(() => {
    loadPackingControlData();
  }, []);

  // Función para cargar datos de packing control
  const loadPackingControlData = async () => {
    setLoading(true);
    try {
      const response = await API.packingControl.getPackingControlData();
      
      if (response.data && response.data.documents) {
        setDocuments(response.data.documents);
      } else {
        showNotification('No se encontraron documentos para controlar', 'info');
      }
    } catch (error) {
      console.error('Error cargando datos de packing control:', error);
      showNotification('Error cargando los datos de control', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Ordenar items por renglon y eliminar duplicados
  const getSortedItems = (items: PackingControlItem[]) => {
    if (!items || !Array.isArray(items)) {
      return [];
    }
    
    return [...items]
      .filter((item, index, self) => 
        // Eliminar duplicados por id + renglon
        index === self.findIndex(t => t.id === item.id && t.renglon === item.renglon)
      )
      .sort((a, b) => parseInt(a.renglon || '0') - parseInt(b.renglon || '0'));
  };

  // Función para navegar al documento de control
  const handleOpenDocument = (documentId: string) => {
    navigate(`/packingPage/control/document?recno=${documentId}`);
  };

  return (
    <AppLayout
      title="Control de Packing"
      subtitle="Gestión y control de documentos de packing"
    >
      <div className="space-y-6">
        {/* Lista de documentos */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(6)].map((_, index) => (
              <MTSCard key={index} className="animate-pulse">
                <MTSCardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="h-2 bg-gray-200 rounded mb-2"></div>
                  <div className="h-2 bg-gray-200 rounded"></div>
                </MTSCardContent>
              </MTSCard>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <MTSCard>
            <MTSCardContent className="p-8 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No hay documentos para controlar
              </h3>
              <p className="text-gray-600">
                No se encontraron documentos de packing pendientes de control
              </p>
            </MTSCardContent>
          </MTSCard>
        ) : (
          <div className="space-y-4">
            {documents.map((document) => (
              <MTSCard key={document.id} className="hover:shadow-md transition-shadow">
                <MTSCardContent className="p-3">
                  {/* Header del documento */}
                  <div className="mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {document.letter}-{document.prefix?.number?.padStart(4, '0') || '0000'}-{document.number}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Cliente: {document.client?.id || 'N/A'} - {document.client?.description || 'Sin descripción'}
                    </p>
                  </div>

                  {/* Información adicional */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 text-sm">
                    {document.zone && (
                      <div>
                        <span className="font-medium text-gray-500">Zona:</span>
                        <p className="text-gray-700">{document.zone}</p>
                      </div>
                    )}
                    {document.branch && (
                      <div>
                        <span className="font-medium text-gray-500">Sucursal:</span>
                        <p className="text-gray-700">{document.branch}</p>
                      </div>
                    )}
                    {document.costCenter && (
                      <div>
                        <span className="font-medium text-gray-500">C.Costo:</span>
                        <p className="text-gray-700">{document.costCenter?.id || 'N/A'}</p>
                      </div>
                    )}
                    <div>
                      <span className="font-medium text-gray-500">Items:</span>
                      <p className="text-gray-700">{document.items?.length || 0}</p>
                    </div>
                    {(document as any).descStatus && (
                      <div className="md:col-span-2">
                        <span className="font-medium text-gray-500">Estado:</span>
                        <p className="text-gray-700">{(document as any).descStatus}</p>
                      </div>
                    )}
                  </div>

                  {/* Lista de items */}
                  <div className="space-y-1.5">
                    <h4 className="font-medium text-gray-700 mb-1.5">Items del documento:</h4>
                    {getSortedItems(document.items || []).map((item) => (
                      <div key={`${item.id}-${item.renglon}`} className="flex items-center justify-between p-1.5 bg-gray-50 rounded">
                        <div className="flex-1">
                          <span className="font-medium text-blue-800">{item.code || 'N/A'}</span>
                          <span className="ml-2 text-sm text-gray-600">{item.description || 'Sin descripción'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-gray-500">Ubicación: {item.location || 'N/A'}</span>
                          <span className="text-gray-500">Depósito: {item.deposit || 'N/A'}</span>
                          <MTSBadge 
                            variant={
                              (item.packed || 0) >= (item.quantity || 0) ? 'success' : 
                              (item.packed || 0) > 0 ? 'warning' : 'secondary'
                            }
                            size="small"
                          >
                            {item.packed || 0}/{item.quantityReq || 0}
                          </MTSBadge>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Observaciones */}
                  {document.observations && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <span className="text-sm font-medium text-gray-500">Observaciones:</span>
                      <p className="text-sm text-gray-700 mt-1">{document.observations}</p>
                    </div>
                  )}

                  {/* Botón de control */}
                  <div className="mt-3 pt-3 border-t border-gray-200 flex justify-end">
                    <MTSButton
                      variant="primary"
                      size="small"
                      onClick={() => handleOpenDocument(document.id)}
                    >
                      <MTSIcon name="control" size="small" className="mr-2" />
                      Controlar
                    </MTSButton>
                  </div>
                </MTSCardContent>
              </MTSCard>
            ))}
          </div>
        )}

        <NotificationComponent />
      </div>
    </AppLayout>
  );
}
