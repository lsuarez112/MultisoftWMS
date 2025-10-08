import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import { AppLayout, MTSIcon, MTSCard, MTSBadge, MTSButton } from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import type { PackingControlDocument, PackingControlItem } from '../api/packing-control.api';

export default function PackingControlPage() {
  const { theme } = useTheme();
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
                <div className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="h-2 bg-gray-200 rounded mb-2"></div>
                  <div className="h-2 bg-gray-200 rounded"></div>
                </div>
              </MTSCard>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <MTSCard>
            <div className="p-8 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No hay documentos para controlar
              </h3>
              <p className="text-gray-600">
                No se encontraron documentos de packing pendientes de control
              </p>
            </div>
          </MTSCard>
        ) : (
          <div className="flex flex-col gap-4">
            {documents.map((document) => (
              <MTSCard key={document.id} variant="elevated" padding="none" className="hover:shadow-lg transition-shadow">
                <div className="p-3 sm:p-4 flex flex-col gap-3">
                  {/* BLOQUE 1: Header + ID + Cliente + Botón */}
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                        <h3 className="text-base font-semibold" style={{ color: theme.palette.text.primary }}>
                          {document.letter}-{document.prefix?.number?.padStart(4, '0') || '0000'}-{document.number}
                        </h3>
                        {(document as any).descStatus && (
                          <MTSBadge variant="info" size="small">
                            {(document as any).descStatus}
                          </MTSBadge>
                        )}
                      </div>
                      <p className="text-sm line-clamp-1" style={{ color: theme.palette.text.secondary }} title={`${document.client?.id || 'N/A'} - ${document.client?.description || 'Sin descripción'}`}>
                        {document.client?.id || 'N/A'} - {document.client?.description || 'Sin descripción'}
                      </p>
                    </div>
                    
                    <MTSButton
                      variant="primary"
                      size="small"
                      onClick={() => handleOpenDocument(document.id)}
                      className="flex-shrink-0"
                    >
                      <MTSIcon name="control" size="small" className="mr-1" />
                      Controlar
                    </MTSButton>
                  </div>

                  {/* BLOQUE 2: Metadata en chips */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                        title={`Centro de Costo: ${document.costCenter?.id || 'N/A'}`}
                        aria-label={`Centro de costo: ${document.costCenter?.id || 'N/A'}`}
                      >
                        <MTSIcon name="info" size="small" variant="solid" aria-hidden="true" />
                        <span className="font-medium whitespace-nowrap truncate">
                          C.C: {document.costCenter?.id || 'N/A'}
                        </span>
                      </div>
                    )}

                    {/* Chip: Items */}
                    <div 
                      className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                      style={{
                        backgroundColor: '#f9fafb',
                        borderColor: '#e5e7eb',
                        color: theme.palette.text.primary
                      }}
                      title={`Items: ${document.items?.length || 0}`}
                      aria-label={`Cantidad de items: ${document.items?.length || 0}`}
                    >
                      <MTSIcon name="package" size="small" variant="solid" aria-hidden="true" />
                      <span className="font-medium whitespace-nowrap">
                        {document.items?.length || 0}
                      </span>
                    </div>
                  </div>

                  {/* BLOQUE 3: Lista de items */}
                  <div className="space-y-2 pt-2 border-t border-gray-200">
                    <h4 className="text-xs font-medium uppercase tracking-wide" style={{ color: theme.palette.text.secondary }}>
                      Items del documento
                    </h4>
                    <div className="space-y-1.5">
                      {getSortedItems(document.items || []).map((item) => (
                        <div key={`${item.id}-${item.renglon}`} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2">
                              <span className="font-semibold text-sm" style={{ color: theme.palette.text.primary }}>
                                {item.code || 'N/A'}
                              </span>
                              <span className="text-xs truncate" style={{ color: theme.palette.text.secondary }}>
                                {item.description || 'Sin descripción'}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                            {/* Chip mini: Ubicación */}
                            <div 
                              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border"
                              style={{
                                backgroundColor: '#f9fafb',
                                borderColor: '#e5e7eb',
                                color: theme.palette.text.primary
                              }}
                              title={`Ubicación: ${item.location || 'N/A'}`}
                            >
                              <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
                              <span className="font-medium whitespace-nowrap text-[10px]">
                                {item.location || 'N/A'}
                              </span>
                            </div>
                            
                            {/* Chip mini: Depósito */}
                            <div 
                              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border"
                              style={{
                                backgroundColor: '#f9fafb',
                                borderColor: '#e5e7eb',
                                color: theme.palette.text.primary
                              }}
                              title={`Depósito: ${item.deposit || 'N/A'}`}
                            >
                              <MTSIcon name="building" size="small" variant="solid" aria-hidden="true" />
                              <span className="font-medium whitespace-nowrap text-[10px]">
                                {item.deposit || 'N/A'}
                              </span>
                            </div>
                            
                            {/* Badge de cantidad */}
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
                  </div>

                  {/* Observaciones (si existen) */}
                  {document.observations && (
                    <div className="pt-3 border-t border-gray-200">
                      <span 
                        className="text-xs font-medium uppercase tracking-wide"
                        style={{ color: theme.palette.text.secondary }}
                      >
                        Observaciones
                      </span>
                      <p className="text-sm mt-2" style={{ color: theme.palette.text.primary }}>
                        {document.observations}
                      </p>
                    </div>
                  )}
                </div>
              </MTSCard>
            ))}
          </div>
        )}

        <NotificationComponent />
      </div>
    </AppLayout>
  );
}
