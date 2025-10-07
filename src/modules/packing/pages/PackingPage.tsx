import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MTSCard,
  MTSCardContent,
  SearchInput,
  AppLayout,
  MTSIcon
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import type { PackingDocument, PackingClient } from '../api/packing.api';
import { PackingCard, ClientCard } from '../components';

export default function PackingPage() {
  const { showNotification, NotificationComponent } = useNotification();
  const navigate = useNavigate();

  // Estados
  const [documents, setDocuments] = useState<PackingDocument[]>([]);
  const [clients, setClients] = useState<PackingClient[]>([]);
  const [filteredItems, setFilteredItems] = useState<(PackingDocument | PackingClient)[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'documentos' | 'clientes'>('documentos');

  // Cargar datos al montar el componente
  useEffect(() => {
    loadUserView();
    loadPackingData();
  }, []);

  // Aplicar filtros cuando cambien los valores
  useEffect(() => {
    applyFilters();
  }, [documents, clients, searchTerm, viewMode]);

  // Handler para el buscador
  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  // Función para cargar la vista de usuario
  const loadUserView = async () => {
    try {
      const response = await API.packing.getUserView();
      if (response.data && response.data.userView) {
        setViewMode(response.data.userView);
      }
    } catch (error) {
      console.error('Error cargando vista de usuario:', error);
      // Mantener la vista por defecto si hay error
    }
  };

  // Función para cambiar la vista de usuario
  const handleViewModeChange = async (newViewMode: 'documentos' | 'clientes') => {
    try {
      await API.packing.setUserView(newViewMode);
      setViewMode(newViewMode);
      showNotification(`Vista cambiada a ${newViewMode === 'documentos' ? 'Documentos' : 'Clientes'}`, 'success');
    } catch (error) {
      console.error('Error cambiando vista de usuario:', error);
      showNotification('Error al cambiar la vista', 'error');
    }
  };

  const loadPackingData = async () => {
    setLoading(true);
    try {
      const response = await API.packing.getPackingData();
      
      if (response.data && response.data.documents) {
        setDocuments(response.data.documents);
        
        // Extraer clientes únicos de los documentos
        const uniqueClients = response.data.documents.reduce((acc: PackingClient[], doc) => {
          const existingClient = acc.find(c => c.id === doc.client.id);
          if (!existingClient) {
            acc.push(doc.client);
          }
          return acc;
        }, []);
        setClients(uniqueClients);
      }
      
        setLoading(false);
      showNotification('Datos de packing cargados correctamente', 'success');
    } catch (error) {
      console.error('Error cargando datos de packing:', error);
      showNotification('Error cargando los datos de packing', 'error');
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered: (PackingDocument | PackingClient)[] = [];

    // Seleccionar datos según el modo de vista
    if (viewMode === 'documentos') {
      filtered = [...documents];
    } else {
      // Para vista de clientes, agrupar documentos por cliente
      const clientsWithDocuments = clients.map(client => ({
        ...client,
        documents: documents.filter(doc => doc.client.id === client.id)
      })).filter(client => client.documents && client.documents.length > 0); // Solo mostrar clientes con documentos
      
      filtered = clientsWithDocuments;
    }

    // Filtro por término de búsqueda
    if (searchTerm && searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase().trim();
      
      filtered = filtered.filter(item => {
        if (viewMode === 'documentos') {
          const doc = item as PackingDocument;
          
          // Buscar en múltiples campos del documento
          const searchFields = [
            // Número completo del documento
            `${doc.letter}-${doc.prefix.padStart(4, '0')}-${doc.number}`.toLowerCase(),
            // Componentes individuales
            doc.letter?.toLowerCase(),
            doc.prefix?.toLowerCase(),
            doc.number?.toLowerCase(),
            // Información del cliente
            doc.client.description?.toLowerCase(),
            doc.client.id?.toLowerCase(),
            // Información adicional
            doc.zone?.toLowerCase(),
            doc.branch?.toLowerCase(),
            doc.observations?.toLowerCase(),
            // Fecha del documento
            doc.dates.document?.toLowerCase()
          ];
          
          return searchFields.some(field => field && field.includes(searchLower));
          
        } else {
          const client = item as PackingClient & { documents: PackingDocument[] };
          
          // Buscar en campos del cliente
          const clientFields = [
            client.description?.toLowerCase(),
            client.id?.toLowerCase()
          ];
          
          // Buscar en documentos del cliente
          const documentFields = client.documents?.flatMap(doc => [
            `${doc.letter}-${doc.prefix.padStart(4, '0')}-${doc.number}`.toLowerCase(),
            doc.letter?.toLowerCase(),
            doc.prefix?.toLowerCase(),
            doc.number?.toLowerCase(),
            doc.zone?.toLowerCase(),
            doc.branch?.toLowerCase(),
            doc.observations?.toLowerCase()
          ]) || [];
          
          const allFields = [...clientFields, ...documentFields];
          return allFields.some(field => field && field.includes(searchLower));
        }
      });
    }

    setFilteredItems(filtered);
  };

  const handleOpenPackingItems = async (item: PackingDocument | PackingClient) => {
    // Verificar si es un documento (tiene propiedades específicas de documento)
    if ('letter' in item && 'prefix' in item && 'number' in item) {
      const doc = item as PackingDocument;
      try {
        // Primero hacer POST a /packing/start para iniciar el proceso
        const startResponse = await API.packing.startPacking({ recno: doc.id });
        
        if (startResponse.status === 'OK' || startResponse.status === 'SUCCESS') {
          showNotification(`Iniciando packing del documento ${doc.letter || ''}-${(doc.prefix || '').padStart(4, '0')}-${doc.number || ''}`, 'success');
          navigate(`/packingPage/document?recno=${doc.id}`);
        } else {
          showNotification(startResponse.statusMsg || 'Error al iniciar el packing del documento', 'error');
        }
      } catch (error) {
        console.error('Error iniciando packing del documento:', error);
        showNotification('Error de conexión al iniciar el packing del documento', 'error');
      }
    } else {
      // Es un cliente - no navegamos, solo mostramos notificación
      const client = item as PackingClient;
      showNotification(`Cliente ${client.description} (${client.id}) - Use el botón "Ver Documentos" para expandir`, 'info');
    }
  };


  return (
    <AppLayout
      title="Packing"
      subtitle="Gestiona los procesos de empaque de productos"
    >
      <div className="space-y-6">
        {/* Filtros */}
        <MTSCard variant="elevated" padding="medium" className="mb-6">
          <MTSCardContent>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              {/* Buscador */}
              <div className="flex-1 w-full sm:w-auto">
                <SearchInput
                  label={viewMode === 'documentos' 
                    ? "Buscar por documento, cliente, zona o fecha" 
                    : "Buscar por cliente o código"
                  }
                  placeholder={viewMode === 'documentos' 
                    ? "Ej: N-0001-00112864, GEMINIS, PRUEBA..." 
                    : "Ej: GEMINIS, 00011..."
                  }
                  onSearch={handleSearch}
                  debounceDelay={500}
                />
          </div>

              {/* Radio buttons para vista */}
              <div className="flex gap-4 items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                  Agrupar Por:
                </span>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="viewMode"
                      value="documentos"
                      checked={viewMode === 'documentos'}
                      onChange={(e) => handleViewModeChange(e.target.value as 'documentos' | 'clientes')}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Documentos
                  </span>
                </label>
                
                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="viewMode"
                      value="clientes"
                      checked={viewMode === 'clientes'}
                      onChange={(e) => handleViewModeChange(e.target.value as 'documentos' | 'clientes')}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Clientes
                  </span>
                </label>
              </div>
            </div>
          </MTSCardContent>
        </MTSCard>

        {/* Lista de items */}
        <div className="mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {viewMode === 'documentos' ? 'Documentos' : 'Clientes'} ({filteredItems.length})
            </h2>
              {searchTerm && (
                <p className="text-sm text-gray-600 mt-1">
                  Resultados para: "<span className="font-medium">{searchTerm}</span>"
                </p>
              )}
            </div>
            {loading && (
              <div className="flex items-center text-gray-500">
                <MTSIcon name="settings" className="animate-spin mr-2" />
                Cargando...
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, index) => (
              <MTSCard key={index} className="animate-pulse">
                <MTSCardContent className="p-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </MTSCardContent>
              </MTSCard>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <MTSCard>
            <MTSCardContent className="p-8 text-center">
              {searchTerm ? (
                <>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No se encontraron resultados
                  </h3>
                  <p className="text-gray-600 mb-4">
                    No hay {viewMode === 'documentos' ? 'documentos' : 'clientes'} que coincidan con "<span className="font-medium">{searchTerm}</span>"
                  </p>
                  <p className="text-sm text-gray-500">
                    Intenta con otros términos de búsqueda o verifica la ortografía.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No hay {viewMode === 'documentos' ? 'documentos' : 'clientes'}
              </h3>
                  <p className="text-gray-600">
                    No se encontraron {viewMode === 'documentos' ? 'documentos' : 'clientes'} para mostrar.
              </p>
                </>
              )}
            </MTSCardContent>
          </MTSCard>
        ) : (
          <div className={viewMode === 'documentos' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"}>
            {filteredItems.map((item, index) => {
              if (viewMode === 'documentos') {
                const document = item as PackingDocument;
                return (
              <PackingCard
                    key={document.id || index}
                    item={document}
                    viewMode={viewMode}
                    onViewDetails={handleOpenPackingItems}
                  />
                );
              } else {
                const client = item as PackingClient & { documents: PackingDocument[] };
                return (
                  <ClientCard
                    key={client.id || index}
                    client={client}
                    documents={client.documents || []}
                    onDocumentClick={handleOpenPackingItems}
                  />
                );
              }
            })}
          </div>
        )}

        <NotificationComponent />
      </div>
    </AppLayout>
  );
}
