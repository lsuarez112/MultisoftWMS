import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSCardHeader,
  MTSCardContent,
  MTSButton,
  MTSBadge,
  SearchInput,
  PickingFilters,
  AppLayout
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import { PickingDataProcessor } from '@/modules/picking/api/picking.api';
import type { PickingConsolidado, DocumentConsolidado, DocumentItem } from '@/modules/picking/api/picking.api';
import type { Deposito } from '@/modules/settings/api/settings.api';
import { PickingCard, PickingCardLoader } from '@/modules/picking/components';


export default function PickingPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { showNotification, NotificationComponent } = useNotification();

  // Estados para los datos del usuario
  const [userData, setUserData] = useState<{
    deposit?: string;
    locations?: string;
  } | null>(null);
  const [loadingUser, setLoadingUser] = useState(false);

  // Estados para depósitos
  const [depositos, setDepositos] = useState<Deposito[]>([]);
  const [loadingDepositos, setLoadingDepositos] = useState(false);

  // Estados para datos de picking
  const [loadingPickingData, setLoadingPickingData] = useState(false);

  // Estados para datos reales de picking
  const [pickingsConsolidados, setPickingsConsolidados] = useState<PickingConsolidado[]>([]);
  const [documentsConsolidados, setDocumentsConsolidados] = useState<DocumentConsolidado[]>([]);

  // Estado para mantener los datos originales de DocumentItem (necesario para acceder a los IDs de documentos)
  const [documentItemsOriginales, setDocumentItemsOriginales] = useState<DocumentItem[]>([]);

  // Estado para configuración de consolidación de documentos
  const [consolidateDocuments, setConsolidateDocuments] = useState<boolean>(true);

  // Estados para filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [filterZona, setFilterZona] = useState('');
  const [filterPrioridad, setFilterPrioridad] = useState('');
  const [filterDeposit, setFilterDeposit] = useState('');
  const [filterLocation, setFilterLocation] = useState('');

  // Estados separados para cada sección
  const [selectedPickingsListos, setSelectedPickingsListos] = useState<string[]>([]);
  const [expandedPickingsEnPickeo, setExpandedPickingsEnPickeo] = useState<string | null>(null);

  // Estado para loading del botón de procesar
  const [isProcessing, setIsProcessing] = useState(false);

  // useEffect #1: Solo cargar usuario
  useEffect(() => {
    loadUserData();
  }, []);

  // useEffect #2: Cargar depósitos cuando el usuario esté listo ya que hay que setear el predefinido
  useEffect(() => {
    if (userData && !loadingUser) {
      loadDeposits();
    }
  }, [userData, loadingUser]);

  // useEffect #3: Cargar datos de picking cuando se carguen los datos del usuario
  useEffect(() => {
    if (userData && depositos.length > 0 && !loadingUser && !loadingDepositos) {
      callPickingData();
    }
  }, [userData, depositos, loadingUser, loadingDepositos]);

  // useEffect #4: Cargar documentos cuando cambien los filtros
  useEffect(() => {
    if (userData && depositos.length > 0 && !loadingUser && !loadingDepositos) {
      callPickingDocuments();
    }
  }, [userData, depositos, loadingUser, loadingDepositos, filterDeposit, filterLocation]);

  // Mostrar en consola cuando se completan todos los pasos
  useEffect(() => {
    if (userData && depositos.length > 0 && !loadingUser && !loadingDepositos) {
      // Todos los pasos de carga completados
    }
  }, [userData, depositos, loadingUser, loadingDepositos, filterDeposit, filterLocation]);

  // Función para cargar datos del usuario desde /auth/me
  const loadUserData = async () => {
    setLoadingUser(true);
    try {
      const response = await API.auth.me();

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        const userInfo = response.user;
        if (userInfo && userInfo.isLogged) {
          setUserData({
            deposit: userInfo.deposit,
            locations: userInfo.locations || ''
          });

          // Setear filtros por defecto basados en el usuario
          if (userInfo.deposit) {
            setFilterDeposit(userInfo.deposit);
          }

          if (userInfo.locations) {
            // Si tiene ubicaciones específicas, setear el filtro
            setFilterLocation(userInfo.locations);
          }
        }
      }
    } catch (error) {
      showNotification('Error al cargar los datos del usuario', 'error');
    } finally {
      setLoadingUser(false);
    }
  };

  // Función para cargar depósitos desde /config/depositos
  const loadDeposits = async () => {
    setLoadingDepositos(true);
    try {
      const response = await API.settings.getDepositos();

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        const depositosData = response.data?.deposits || [];
        setDepositos(depositosData);

        // Si no hay filtro de depósito seteado, usar el primero disponible
        if (!filterDeposit && depositosData.length > 0) {
          const primerDeposito = depositosData[0];
          setFilterDeposit(primerDeposito.id);
        }
      }
    } catch (error) {
      showNotification('Error al cargar los depósitos', 'error');
    } finally {
      setLoadingDepositos(false);
    }
  };

  // Función para llamar al endpoint /picking/data (independiente de filtros)
  const callPickingData = async () => {
    setLoadingPickingData(true);
    try {
      // No usar filtros de depósito y ubicación para pickings
      const response = await API.picking.getPickingData();

      // Procesar datos reales usando PickingDataProcessor
      if ((response.status === 'OK' || response.status === 'SUCCESS') && response.data) {
        // Procesar pickings (primera sección)
        if (response.data.pickings && response.data.pickings.length > 0) {
          const pickingsConsolidadosData = response.data.pickings.map(picking =>
            PickingDataProcessor.procesarPicking(picking)
          );

          setPickingsConsolidados(pickingsConsolidadosData);
        }
      } else if (response.status === 'ERROR') {
        console.error('Error en la respuesta de picking:', response.statusMsg);
      }

    } catch (error) {
      showNotification('Error al cargar los datos de picking', 'error');
    } finally {
      setLoadingPickingData(false);
    }
  };

  // Función para cargar documentos listos para pickear
  const callPickingDocuments = async () => {
    setLoadingPickingData(true);
    try {
      const params: any = {};

      if (filterDeposit) {
        params.deposit = filterDeposit;
      }

      if (filterLocation) {
        params.location = filterLocation;
      }

      const response = await API.picking.getPickingDocuments(params);

      // Procesar datos reales usando PickingDataProcessor
      if ((response.status === 'OK' || response.status === 'SUCCESS') && response.data) {
        // Extraer configuración de consolidación de documentos
        if (response.config && response.config.consolidateDocuments !== undefined) {
          setConsolidateDocuments(response.config.consolidateDocuments);
        }

        // Procesar documents (segunda sección)
        if (response.data.documents && response.data.documents.length > 0) {
          // Guardar los datos originales para acceder a los IDs de documentos
          setDocumentItemsOriginales(response.data.documents);

          const documentsConsolidadosData = PickingDataProcessor.agruparDocumentosPorConsolidated(
            response.data.documents
          );

          setDocumentsConsolidados(documentsConsolidadosData);
        }
      } else if (response.status === 'ERROR') {
        console.error('Error en la respuesta de documentos:', response.statusMsg);
      }

    } catch (error) {
      showNotification('Error al cargar los documentos de picking', 'error');
    } finally {
      setLoadingPickingData(false);
    }
  };

  // Función para manejar selección de tarjetas en "Listos para Pickear" (múltiple)
  const handleCardSelectionListos = (item: PickingConsolidado | DocumentConsolidado) => {
    const itemId = 'prefix' in item ? `${item.prefix}-${item.number}` : item.consolidatedId;
    setSelectedPickingsListos(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  // Función para calcular si un picking tiene prioridad
  const calcularPrioridadPicking = (item: PickingConsolidado): boolean => {
    if (!item.documentos || item.documentos.length === 0) return false;

    return item.documentos.some((document: any) =>
      document.items && document.items.some((itemDetail: any) => itemDetail.hasPriority === true)
    );
  };

  // Función para calcular si un documento consolidado tiene prioridad
  const calcularPrioridadDocumento = (item: DocumentConsolidado): boolean => {
    if (!item.documentos || item.documentos.length === 0) return false;

    return item.documentos.some((document: any) =>
      document.items && document.items.some((itemDetail: any) => itemDetail.hasPriority === true)
    );
  };

  // Función para calcular si un documento individual tiene prioridad
  const calcularPrioridadDocumentoIndividual = (document: DocumentItem): boolean => {
    if (!document.items || document.items.length === 0) return false;

    return document.items.some((itemDetail: any) => itemDetail.hasPriority === true);
  };

  // Función para convertir DocumentItem individual a formato compatible con PickingCard
  const convertirDocumentoIndividual = (document: DocumentItem): DocumentConsolidado => {
    return {
      consolidatedId: document.id,
      documentos: [document],
      pedidos: `${document.prefix}-${document.number}`,
      clientes: document.costCenter.description,
      zonas: document.zone,
      depositos: document.branch,
      ubicaciones: document.items?.map(item => item.location).join(', ') || '',
      fecha: document.dates?.document || '',
      totalItems: document.items?.length || 0,
      estado: document.status,
      prioridad: document.items?.some(item => item.hasPriority) ? 'Alta' : 'Normal',
      itemsConsolidados: document.items?.map(item => ({
        code: item.code,
        description: item.description,
        quantity: item.quantity,
        deposit: document.branch,
        location: item.location,
        alternativeCode: item.alternativeCode,
        brand: item.brand,
        depositos: [document.branch],
        ubicaciones: [item.location]
      })) || []
    };
  };

  // Función para manejar expansión de tarjetas en "En Pickeo" (única)
  const handleCardExpansionEnPickeo = (item: PickingConsolidado | DocumentConsolidado) => {
    const itemId = 'prefix' in item ? `${item.prefix}-${item.number}` : item.consolidatedId;
    setExpandedPickingsEnPickeo(prev => prev === itemId ? null : itemId);
  };

  // Función para navegar a la página de items
  const handleCardClick = (item: PickingConsolidado | DocumentConsolidado) => {
    const itemId = 'prefix' in item ? `${item.prefix.toString().padStart(4, '0')}-${item.number.padStart(8, '0')}` : item.consolidatedId;

    // Navegar directamente con solo el ID del picking
    navigate(`/pickingPage/items?picking=${itemId}`);
  };

  // Función para procesar múltiples pickings seleccionados
  const handleProcesarSeleccionados = async () => {
    if (selectedPickingsListos.length > 0) {
      setIsProcessing(true);
      try {
        // Extraer TODOS los IDs reales de los documentos de los consolidados seleccionados
        // Los selectedPickingsListos contienen consolidatedId de DocumentConsolidado
        const pickingRecnos: string[] = [];

        selectedPickingsListos.forEach(consolidatedId => {
          // Buscar TODOS los documentos que pertenecen a este consolidado
          const documentosDelConsolidado = documentItemsOriginales.filter(doc =>
            doc.consolidated === consolidatedId
          );

          if (documentosDelConsolidado.length > 0) {
            // Agregar todos los IDs de los documentos del consolidado
            documentosDelConsolidado.forEach(doc => {
              pickingRecnos.push(doc.id);
            });
          } else {
            // Si no se encuentran documentos, usar el consolidatedId como fallback
            pickingRecnos.push(consolidatedId);
          }
        });

        // Procesar los documentos seleccionados

        const response = await API.picking.processPickingSelection({
          pickingRecnos: pickingRecnos,
          deposit: filterDeposit,
          location: filterLocation
        });

        // Procesar respuesta del endpoint

        if (response.status === 'OK' && response.data?.prefix && response.data?.number) {
          showNotification(`Se procesaron exitosamente ${selectedPickingsListos.length} picking(s)`, 'success');
          setSelectedPickingsListos([]);

          // Redirigir a la página de items usando prefix y number del picking procesado
          const params = new URLSearchParams();
          params.set('picking', `${response.data.prefix}-${response.data.number}`);

          if (filterDeposit && filterDeposit.trim() !== '') {
            params.set('deposit', filterDeposit);
          }

          if (filterLocation && filterLocation.trim() !== '') {
            params.set('location', filterLocation);
          }

          // Mostrar notificación por unos segundos antes de redirigir
          setTimeout(() => {
            navigate(`/pickingPage/items?${params.toString()}`);
          }, 2000); // 2 segundos de delay
        } else {
          showNotification(response.statusMsg || 'Error al procesar los pickings', 'error');
        }
      } catch (error) {
        showNotification('Error al procesar los pickings seleccionados', 'error');
      } finally {
        setIsProcessing(false);
      }
    }
  };

  // Función para manejar la búsqueda
  const handleSearch = (searchTerm: string) => {
    setSearchTerm(searchTerm);

    // TODO: Implementar filtrado en tiempo real o llamar al endpoint con nuevos filtros
    // Por ahora, los filtros se aplican cuando se cambian los filtros de depósito/ubicación
  };





  // Función para limpiar filtros de documentos
  const handleLimpiarFiltrosDocumentos = () => {
    setFilterZona('');
    setFilterPrioridad('');
    setFilterDeposit('');
    setFilterLocation('');
  };

  // Componente de filtros (solo buscador genérico)
  const FiltrosSection = () => {
    return (
      <MTSCard variant="elevated" padding="medium" className="mb-6">
        <MTSCardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            {/* Buscador */}
            <div className="flex-1 w-full sm:w-auto">
              <SearchInput
                label="Buscar por número o cliente"
                onSearch={handleSearch}
                debounceDelay={500}
              />
            </div>
          </div>
        </MTSCardContent>
      </MTSCard>
    );
  };

  return (
    <AppLayout
      title="Picking"
      subtitle="Gestión de picking y preparación de pedidos"
    >
      <div className={`space-y-6 max-h-screen overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 overflow-x-hidden ${selectedPickingsListos.length > 0 ? 'pb-24' : ''}`}>
        {/* Filtros - Solo habilitados cuando se cargan los datos del usuario y depósitos */}
        {userData && depositos.length > 0 ? (
          <FiltrosSection />
        ) : (
          <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-400"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600">
                  Cargando configuración del sistema...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Sección: Pickings en estado de Pickeo */}
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                Mis Pickings
              </h2>
              <MTSBadge variant="primary" size="small" rounded>
                {pickingsConsolidados.length} pickings
              </MTSBadge>
            </div>
          </MTSCardHeader>

          <MTSCardContent>
            {/* Mostrar loaders solo si no hay datos del usuario o depósitos */}
            {!userData || depositos.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-2">
                {[...Array(8)].map((_, index) => (
                  <div key={index} className="w-full">
                    <PickingCardLoader />
                  </div>
                ))}
              </div>
            ) : (
              /* Mostrar datos reales cuando estén disponibles */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-2">
                {pickingsConsolidados.map((item) => {
                  const itemId = `${item.prefix.toString().padStart(4, '0')}-${item.number.padStart(8, '0')}`;
                  const isExpanded = expandedPickingsEnPickeo === itemId;
                  const hasPriority = calcularPrioridadPicking(item);

                  return (
                    <div key={itemId} className="w-full">
                      <PickingCard
                        item={item}
                        variant="enPickeo"
                        isExpanded={isExpanded}
                        hasPriority={hasPriority}
                        onCardClick={handleCardClick}
                        onCardExpansion={handleCardExpansionEnPickeo}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {userData && depositos.length > 0 && pickingsConsolidados.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  No se encontraron pickings en estado de pickeo con los filtros aplicados
                </p>
              </div>
            )}
          </MTSCardContent>
        </MTSCard>

            {/* Sección: Buscador de Documentos para Pickear */}
            <MTSCard variant="elevated" padding="large">
              <MTSCardHeader>
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                    Buscador de Documentos para Pickear
                  </h2>
                  <div className="flex items-center gap-2">
                    {/* Contador de filtros activos */}
                    {[filterZona, filterPrioridad, filterDeposit, filterLocation].filter(Boolean).length > 0 && (
                      <MTSBadge variant="primary" size="small" rounded>
                        {[filterZona, filterPrioridad, filterDeposit, filterLocation].filter(Boolean).length} filtro{[filterZona, filterPrioridad, filterDeposit, filterLocation].filter(Boolean).length > 1 ? 's' : ''}
                      </MTSBadge>
                    )}

                    {/* Indicador de filtros aplicándose */}
                    {loadingPickingData && (
                      <MTSBadge variant="warning" size="small" rounded>
                        Aplicando filtros...
                      </MTSBadge>
                    )}
                  </div>
                </div>
              </MTSCardHeader>
              <MTSCardContent>
                <div className="space-y-4">
                  {/* Filtros en una fila */}
                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    {/* Filtro de Depósito */}
                    <div className="flex-1 min-w-0">
                      <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                        Depósito
                      </label>
                      <select
                        value={filterDeposit}
                        onChange={(e) => setFilterDeposit(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        style={{ 
                          backgroundColor: theme.palette.background.paper,
                          color: theme.palette.text.primary,
                          borderColor: theme.palette.text.secondary
                        }}
                      >
                        <option value="">Todos los depósitos</option>
                        {depositos.map((deposito) => (
                          <option key={deposito.id} value={deposito.id}>
                            {deposito.description}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Filtro de Ubicación */}
                    <div className="flex-1 min-w-0">
                      <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                        Ubicación
                      </label>
                      <input
                        type="text"
                        value={filterLocation}
                        onChange={(e) => setFilterLocation(e.target.value)}
                        placeholder="Filtrar por ubicación..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        style={{ 
                          backgroundColor: theme.palette.background.paper,
                          color: theme.palette.text.primary,
                          borderColor: theme.palette.text.secondary
                        }}
                      />
                    </div>

                    {/* Filtro de Zona */}
                    <div className="flex-1 min-w-0">
                      <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                        Zona
                      </label>
                      <select
                        value={filterZona}
                        onChange={(e) => setFilterZona(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        style={{ 
                          backgroundColor: theme.palette.background.paper,
                          color: theme.palette.text.primary,
                          borderColor: theme.palette.text.secondary
                        }}
                      >
                        <option value="">Todas las zonas</option>
                        <option value="Zona Norte">Zona Norte</option>
                        <option value="Zona Sur">Zona Sur</option>
                        <option value="Zona Este">Zona Este</option>
                        <option value="Zona Oeste">Zona Oeste</option>
                        <option value="Zona Centro">Zona Centro</option>
                      </select>
                    </div>

                    {/* Filtro de Prioridad */}
                    <div className="flex-1 min-w-0">
                      <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                        Prioridad
                      </label>
                      <select
                        value={filterPrioridad}
                        onChange={(e) => setFilterPrioridad(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        style={{ 
                          backgroundColor: theme.palette.background.paper,
                          color: theme.palette.text.primary,
                          borderColor: theme.palette.text.secondary
                        }}
                      >
                        <option value="">Todas las prioridades</option>
                        <option value="Alta">Alta</option>
                        <option value="Media">Media</option>
                        <option value="Baja">Baja</option>
                      </select>
                    </div>
                  </div>

                  {/* Botones de acción */}
                  <div className="flex gap-2 pt-2 border-t" style={{ borderColor: theme.palette.text.secondary }}>
                    <MTSButton
                      variant="ghost"
                      onClick={handleLimpiarFiltrosDocumentos}
                    >
                      Limpiar Filtros
                    </MTSButton>
                    <MTSButton
                      variant="primary"
                      onClick={() => {
                        // Los filtros se aplican automáticamente al cambiar los valores
                        // Este botón puede usarse para forzar una recarga si es necesario
                        callPickingDocuments();
                      }}
                    >
                      Aplicar Filtros
                    </MTSButton>
                  </div>
                </div>
              </MTSCardContent>
            </MTSCard>
        {/* Sección: Listos para Pickear */}
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                Listos para Pickear
              </h2>
              <MTSBadge
                variant={consolidateDocuments ? "success" : "info"}
                size="small"
                rounded
              >
                {consolidateDocuments
                  ? `${documentsConsolidados.length} consolidados`
                  : `${documentItemsOriginales.length} documentos`
                }
              </MTSBadge>
            </div>
          </MTSCardHeader>

          <MTSCardContent>
            {/* Mostrar loaders solo si no hay datos del usuario o depósitos */}
            {!userData || depositos.length === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-2">
                {[...Array(8)].map((_, index) => (
                  <div key={index} className="w-full">
                    <PickingCardLoader />
                  </div>
                ))}
              </div>
            ) : (
              /* Mostrar datos reales cuando estén disponibles */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-2">
                {consolidateDocuments ? (
                  // Mostrar documentos consolidados
                  documentsConsolidados.map((item) => {
                    const itemId = item.consolidatedId;
                    const isSelected = selectedPickingsListos.includes(itemId);
                    const hasPriority = calcularPrioridadDocumento(item);

                    return (
                      <div key={itemId} className="w-full">
                        <PickingCard
                          item={item}
                          variant="listos"
                          isSelected={isSelected}
                          hasPriority={hasPriority}
                          onCardClick={handleCardClick}
                          onCardSelection={handleCardSelectionListos}
                        />
                      </div>
                    );
                  })
                ) : (
                  // Mostrar documentos individuales
                  documentItemsOriginales.map((document) => {
                    const item = convertirDocumentoIndividual(document);
                    const itemId = item.consolidatedId;
                    const isSelected = selectedPickingsListos.includes(itemId);
                    const hasPriority = calcularPrioridadDocumentoIndividual(document);

                    return (
                      <div key={itemId} className="w-full">
                        <PickingCard
                          item={item}
                          variant="listos"
                          isSelected={isSelected}
                          hasPriority={hasPriority}
                          onCardClick={handleCardClick}
                          onCardSelection={handleCardSelectionListos}
                        />
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {userData && depositos.length > 0 && (
              (consolidateDocuments && documentsConsolidados.length === 0) ||
              (!consolidateDocuments && documentItemsOriginales.length === 0)
            ) && (
                <div className="text-center py-8">
                  <p className="text-gray-500">
                    No se encontraron documentos listos con los filtros aplicados
                  </p>
                </div>
              )}
          </MTSCardContent>
        </MTSCard>

        {/* Barra flotante en el bottom para pickings seleccionados */}
        {selectedPickingsListos.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 p-4">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700">
                  {selectedPickingsListos.length} picking{selectedPickingsListos.length > 1 ? 's' : ''} seleccionado{selectedPickingsListos.length > 1 ? 's' : ''} para procesar
                </span>
              </div>
              <div className="flex gap-2">
                <MTSButton
                  variant="ghost"
                  size="small"
                  onClick={() => setSelectedPickingsListos([])}
                >
                  Deseleccionar Todo
                </MTSButton>
                <MTSButton
                  variant="primary"
                  size="small"
                  loading={isProcessing}
                  disabled={isProcessing}
                  onClick={handleProcesarSeleccionados}
                >
                  {isProcessing ? 'Procesando...' : 'Procesar Seleccionados'}
                </MTSButton>
              </div>
            </div>
          </div>
        )}
      </div>
      <NotificationComponent />
    </AppLayout>
  );
}
