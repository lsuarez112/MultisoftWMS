import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  MTSCard,
  MTSCardContent,
  MTSButton,
  MTSBadge,
  AppLayout,
  MTSIcon
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import type { PackingControlDocument, PackingControlItem } from '../api/packing-control.api';

export default function PackingControlDocumentPage() {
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
        {/* Información del Cliente */}
        {document && (
          <MTSCard>
            <MTSCardContent className="p-3">
              <h2 className="text-base font-medium text-gray-900 mb-2">Información del Cliente</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                <div>
                  <span className="text-xs font-medium text-gray-500">Cliente:</span>
                  <p className="text-xs text-gray-700">{document.client?.id || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-500">Nombre:</span>
                  <p className="text-xs text-gray-700 truncate" title={document.client?.description || 'Sin descripción'}>
                    {document.client?.description || 'Sin descripción'}
                  </p>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-500">Estado:</span>
                  <div className="mt-1">
                    <MTSBadge variant="secondary" size="small">
                      {document.status || 'N/A'}
                    </MTSBadge>
                  </div>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-500">Zona:</span>
                  <p className="text-xs text-gray-700">{document.zone || '-'}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-500">Sucursal:</span>
                  <p className="text-xs text-gray-700">{document.branch || '-'}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-500">C.Costo:</span>
                  <p className="text-xs text-gray-700 truncate" title={document.costCenter ? `${document.costCenter.id} - ${document.costCenter.description}` : 'No especificado'}>
                    {document.costCenter?.id || '-'}
                  </p>
                </div>
              </div>
              {document.observations && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <span className="text-xs font-medium text-gray-500">Observaciones:</span>
                  <p className="text-xs text-gray-700 mt-1">{document.observations}</p>
                </div>
              )}
            </MTSCardContent>
          </MTSCard>
        )}

        {/* Controles de selección */}
        {!loading && sortedItems.length > 0 && (
          <MTSCard>
            <MTSCardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h3 className="text-lg font-medium text-gray-900">Control de Items</h3>
                  <MTSBadge variant="info" size="small">
                    {checkedItems.size} de {sortedItems.length} items controlados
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
            </MTSCardContent>
          </MTSCard>
        )}

        {/* Lista de items */}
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
        ) : sortedItems.length === 0 ? (
          <MTSCard>
            <MTSCardContent className="p-8 text-center">
              <MTSIcon name="archive-box" className="text-6xl text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No hay items
              </h3>
              <p className="text-gray-600">
                Este documento no tiene items para controlar
              </p>
            </MTSCardContent>
          </MTSCard>
        ) : (
          <div className="space-y-4">
            {sortedItems.map((item) => {
              const itemKey = `${item.id}-${item.renglon}`;
              const isChecked = checkedItems.has(itemKey);
              
              return (
                <MTSCard 
                  key={itemKey} 
                  className={`hover:shadow-md transition-all duration-200 ${
                    isChecked ? 'ring-2 ring-green-500 bg-green-50' : ''
                  }`}
                >
                  <MTSCardContent className="p-4">
                    <div className="flex items-center gap-4">
                      {/* Información del item */}
                      <div className="flex-1">
                        {/* Primera fila: Código y Descripción */}
                        <div className="flex items-center gap-4 mb-2">
                          <h3 className="font-semibold text-lg text-blue-800">
                            {item.code || 'N/A'}
                          </h3>
                          <p className="text-sm text-gray-800 font-medium flex-1">
                            {item.description || 'Sin descripción'}
                          </p>
                        </div>

                        {/* Segunda fila: Código alternativo */}
                        {item.alternativeCode && (
                          <div className="mb-3">
                            <p className="text-xs text-gray-600">
                              Alt: {item.alternativeCode}
                            </p>
                          </div>
                        )}

                        {/* Tercera fila: Ubicación y Depósito */}
                        <div className="flex gap-6 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">Ubicación:</span>
                            <span className="ml-1">{item.location || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="font-medium">Depósito:</span>
                            <span className="ml-1">{item.deposit || 'N/A'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Información de control - lado derecho */}
                      <div className="flex-shrink-0 flex flex-col items-end gap-2">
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
                        
                        {/* Estado de control */}
                        {isChecked ? (
                          <MTSBadge variant="success" size="small">
                            <MTSIcon name="check" size="small" className="mr-1" />
                            Controlado
                          </MTSBadge>
                        ) : (
                          <MTSBadge variant="secondary" size="small">
                            Pendiente
                          </MTSBadge>
                        )}
                        
                        {/* Checkbox de control */}
                        <input
                          type="checkbox"
                          id={`control-${itemKey}`}
                          checked={isChecked}
                          onChange={() => handleItemCheck(item.id, item.renglon)}
                          className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded cursor-pointer"
                        />
                      </div>
                    </div>
                  </MTSCardContent>
                </MTSCard>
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
