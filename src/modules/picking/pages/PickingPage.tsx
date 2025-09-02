import React, { useState, useMemo, useEffect } from 'react';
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
    estado: 'En Pickeo',
    deposit: '001',
    location: 'A-01-01'
  },
  {
    id: 2,
    numero: 'PED-002',
    cliente: 'Cliente B',
    zona: 'Zona Sur',
    fecha: '2024-01-15',
    items: 15,
    prioridad: 'Media',
    estado: 'En Pickeo',
    deposit: '001',
    location: 'B-02-03'
  },
  {
    id: 3,
    numero: 'PED-003',
    cliente: 'Cliente C',
    zona: 'Zona Este',
    fecha: '2024-01-15',
    items: 30,
    prioridad: 'Baja',
    estado: 'En Pickeo',
    deposit: '002',
    location: 'C-03-05'
  },
  {
    id: 4,
    numero: 'PED-004',
    cliente: 'Cliente D',
    zona: 'Zona Oeste',
    fecha: '2024-01-15',
    items: 22,
    prioridad: 'Alta',
    estado: 'En Pickeo',
    deposit: '001',
    location: 'D-04-07'
  },
  {
    id: 5,
    numero: 'PED-005',
    cliente: 'Cliente E',
    zona: 'Zona Centro',
    fecha: '2024-01-15',
    items: 18,
    prioridad: 'Media',
    estado: 'En Pickeo',
    deposit: '002',
    location: 'E-05-09'
  },
  {
    id: 6,
    numero: 'PED-006',
    cliente: 'Cliente F',
    zona: 'Zona Norte',
    fecha: '2024-01-15',
    items: 35,
    prioridad: 'Baja',
    estado: 'En Pickeo',
    deposit: '001',
    location: 'F-06-11'
  },
  {
    id: 7,
    numero: 'PED-007',
    cliente: 'Cliente G',
    zona: 'Zona Sur',
    fecha: '2024-01-15',
    items: 28,
    prioridad: 'Alta',
    estado: 'En Pickeo',
    deposit: '003',
    location: 'G-07-13'
  },
  {
    id: 8,
    numero: 'PED-008',
    cliente: 'Cliente H',
    zona: 'Zona Este',
    fecha: '2024-01-15',
    items: 12,
    prioridad: 'Media',
    estado: 'En Pickeo',
    deposit: '003',
    location: 'H-08-15'
  },
  {
    id: 9,
    numero: 'PED-009',
    cliente: 'Cliente I',
    zona: 'Zona Oeste',
    fecha: '2024-01-15',
    items: 40,
    prioridad: 'Baja',
    estado: 'En Pickeo',
    deposit: '002',
    location: 'I-09-17'
  },
  {
    id: 10,
    numero: 'PED-010',
    cliente: 'Cliente J',
    zona: 'Zona Centro',
    fecha: '2024-01-15',
    items: 16,
    prioridad: 'Alta',
    estado: 'En Pickeo',
    deposit: '001',
    location: 'J-10-19'
  }
];

const dummyPickingsListos = [
  {
    id: 11,
    numero: 'PED-011',
    cliente: 'Cliente K',
    zona: 'Zona Oeste',
    fecha: '2024-01-15',
    items: 20,
    prioridad: 'Alta',
    estado: 'Listo',
    deposit: '001',
    location: 'K-11-21'
  },
  {
    id: 12,
    numero: 'PED-012',
    cliente: 'Cliente L',
    zona: 'Zona Centro',
    fecha: '2024-01-15',
    items: 12,
    prioridad: 'Media',
    estado: 'Listo',
    deposit: '002',
    location: 'L-12-23'
  },
  {
    id: 13,
    numero: 'PED-013',
    cliente: 'Cliente M',
    zona: 'Zona Norte',
    fecha: '2024-01-15',
    items: 18,
    prioridad: 'Baja',
    estado: 'Listo',
    deposit: '001',
    location: 'M-13-25'
  },
  {
    id: 14,
    numero: 'PED-014',
    cliente: 'Cliente N',
    zona: 'Zona Sur',
    fecha: '2024-01-15',
    items: 28,
    prioridad: 'Alta',
    estado: 'Listo',
    deposit: '002',
    location: 'N-14-27'
  },
  {
    id: 15,
    numero: 'PED-015',
    cliente: 'Cliente O',
    zona: 'Zona Este',
    fecha: '2024-01-15',
    items: 14,
    prioridad: 'Media',
    estado: 'Listo',
    deposit: '001',
    location: 'O-15-29'
  },
  {
    id: 16,
    numero: 'PED-016',
    cliente: 'Cliente P',
    zona: 'Zona Oeste',
    fecha: '2024-01-15',
    items: 32,
    prioridad: 'Baja',
    estado: 'Listo',
    deposit: '002',
    location: 'P-16-31'
  },
  {
    id: 17,
    numero: 'PED-017',
    cliente: 'Cliente Q',
    zona: 'Zona Centro',
    fecha: '2024-01-15',
    items: 16,
    prioridad: 'Alta',
    estado: 'Listo',
    deposit: '001',
    location: 'Q-17-33'
  },
  {
    id: 18,
    numero: 'PED-018',
    cliente: 'Cliente R',
    zona: 'Zona Norte',
    fecha: '2024-01-15',
    items: 24,
    prioridad: 'Media',
    estado: 'Listo',
    deposit: '002',
    location: 'R-18-35'
  },
  {
    id: 19,
    numero: 'PED-019',
    cliente: 'Cliente S',
    zona: 'Zona Sur',
    fecha: '2024-01-15',
    items: 19,
    prioridad: 'Baja',
    estado: 'Listo',
    deposit: '003',
    location: 'S-19-37'
  },
  {
    id: 20,
    numero: 'PED-020',
    cliente: 'Cliente T',
    zona: 'Zona Este',
    fecha: '2024-01-15',
    items: 26,
    prioridad: 'Alta',
    estado: 'Listo',
    deposit: '003',
    location: 'T-20-39'
  },
  {
    id: 21,
    numero: 'PED-021',
    cliente: 'Cliente U',
    zona: 'Zona Oeste',
    fecha: '2024-01-15',
    items: 33,
    prioridad: 'Media',
    estado: 'Listo',
    deposit: '001',
    location: 'U-21-41'
  },
  {
    id: 22,
    numero: 'PED-022',
    cliente: 'Cliente V',
    zona: 'Zona Centro',
    fecha: '2024-01-15',
    items: 21,
    prioridad: 'Baja',
    estado: 'Listo',
    deposit: '002',
    location: 'V-22-43'
  },
  {
    id: 23,
    numero: 'PED-023',
    cliente: 'Cliente W',
    zona: 'Zona Norte',
    fecha: '2024-01-15',
    items: 17,
    prioridad: 'Alta',
    estado: 'Listo',
    deposit: '003',
    location: 'W-23-45'
  },
  {
    id: 24,
    numero: 'PED-024',
    cliente: 'Cliente X',
    zona: 'Zona Sur',
    fecha: '2024-01-15',
    items: 29,
    prioridad: 'Media',
    estado: 'Listo',
    deposit: '001',
    location: 'X-24-47'
  },
  {
    id: 25,
    numero: 'PED-025',
    cliente: 'Cliente Y',
    zona: 'Zona Este',
    fecha: '2024-01-15',
    items: 13,
    prioridad: 'Baja',
    estado: 'Listo',
    deposit: '002',
    location: 'Y-25-49'
  }
];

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
  const [depositos, setDepositos] = useState<any[]>([]);
  const [loadingDepositos, setLoadingDepositos] = useState(false);

  // Estados para datos de picking
  const [pickingData, setPickingData] = useState<any[]>([]);
  const [loadingPickingData, setLoadingPickingData] = useState(false);

  // Estados para filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [filterZona, setFilterZona] = useState('');
  const [filterPrioridad, setFilterPrioridad] = useState('');
  const [filterDeposit, setFilterDeposit] = useState('');
  const [filterLocation, setFilterLocation] = useState('');

  // Estados separados para cada sección
  const [selectedPickingsListos, setSelectedPickingsListos] = useState<number[]>([]);
  const [expandedPickingsEnPickeo, setExpandedPickingsEnPickeo] = useState<number | null>(null);

  // Estado para loading del botón de procesar
  const [isProcessing, setIsProcessing] = useState(false);

  // Estados para datos dummy
  const [pickingsEnPickeo, setPickingsEnPickeo] = useState(dummyPickingsEnPickeo);
  const [pickingsListos, setPickingsListos] = useState(dummyPickingsListos);

  // Cargar datos del usuario cuando se monta el componente
  useEffect(() => {
    cargarDatosUsuario();
  }, []);

  // Llamar al endpoint /picking/data cuando cambien los filtros
  useEffect(() => {
    // Solo llamar si ya se cargaron los datos del usuario y depósitos
    if (userData && depositos.length > 0) {
      llamarEndpointPickingData();
    }
  }, [filterDeposit, filterLocation]); // Removemos userData y depositos del array de dependencias

  // Mostrar en consola cuando se completan todos los pasos
  useEffect(() => {
    if (userData && depositos.length > 0 && !loadingUser && !loadingDepositos) {
      console.log('🎉 Todos los pasos de carga completados:');
      console.log('✅ Usuario logueado:', userData);
      console.log('✅ Depósitos cargados:', depositos.length);
      console.log('✅ Filtros configurados - Depósito:', filterDeposit, 'Ubicación:', filterLocation);
      console.log('🔄 Llamando a /picking/data...');
    }
  }, [userData, depositos, loadingUser, loadingDepositos, filterDeposit, filterLocation]);

  // Función para cargar datos del usuario desde /auth/me
  const cargarDatosUsuario = async () => {
    setLoadingUser(true);
    try {
      console.log('🔄 Cargando datos del usuario desde /auth/me...');
      const response = await API.auth.me();

      console.log('📊 Respuesta de /auth/me:', response);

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
            console.log(`🏢 Filtro de depósito seteado automáticamente: ${userInfo.deposit}`);
          }

          if (userInfo.locations) {
            // Si tiene ubicaciones específicas, setear el filtro
            setFilterLocation(userInfo.locations);
            console.log(`📍 Filtro de ubicación seteado automáticamente: ${userInfo.locations}`);
          }

          console.log(`👤 Usuario logueado: ${userInfo.sessionUserName} (UID: ${userInfo.sessionUID}, Nivel: ${userInfo.sessionLevel})`);
          console.log('✅ Datos del usuario cargados y filtros configurados');
          
          // Cargar depósitos después de obtener datos del usuario
          await cargarDepositos();
        } else {
          console.warn('⚠️ Usuario no está logueado o datos incompletos');
        }
      } else {
        console.warn('⚠️ No se pudieron cargar los datos del usuario:', response.statusMsg);
      }
    } catch (error) {
      console.error('❌ Error cargando datos del usuario:', error);
      showNotification('Error al cargar los datos del usuario', 'error');
    } finally {
      setLoadingUser(false);
    }
  };

  // Función para cargar depósitos desde /config/depositos
  const cargarDepositos = async () => {
    setLoadingDepositos(true);
    try {
      console.log('🔄 Cargando depósitos desde /config/depositos...');
      const response = await API.settings.getDepositos();

      console.log('📊 Respuesta de /config/depositos:', response);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        const depositosData = response.data?.deposits || [];
        setDepositos(depositosData);
        console.log(`🏢 ${depositosData.length} depósitos cargados exitosamente`);
        
        // Si no hay filtro de depósito seteado, usar el primero disponible
        if (!filterDeposit && depositosData.length > 0) {
          const primerDeposito = depositosData[0];
          setFilterDeposit(primerDeposito.id);
          console.log(`🏢 Filtro de depósito seteado al primero disponible: ${primerDeposito.id}`);
        }
      } else {
        console.warn('⚠️ No se pudieron cargar los depósitos:', response.statusMsg);
      }
    } catch (error) {
      console.error('❌ Error cargando depósitos:', error);
      showNotification('Error al cargar los depósitos', 'error');
    } finally {
      setLoadingDepositos(false);
    }
  };

  // Función para llamar al endpoint /picking/data
  const llamarEndpointPickingData = async () => {
    setLoadingPickingData(true);
    try {
      const params: any = {};
      
      // Agregar parámetros solo si son distintos de blanco
      if (filterDeposit && filterDeposit.trim() !== '') {
        params.deposit = filterDeposit;
      }
      if (filterLocation && filterLocation.trim() !== '') {
        params.location = filterLocation;
      }
      
      console.log('🔄 Llamando al endpoint /picking/data con parámetros:', params);
      
      const response = await API.picking.getPickingData(params);
      
      console.log('📊 Respuesta del endpoint /picking/data:', response);
      
      // Por ahora solo imprimimos en consola, pero aquí procesaríamos los datos reales
      if (response.status === 'OK' || response.status === 'SUCCESS') {
        console.log('✅ Datos de picking obtenidos exitosamente');
        // TODO: Procesar response.data y actualizar el estado
      }
      
    } catch (error) {
      console.error('❌ Error llamando al endpoint /picking/data:', error);
    } finally {
      setLoadingPickingData(false);
    }
  };

  // Componente de tarjeta de loader para mostrar mientras se cargan los datos
  const PickingCardLoader = () => (
    <MTSCard
      variant="elevated"
      padding="medium"
      className="animate-pulse"
    >
      <MTSCardHeader>
        <div className="flex justify-between items-start">
          <div className="h-6 bg-gray-200 rounded w-24"></div>
          <div className="h-5 bg-gray-200 rounded w-16"></div>
        </div>
      </MTSCardHeader>

      <MTSCardContent>
        <div className="space-y-2">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
              <div className="h-4 bg-gray-200 rounded flex-1"></div>
            </div>
          ))}
        </div>
      </MTSCardContent>

      <MTSCardActions>
        <div className="h-8 bg-gray-200 rounded w-full"></div>
      </MTSCardActions>
    </MTSCard>
  );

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
      setIsProcessing(true);
      try {
        // Llamar al endpoint real para procesar pickings seleccionados
        const response = await API.picking.processPickingSelection({
          pickingRecnos: ['rs4TBZvqRLWZnEU5yaSO', 'uO5JEfGh2gQHXUu1gHal'], // ID hardcodeado para pruebas
          deposit: filterDeposit, // Enviar el filtro de depósito
          location: filterLocation // Enviar el filtro de ubicación
        });

        console.log('Respuesta del endpoint /picking/process:', response);
        console.log('Filtros enviados - Depósito:', filterDeposit, 'Ubicación:', filterLocation);

        if (response.status === 'success' && response.data?.id) {
          showNotification(`Se procesaron exitosamente ${selectedPickingsListos.length} picking(s)`, 'success');
          setSelectedPickingsListos([]);

          // Redirigir a la página de items usando el ID del picking procesado
          navigate(`/picking/items?picking=${response.data.id}`);
        } else {
          showNotification(response.statusMsg || 'Error al procesar los pickings', 'error');
        }
      } catch (error) {
        console.error('Error al procesar los pickings seleccionados:', error);
        showNotification('Error al procesar los pickings seleccionados', 'error');
      } finally {
        setIsProcessing(false);
      }
    }
  };

  // Función para manejar la búsqueda
  const handleSearch = (searchTerm: string) => {
    setSearchTerm(searchTerm);
    console.log('Buscando:', searchTerm);
    
    // No es necesario llamar al endpoint aquí, ya que los filtros se aplican automáticamente
    // a través del useMemo que filtra los datos dummy
  };

  // Función para filtrar datos usando useMemo para optimización
  const filteredPickingsEnPickeo = useMemo(() => {
    return pickingsEnPickeo.filter(item => {
      const matchesSearch = searchTerm === '' ||
        item.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.cliente.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesZona = filterZona === '' || item.zona === filterZona;
      const matchesPrioridad = filterPrioridad === '' || item.prioridad === filterPrioridad;
      const matchesDeposit = filterDeposit === '' || (item.deposit && item.deposit === filterDeposit);

      // Filtro de ubicación simple - busca si el texto ingresado contiene la ubicación
      const matchesLocation = filterLocation === '' || (() => {
        if (!item.location) return false;        
        return filterLocation.toLowerCase().trim().includes(item.location.toLowerCase());

      })();

      return matchesSearch && matchesZona && matchesPrioridad && matchesDeposit && matchesLocation;
    });
  }, [pickingsEnPickeo, searchTerm, filterZona, filterPrioridad, filterDeposit, filterLocation]);

  const filteredPickingsListos = useMemo(() => {
    return pickingsListos.filter(item => {
      const matchesSearch = searchTerm === '' ||
        item.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.cliente.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesZona = filterZona === '' || item.zona === filterZona;
      const matchesPrioridad = filterPrioridad === '' || item.prioridad === filterPrioridad;
      const matchesDeposit = filterDeposit === '' || (item.deposit && item.deposit === filterDeposit);

      // Filtro de ubicación simple - busca si el texto ingresado contiene la ubicación
      const matchesLocation = filterLocation === '' || (() => {
        if (!item.location) return false;
        return filterLocation.toLowerCase().trim().includes(item.location.toLowerCase());
      })();

      return matchesSearch && matchesZona && matchesPrioridad && matchesDeposit && matchesLocation;
    });
  }, [pickingsListos, searchTerm, filterZona, filterPrioridad, filterDeposit, filterLocation]);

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
              <strong>Depósito:</strong> {item.deposit}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Ubicación:</strong> {item.location}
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
              <strong>Depósito:</strong> {item.deposit}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Ubicación:</strong> {item.location}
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
      setFilterDeposit('');
      setFilterLocation('');
    };

    const filtrosActivos = [searchTerm, filterZona, filterPrioridad, filterDeposit, filterLocation].filter(Boolean).length;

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

              {/* Indicador de filtros aplicándose */}
              {loadingPickingData && (
                <MTSBadge variant="warning" size="small" rounded className="mr-2">
                  Aplicando filtros...
                </MTSBadge>
              )}

              {/* Dropdown de filtros */}
              <div className="ml-auto sm:ml-0">
                <PickingFilters
                  onLimpiarFiltros={handleLimpiarFiltros}
                  filterZona={filterZona}
                  filterPrioridad={filterPrioridad}
                  filterDeposit={filterDeposit}
                  filterLocation={filterLocation}
                  onFilterZonaChange={setFilterZona}
                  onFilterPrioridadChange={setFilterPrioridad}
                  onFilterDepositChange={setFilterDeposit}
                  onFilterLocationChange={setFilterLocation}
                />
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
      {/* Indicador de estado general */}
      {(loadingUser || loadingDepositos) && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            </div>
            <div className="flex-1">
              <p className="text-sm text-blue-800">
                {loadingUser ? 'Inicializando sesión...' : 'Cargando configuración del sistema...'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className={`space-y-6 max-h-screen overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 overflow-x-hidden ${selectedPickingsListos.length > 0 ? 'pb-24' : ''}`}>
        {/* Filtros */}
        <FiltrosSection />

        {/* Indicador de estado de carga */}
        {(loadingUser || loadingDepositos || loadingPickingData) && (
          <MTSCard variant="elevated" padding="medium" className="mb-6">
            <MTSCardContent>
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-900">Cargando datos del sistema...</h3>
                  <div className="mt-2 space-y-1">
                    <div className={`flex items-center space-x-2 ${userData ? 'text-green-600' : 'text-gray-400'}`}>
                      <span className="text-xs">✓</span>
                      <span className="text-xs">1. Validación de usuario logueado</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${userData ? 'text-green-600' : 'text-gray-400'}`}>
                      <span className="text-xs">✓</span>
                      <span className="text-xs">2. Obtención de información del usuario</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${depositos.length > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                      <span className="text-xs">✓</span>
                      <span className="text-xs">3. Obtención de depósitos</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${userData && depositos.length > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                      <span className="text-xs">✓</span>
                      <span className="text-xs">4. Configuración de filtros</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${loadingPickingData ? 'text-blue-600' : userData && depositos.length > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                      <span className="text-xs">{loadingPickingData ? '🔄' : '✓'}</span>
                      <span className="text-xs">5. Obtención de datos de picking</span>
                    </div>
                  </div>
                </div>
              </div>
            </MTSCardContent>
          </MTSCard>
        )}

        {/* Sección: Pickings en estado de Pickeo */}
        <MTSCard variant="elevated" padding="large">
          <MTSCardHeader>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                🚀 Pickings en estado de Pickeo
              </h2>
              <MTSBadge variant="primary" size="small" rounded>
                {loadingUser || loadingDepositos ? '...' : filteredPickingsEnPickeo.length} pickings
              </MTSBadge>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {loadingUser || loadingDepositos 
                ? 'Cargando datos...' 
                : 'Haz clic en una tarjeta para expandirla. Solo se puede abrir una a la vez.'
              }
            </p>
          </MTSCardHeader>

          <MTSCardContent>
            {loadingUser || loadingDepositos ? (
              // Mostrar loaders mientras se cargan los datos
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-2">
                {[...Array(8)].map((_, index) => (
                  <div key={index} className="w-full">
                    <PickingCardLoader />
                  </div>
                ))}
              </div>
            ) : (
              // Mostrar datos reales cuando estén cargados
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-2">
                {filteredPickingsEnPickeo.map((item) => (
                  <div key={item.id} className="w-full">
                    <PickingCardEnPickeo item={item} />
                  </div>
                ))}
              </div>
            )}

            {!loadingUser && !loadingDepositos && filteredPickingsEnPickeo.length === 0 && (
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
                {loadingUser || loadingDepositos ? '...' : filteredPickingsListos.length} pickings
              </MTSBadge>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {loadingUser || loadingDepositos 
                ? 'Cargando datos...' 
                : 'Selecciona múltiples tarjetas usando los checkboxes para procesarlas juntas.'
              }
            </p>
          </MTSCardHeader>

          <MTSCardContent>
            {loadingUser || loadingDepositos ? (
              // Mostrar loaders mientras se cargan los datos
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-2">
                {[...Array(8)].map((_, index) => (
                  <div key={index} className="w-full">
                    <PickingCardLoader />
                  </div>
                ))}
              </div>
            ) : (
              // Mostrar datos reales cuando estén cargados
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-2">
                {filteredPickingsListos.map((item) => (
                  <div key={item.id} className="w-full">
                    <PickingCardListos item={item} />
                  </div>
                ))}
              </div>
            )}

            {!loadingUser && !loadingDepositos && filteredPickingsListos.length === 0 && (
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
