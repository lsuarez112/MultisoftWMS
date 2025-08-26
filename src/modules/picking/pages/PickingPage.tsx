import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSCardHeader,
  MTSCardContent,
  MTSCardActions,
  MTSButton,
  MTSBadge,
  MTSCheckbox,
  SearchInput,
  PickingFilters,
  AppLayout
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';

// Datos dummy para las tarjetas - Aumentados para mejor testing
const dummyPickingsEnPickeo = [
  {
    id: 1,
    numero: 'PED-001',
    cliente: 'Cliente A',
    zona: 'Zona Norte',
    fecha: '2024-01-15',
    items: 25,
    prioridad: 'Alta',
    estado: 'En Pickeo'
  },
  {
    id: 2,
    numero: 'PED-002',
    cliente: 'Cliente B',
    zona: 'Zona Sur',
    fecha: '2024-01-15',
    items: 15,
    prioridad: 'Media',
    estado: 'En Pickeo'
  },
  {
    id: 3,
    numero: 'PED-003',
    cliente: 'Cliente C',
    zona: 'Zona Este',
    fecha: '2024-01-15',
    items: 30,
    prioridad: 'Baja',
    estado: 'En Pickeo'
  },
  {
    id: 4,
    numero: 'PED-004',
    cliente: 'Cliente D',
    zona: 'Zona Oeste',
    fecha: '2024-01-15',
    items: 22,
    prioridad: 'Alta',
    estado: 'En Pickeo'
  },
  {
    id: 5,
    numero: 'PED-005',
    cliente: 'Cliente E',
    zona: 'Zona Centro',
    fecha: '2024-01-15',
    items: 18,
    prioridad: 'Media',
    estado: 'En Pickeo'
  },
  {
    id: 6,
    numero: 'PED-006',
    cliente: 'Cliente F',
    zona: 'Zona Norte',
    fecha: '2024-01-15',
    items: 35,
    prioridad: 'Baja',
    estado: 'En Pickeo'
  }
];

const dummyPickingsListos = [
  {
    id: 7,
    numero: 'PED-007',
    cliente: 'Cliente G',
    zona: 'Zona Oeste',
    fecha: '2024-01-15',
    items: 20,
    prioridad: 'Alta',
    estado: 'Listo'
  },
  {
    id: 8,
    numero: 'PED-008',
    cliente: 'Cliente H',
    zona: 'Zona Centro',
    fecha: '2024-01-15',
    items: 12,
    prioridad: 'Media',
    estado: 'Listo'
  },
  {
    id: 9,
    numero: 'PED-009',
    cliente: 'Cliente I',
    zona: 'Zona Norte',
    fecha: '2024-01-15',
    items: 18,
    prioridad: 'Baja',
    estado: 'Listo'
  },
  {
    id: 10,
    numero: 'PED-010',
    cliente: 'Cliente J',
    zona: 'Zona Sur',
    fecha: '2024-01-15',
    items: 28,
    prioridad: 'Alta',
    estado: 'Listo'
  },
  {
    id: 11,
    numero: 'PED-011',
    cliente: 'Cliente K',
    zona: 'Zona Este',
    fecha: '2024-01-15',
    items: 14,
    prioridad: 'Media',
    estado: 'Listo'
  },
  {
    id: 12,
    numero: 'PED-012',
    cliente: 'Cliente L',
    zona: 'Zona Oeste',
    fecha: '2024-01-15',
    items: 32,
    prioridad: 'Baja',
    estado: 'Listo'
  },
  {
    id: 13,
    numero: 'PED-013',
    cliente: 'Cliente M',
    zona: 'Zona Centro',
    fecha: '2024-01-15',
    items: 16,
    prioridad: 'Alta',
    estado: 'Listo'
  },
  {
    id: 14,
    numero: 'PED-014',
    cliente: 'Cliente N',
    zona: 'Zona Norte',
    fecha: '2024-01-15',
    items: 24,
    prioridad: 'Media',
    estado: 'Listo'
  },
  {
    id: 15,
    numero: 'PED-015',
    cliente: 'Cliente O',
    zona: 'Zona Sur',
    fecha: '2024-01-15',
    items: 19,
    prioridad: 'Baja',
    estado: 'Listo'
  }
];

export default function PickingPage() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { showNotification, NotificationComponent } = useNotification();

  // Estados para los datos cargados (comentados por ahora)
  // const [authData, setAuthData] = useState<Record<string, any> | null>(null);
  // const [pickingData, setPickingData] = useState<Record<string, any> | null>(null);
  // const [loadingAuth, setLoadingAuth] = useState(false);
  // const [loadingPicking, setLoadingPicking] = useState(false);

  // Estados para filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [filterZona, setFilterZona] = useState('');
  const [filterPrioridad, setFilterPrioridad] = useState('');

  // Estados separados para cada sección
  const [selectedPickingsListos, setSelectedPickingsListos] = useState<number[]>([]);
  const [expandedPickingsEnPickeo, setExpandedPickingsEnPickeo] = useState<number | null>(null);

  // Estados para datos dummy
  const [pickingsEnPickeo, setPickingsEnPickeo] = useState(dummyPickingsEnPickeo);
  const [pickingsListos, setPickingsListos] = useState(dummyPickingsListos);

  // Cargar datos cuando se monta el componente (comentado por ahora)
  // useEffect(() => {
  //   cargarAuthData();
  //   cargarPickingData();
  // }, []);

  // Función para manejar selección de tarjetas en "Listos para Pickear" (múltiple)
  const handleCardSelectionListos = (id: number) => {
    setSelectedPickingsListos(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  // Función para manejar expansión de tarjetas en "En Pickeo" (única)
  const handleCardExpansionEnPickeo = (id: number) => {
    setExpandedPickingsEnPickeo(prev => prev === id ? null : id);
  };

  // Función para navegar a la página de items
  const handleCardClick = (item: any) => {
    navigate(`/picking/items?picking=${item.id}`);
  };

  // Función para procesar múltiples pickings seleccionados
  const handleProcesarSeleccionados = async () => {
    if (selectedPickingsListos.length > 0) {
      try {
        // Hardcodeado para testing
        const recnos = 'uO5JEfGh2gQHXUu1gHal';
        
        // Consultar el endpoint
        const response = await API.picking.getPickingData({ recnos });
        
        // Mostrar resultado en consola
        console.log('Respuesta del endpoint /picking/data:', response);
        
        showNotification(`Procesando ${selectedPickingsListos.length} picking(s) seleccionado(s)`, 'success');
        setSelectedPickingsListos([]);
      } catch (error) {
        console.error('Error al consultar el endpoint:', error);
        showNotification('Error al procesar los pickings seleccionados', 'error');
      }
    }
  };

  // Función para manejar la búsqueda
  const handleSearch = (searchTerm: string) => {
    setSearchTerm(searchTerm);
    console.log('Buscando:', searchTerm);
  };

  // Función para filtrar datos usando useMemo para optimización
  const filteredPickingsEnPickeo = useMemo(() => {
    return pickingsEnPickeo.filter(item => {
      const matchesSearch = searchTerm === '' ||
        item.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.cliente.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesZona = filterZona === '' || item.zona === filterZona;
      const matchesPrioridad = filterPrioridad === '' || item.prioridad === filterPrioridad;

      return matchesSearch && matchesZona && matchesPrioridad;
    });
  }, [pickingsEnPickeo, searchTerm, filterZona, filterPrioridad]);

  const filteredPickingsListos = useMemo(() => {
    return pickingsListos.filter(item => {
      const matchesSearch = searchTerm === '' ||
        item.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.cliente.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesZona = filterZona === '' || item.zona === filterZona;
      const matchesPrioridad = filterPrioridad === '' || item.prioridad === filterPrioridad;

      return matchesSearch && matchesZona && matchesPrioridad;
    });
  }, [pickingsListos, searchTerm, filterZona, filterPrioridad]);

  // Componente de tarjeta de picking para "En Pickeo" (expansión única)
  const PickingCardEnPickeo = ({ item }: any) => {
    const isExpanded = expandedPickingsEnPickeo === item.id;
    const getPrioridadVariant = (prioridad: string) => {
      switch (prioridad) {
        case 'Alta': return 'error';
        case 'Media': return 'warning';
        case 'Baja': return 'success';
        default: return 'primary';
      }
    };

    return (
      <MTSCard
        variant="elevated"
        padding="medium"
        className={`transition-all duration-200 ${isExpanded ? 'ring-2 ring-blue-500' : ''} hover:shadow-lg`}
      >
        <MTSCardHeader>
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
              {item.numero}
            </h3>
            <MTSBadge variant={getPrioridadVariant(item.prioridad)} size="small">
              {item.prioridad}
            </MTSBadge>
          </div>
        </MTSCardHeader>

        <MTSCardContent>
          <div className="space-y-2">
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Cliente:</strong> {item.cliente}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Zona:</strong> {item.zona}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Fecha:</strong> {item.fecha}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Items:</strong> {item.items}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Estado:</strong> {item.estado}
            </p>
          </div>
        </MTSCardContent>

        <MTSCardActions>
          <MTSButton
            variant="ghost"
            size="small"
            onClick={() => handleCardClick(item)}
            fullWidth
          >
            Ver Detalles
          </MTSButton>
        </MTSCardActions>
      </MTSCard>
    );
  };

  // Componente de tarjeta de picking para "Listos para Pickear" (selección múltiple)
  const PickingCardListos = ({ item }: any) => {
    const isSelected = selectedPickingsListos.includes(item.id);
    const getPrioridadVariant = (prioridad: string) => {
      switch (prioridad) {
        case 'Alta': return 'error';
        case 'Media': return 'warning';
        case 'Baja': return 'success';
        default: return 'primary';
      }
    };

    return (
      <MTSCard
        variant="elevated"
        padding="medium"
        className={`transition-all duration-200 ${isSelected ? 'ring-2 ring-green-500 bg-green-50' : ''}`}
      >
        <MTSCardHeader>
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
              {item.numero}
            </h3>
            <MTSBadge variant={getPrioridadVariant(item.prioridad)} size="small">
              {item.prioridad}
            </MTSBadge>
          </div>
        </MTSCardHeader>

        <MTSCardContent>
          <div className="space-y-2">
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Cliente:</strong> {item.cliente}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Zona:</strong> {item.zona}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Fecha:</strong> {item.fecha}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Items:</strong> {item.items}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Estado:</strong> {item.estado}
            </p>
          </div>
        </MTSCardContent>

        <MTSCardActions>
          <div className="flex justify-center w-full">
            <MTSCheckbox
              checked={isSelected}
              onChange={(checked) => handleCardSelectionListos(item.id)}
              label="Seleccionar para procesar"
              className="justify-center text-sm"
            />
          </div>
        </MTSCardActions>
      </MTSCard>
    );
  };

  // Componente de filtros
  const FiltrosSection = () => {
    const handleLimpiarFiltros = () => {
      setSearchTerm('');
      setFilterZona('');
      setFilterPrioridad('');
    };

    const filtrosActivos = [searchTerm, filterZona, filterPrioridad].filter(Boolean).length;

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

            {/* Filtros */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Contador de filtros activos */}
              {filtrosActivos > 0 && (
                <MTSBadge variant="primary" size="small" rounded className="mr-2">
                  {filtrosActivos} filtro{filtrosActivos > 1 ? 's' : ''}
                </MTSBadge>
              )}

              {/* Dropdown de filtros */}
              <div className="ml-auto sm:ml-0">
                <PickingFilters onFilterChange={handleLimpiarFiltros} />
              </div>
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
      <div className={`space-y-6 max-h-screen overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 ${selectedPickingsListos.length > 0 ? 'pb-24' : ''}`}>
        {/* Filtros */}
        <FiltrosSection />

        {/* Sección: Pickings en estado de Pickeo */}
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                🚀 Pickings en estado de Pickeo
              </h2>
              <MTSBadge variant="primary" size="small" rounded>
                {filteredPickingsEnPickeo.length} pickings
              </MTSBadge>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Haz clic en una tarjeta para expandirla. Solo se puede abrir una a la vez.
            </p>
          </MTSCardHeader>

          <MTSCardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 min-w-max pb-2">
              {filteredPickingsEnPickeo.map((item) => (
                <div key={item.id} className="w-full min-w-[300px]">
                  <PickingCardEnPickeo item={item} />
                </div>
              ))}
            </div>

            {filteredPickingsEnPickeo.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  No se encontraron pickings en estado de pickeo con los filtros aplicados
                </p>
              </div>
            )}
          </MTSCardContent>
        </MTSCard>

        {/* Sección: Listos para Pickear */}
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                ✅ Listos para Pickear
              </h2>
              <MTSBadge variant="success" size="small" rounded>
                {filteredPickingsListos.length} pickings
              </MTSBadge>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Selecciona múltiples tarjetas usando los checkboxes para procesarlas juntas.
            </p>
          </MTSCardHeader>

          <MTSCardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 min-w-max pb-2">
              {filteredPickingsListos.map((item) => (
                <div key={item.id} className="w-full min-w-[300px]">
                  <PickingCardListos item={item} />
                </div>
              ))}
            </div>

            {filteredPickingsListos.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  No se encontraron pickings listos con los filtros aplicados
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
                  variant="success"
                  size="small"
                  onClick={handleProcesarSeleccionados}
                >
                  Procesar Seleccionados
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
