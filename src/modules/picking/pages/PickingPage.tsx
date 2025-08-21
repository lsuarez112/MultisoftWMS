import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  TextField,
  Box,
  FormControl,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Chip,
  Paper
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { AppLayout, MTSDropdown } from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';

// Datos dummy para las tarjetas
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
  }
];

const dummyPickingsListos = [
  {
    id: 4,
    numero: 'PED-004',
    cliente: 'Cliente D',
    zona: 'Zona Oeste',
    fecha: '2024-01-15',
    items: 20,
    prioridad: 'Alta',
    estado: 'Listo'
  },
  {
    id: 5,
    numero: 'PED-005',
    cliente: 'Cliente E',
    zona: 'Zona Centro',
    fecha: '2024-01-15',
    items: 12,
    prioridad: 'Media',
    estado: 'Listo'
  },
  {
    id: 6,
    numero: 'PED-006',
    cliente: 'Cliente F',
    zona: 'Zona Norte',
    fecha: '2024-01-15',
    items: 18,
    prioridad: 'Baja',
    estado: 'Listo'
  }
];

export default function PickingPage() {
  const { showNotification, NotificationComponent } = useNotification();
  
  // Estados para los datos cargados (comentados por ahora)
  // const [authData, setAuthData] = useState<Record<string, any> | null>(null);
  // const [pickingData, setPickingData] = useState<Record<string, any> | null>(null);
  // const [loadingAuth, setLoadingAuth] = useState(false);
  // const [loadingPicking, setLoadingPicking] = useState(false);

  // Estados para filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [filterZona, setFilterZona] = useState('');
  const [filterPrioridad, setFilterPrioridad] = useState('');
  const [selectedPickings, setSelectedPickings] = useState<number[]>([]);

  // Estados para datos dummy
  const [pickingsEnPickeo, setPickingsEnPickeo] = useState(dummyPickingsEnPickeo);
  const [pickingsListos, setPickingsListos] = useState(dummyPickingsListos);

  // Cargar datos cuando se monta el componente (comentado por ahora)
  // useEffect(() => {
  //   cargarAuthData();
  //   cargarPickingData();
  // }, []);

  // Función para manejar selección de tarjetas
  const handleCardSelection = (id: number) => {
    setSelectedPickings(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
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

  // Componente de tarjeta de picking
  const PickingCard = ({ item, isSelected, onSelect }: any) => {
    const getPrioridadColor = (prioridad: string) => {
      switch (prioridad) {
        case 'Alta': return 'error';
        case 'Media': return 'warning';
        case 'Baja': return 'success';
        default: return 'default';
      }
    };

    return (
      <Card 
        sx={{ 
          maxWidth: 345, 
          border: isSelected ? '2px solid #1976d2' : '1px solid #e0e0e0',
          transition: 'all 0.2s ease-in-out'
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
              {item.numero}
            </Typography>
            <Chip 
              label={item.prioridad} 
              color={getPrioridadColor(item.prioridad) as any}
              size="small"
            />
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            <strong>Cliente:</strong> {item.cliente}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            <strong>Zona:</strong> {item.zona}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            <strong>Fecha:</strong> {item.fecha}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            <strong>Items:</strong> {item.items}
          </Typography>
          
          <Typography variant="body2" color="text.secondary">
            <strong>Estado:</strong> {item.estado}
          </Typography>
        </CardContent>
        
        <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={isSelected}
                onChange={() => onSelect(item.id)}
                color="primary"
              />
            }
            label="Seleccionar"
            sx={{ margin: 0 }}
          />
        </CardActions>
      </Card>
    );
  };

  // Componente de filtros
  const FiltrosSection = () => {
    const handleLimpiarFiltros = () => {
      setSearchTerm('');
      setSearchInput('');
      setFilterZona('');
      setFilterPrioridad('');
    };

    const filtrosActivos = [searchTerm, filterZona, filterPrioridad].filter(Boolean).length;

    const dropdownItems = [
      {
        id: 'zona',
        label: 'Filtrar por Zona',
        icon: <FilterListIcon sx={{ fontSize: 20 }} />,
        onClick: () => {} // Se maneja con el estado
      },
      {
        id: 'prioridad',
        label: 'Filtrar por Prioridad',
        icon: <FilterListIcon sx={{ fontSize: 20 }} />,
        onClick: () => {} // Se maneja con el estado
      },
      { id: 'divider1', divider: true },
      {
        id: 'limpiar',
        label: 'Limpiar Filtros',
        icon: <FilterListIcon sx={{ fontSize: 20 }} />,
        onClick: handleLimpiarFiltros
      }
    ];

    return (
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ flex: 1 }}>
                         <TextField
               fullWidth
               label="Buscar por número o cliente"
               value={searchInput}
               onChange={(e) => setSearchInput(e.target.value)}
               onBlur={(e) => setSearchTerm((e.target as HTMLInputElement).value)}
               onKeyPress={(e) => {
                 if (e.key === 'Enter') {
                   setSearchTerm((e.target as HTMLInputElement).value);
                 }
               }}
               size="small"
               sx={{ '& .MuiInputBase-root': { height: 40 } }}
             />
          </Box>
          
          <Box sx={{ ml: 2, display: 'flex', gap: 1 }}>
            {/* Filtro de Zona */}
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <Select
                value={filterZona}
                displayEmpty
                onChange={(e) => setFilterZona(e.target.value)}
                sx={{ height: 40 }}
              >
                <MenuItem value="">Todas las zonas</MenuItem>
                <MenuItem value="Zona Norte">Zona Norte</MenuItem>
                <MenuItem value="Zona Sur">Zona Sur</MenuItem>
                <MenuItem value="Zona Este">Zona Este</MenuItem>
                <MenuItem value="Zona Oeste">Zona Oeste</MenuItem>
                <MenuItem value="Zona Centro">Zona Centro</MenuItem>
              </Select>
            </FormControl>

            {/* Filtro de Prioridad */}
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <Select
                value={filterPrioridad}
                displayEmpty
                onChange={(e) => setFilterPrioridad(e.target.value)}
                sx={{ height: 40 }}
              >
                <MenuItem value="">Todas las prioridades</MenuItem>
                <MenuItem value="Alta">Alta</MenuItem>
                <MenuItem value="Media">Media</MenuItem>
                <MenuItem value="Baja">Baja</MenuItem>
              </Select>
            </FormControl>

            {/* Dropdown de acciones */}
            <MTSDropdown
              trigger={
                <Button
                  variant="outlined"
                  startIcon={<FilterListIcon />}
                  sx={{ height: 40, minWidth: 120 }}
                >
                  Acciones
                  {filtrosActivos > 0 && (
                    <Chip 
                      label={filtrosActivos} 
                      size="small" 
                      color="primary"
                      sx={{ ml: 1, height: 20, fontSize: '0.75rem' }}
                    />
                  )}
                </Button>
              }
              items={dropdownItems}
              width={200}
              align="right"
            />
          </Box>
        </Box>
      </Paper>
    );
  };

  return (
    <AppLayout
      title="Picking"
      subtitle="Gestión de picking y preparación de pedidos"
    >
      <div className="space-y-6">
        {/* Filtros */}
        <FiltrosSection />

        {/* Sección: Pickings en estado de Pickeo */}
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" component="h2">
              🚀 Pickings en estado de Pickeo
            </Typography>
                         <Chip 
               label={`${filteredPickingsEnPickeo.length} pickings`} 
               color="primary" 
               variant="outlined"
             />
          </Box>
          
                     <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 3 }}>
             {filteredPickingsEnPickeo.map((item) => (
               <Box key={item.id}>
                 <PickingCard
                   item={item}
                   isSelected={selectedPickings.includes(item.id)}
                   onSelect={handleCardSelection}
                 />
               </Box>
             ))}
           </Box>
           
           {filteredPickingsEnPickeo.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No se encontraron pickings en estado de pickeo con los filtros aplicados
              </Typography>
            </Box>
          )}
        </Paper>

        {/* Sección: Listos para Pickear */}
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" component="h2">
              ✅ Listos para Pickear
            </Typography>
                         <Chip 
               label={`${filteredPickingsListos.length} pickings`} 
               color="success" 
               variant="outlined"
             />
          </Box>
          
                     <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 3 }}>
             {filteredPickingsListos.map((item) => (
               <Box key={item.id}>
                 <PickingCard
                   item={item}
                   isSelected={selectedPickings.includes(item.id)}
                   onSelect={handleCardSelection}
                 />
               </Box>
             ))}
           </Box>
           
           {filteredPickingsListos.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No se encontraron pickings listos con los filtros aplicados
              </Typography>
            </Box>
          )}
        </Paper>

        {/* Acciones con elementos seleccionados */}
        {selectedPickings.length > 0 && (
          <Paper sx={{ p: 3, bgcolor: 'primary.light', color: 'white' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                {selectedPickings.length} picking(s) seleccionado(s)
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button 
                  variant="contained" 
                  color="secondary"
                  onClick={() => setSelectedPickings([])}
                >
                  Deseleccionar Todo
                </Button>
                <Button 
                  variant="contained" 
                  color="success"
                  onClick={() => showNotification('Función de procesamiento en desarrollo', 'info')}
                >
                  Procesar Seleccionados
                </Button>
              </Box>
            </Box>
          </Paper>
        )}
      </div>
      <NotificationComponent />
    </AppLayout>
  );
}
