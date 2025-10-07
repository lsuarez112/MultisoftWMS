import React, { useState, useEffect } from 'react';
import {
  Tabs,
  Tab,
  Box,
  useTheme,
  OutlinedInput,
  InputLabel,
  MenuItem,
  FormControl,
  Select,
  TextField
} from '@mui/material';
import type { Theme, SelectChangeEvent } from '@mui/material';

import { AppLayout, MTSButton, MTSBadge, MTSIcon, MTSMultiSelect } from '@/components';
import type { MTSMultiSelectOption } from '@/components/ui/MTSMultiSelect';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import { UsersTable } from '../components';
import type { EstadoDocumento, PickingConfigPayload, PickingControlConfigPayload, PackingConfigPayload, PackingControlConfigPayload, RemitoConfigPayload, Deposito, User, Zona, Cliente } from '../api/settings.api';

// Constantes para el select múltiple
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

// Función para obtener estilos del tema
function getStyles(name: string, selectedItems: readonly string[], theme: Theme) {
  return {
    fontWeight: selectedItems.includes(name)
      ? theme.typography.fontWeightMedium
      : theme.typography.fontWeightRegular,
  };
}

// Función para capitalizar textos
function capitalizarTexto(texto: string): string {
  if (!texto) return '';

  return texto
    .toLowerCase()
    .split(' ')
    .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ');
}





interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `settings-tab-${index}`,
    'aria-controls': `settings-tabpanel-${index}`,
  };
}

export default function SettingsPage() {
  const theme = useTheme();
  const { showNotification, NotificationComponent } = useNotification();
  const [value, setValue] = useState(0);
  const [tiposDocumentos, setTiposDocumentos] = useState<Array<{ id: string, name: string, letter: string }>>([]);
  const [selectedTiposDocumentos, setSelectedTiposDocumentos] = useState<string[]>([]);
  const [loadingTiposDocumentos, setLoadingTiposDocumentos] = useState(false);

  const [tiposDocumentosGenerar, setTiposDocumentosGenerar] = useState<Array<{ id: string, name: string, letter: string }>>([]);
  const [loadingTiposDocumentosGenerar, setLoadingTiposDocumentosGenerar] = useState(false);

  // Estados para depósitos
  const [depositos, setDepositos] = useState<Deposito[]>([]);
  const [loadingDepositos, setLoadingDepositos] = useState(false);

  // Estados para usuarios
  const [usuariosReales, setUsuariosReales] = useState<User[]>([]);
  const [loadingUsuarios, setLoadingUsuarios] = useState(false);

  // Estados para estados de documentos
  const [estadosDocumentos, setEstadosDocumentos] = useState<EstadoDocumento[]>([]);
  const [selectedEstadoPreparar, setSelectedEstadoPreparar] = useState<string>('');
  const [selectedEstadoPicking, setSelectedEstadoPicking] = useState<string>('');
  const [selectedEstadoArmado, setSelectedEstadoArmado] = useState<string>('');
  const [selectedEstadoProcesoArmado, setSelectedEstadoProcesoArmado] = useState<string>('');
  const [selectedEstadoControlPicking, setSelectedEstadoControlPicking] = useState<string>('');
  const [loadingEstadosDocumentos, setLoadingEstadosDocumentos] = useState(false);

  // Estados para fechas y días de búsqueda
  const [fechaDesde, setFechaDesde] = useState<string>('');
  const [diasDesdeActual, setDiasDesdeActual] = useState<string>('');
  const [fechaHasta, setFechaHasta] = useState<string>('');
  const [diasHastaActual, setDiasHastaActual] = useState<string>('');

  // Estado para prefijo de picking
  const [prefijoPicking, setPrefijoPicking] = useState<string>('');

  // Estado para consolidar documentos listos para pickear
  const [consolidarDocumentos, setConsolidarDocumentos] = useState<boolean>(false);

  // Estados para prioridad de pickeo
  const [zonasPrioridadPickeo, setZonasPrioridadPickeo] = useState<string[]>([]);
  const [clientesPrioridadPickeo, setClientesPrioridadPickeo] = useState<string[]>([]);

  // Estados para datos de zonas y clientes
  const [zonas, setZonas] = useState<Zona[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loadingZonas, setLoadingZonas] = useState(false);
  const [loadingClientes, setLoadingClientes] = useState(false);

  // Estados para fechas de Armado
  const [fechaDesdeArmado, setFechaDesdeArmado] = useState<string>('');
  const [diasDesdeActualArmado, setDiasDesdeActualArmado] = useState<string>('');
  const [fechaHastaArmado, setFechaHastaArmado] = useState<string>('');
  const [diasHastaActualArmado, setDiasHastaActualArmado] = useState<string>('');

  // Estados para Armado Control
  const [selectedEstadoControlArmado, setSelectedEstadoControlArmado] = useState<string>('');
  const [selectedDocumentoGenerar, setSelectedDocumentoGenerar] = useState<string>('');
  const [prefijoDocumentoArmadoControl, setPrefijoDocumentoArmadoControl] = useState<string>('');
  const [selectedEstadoDocumentoControlado, setSelectedEstadoDocumentoControlado] = useState<string>('');


  // Estados para puertas de panel
  const [puertaPicking, setPuertaPicking] = useState<number | undefined>(undefined);
  const [puertaPickingControl, setPuertaPickingControl] = useState<number | undefined>(undefined);
  const [puertaPacking, setPuertaPacking] = useState<number | undefined>(undefined);
  const [puertaPackingControl, setPuertaPackingControl] = useState<number | undefined>(undefined);
  const [puertaRemitos, setPuertaRemitos] = useState<number | undefined>(undefined);
  const [puertaReportes, setPuertaReportes] = useState<number | undefined>(undefined);

  // Estados para configuración de remitos
  const [prefijoRemitoTransferencia, setPrefijoRemitoTransferencia] = useState<number | undefined>(undefined);

  // Estado para controlar pickings
  const [controlarPickings, setControlarPickings] = useState<boolean>(false);

  // Estado para consultar faltante solo en depósito asignado
  const [consultarFaltanteSoloDepositoAsignado, setConsultarFaltanteSoloDepositoAsignado] = useState<boolean>(false);

  // Estado para permitir pickear más que la indicada
  const [permitirPickearMasQueIndicada, setPermitirPickearMasQueIndicada] = useState<boolean>(false);


  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  // Cargar tipos de documentos
  const cargarTiposDocumentos = async () => {
    setLoadingTiposDocumentos(true);
    try {
      const response = await API.settings.getTiposDocumentos();
      if (response.data && response.data.types) {
        setTiposDocumentos(response.data.types);
      }
    } catch (error) {
      showNotification('Error al cargar tipos de documentos', 'error');
    } finally {
      setLoadingTiposDocumentos(false);
    }
  };

  // Cargar tipos de documentos a generar
  const cargarTiposDocumentosGenerar = async () => {
    setLoadingTiposDocumentosGenerar(true);
    try {
      const response = await API.settings.getTiposDocumentosGenerar();
      if (response.data && response.data.types) {
        setTiposDocumentosGenerar(response.data.types);
      }
    } catch (error) {
      showNotification('Error al cargar tipos de documentos a generar', 'error');
    } finally {
      setLoadingTiposDocumentosGenerar(false);
    }
  };

  // Cargar depósitos
  const cargarDepositos = async () => {
    setLoadingDepositos(true);
    try {
      const response = await API.settings.getDepositos();
      if (response.data && response.data.deposits) {
        setDepositos(response.data.deposits);
      }
    } catch (error) {
      showNotification('Error al cargar depósitos', 'error');
    } finally {
      setLoadingDepositos(false);
    }
  };

  // Cargar usuarios
  const cargarUsuarios = async () => {
    setLoadingUsuarios(true);
    try {
      const response = await API.settings.getUsers();

      if (response.data && response.data.users) {
        setUsuariosReales(response.data.users);
      }
    } catch (error) {
      showNotification('Error al cargar usuarios', 'error');
    } finally {
      setLoadingUsuarios(false);
    }
  };

  // Cargar estados de documentos
  const cargarEstadosDocumentos = async () => {
    setLoadingEstadosDocumentos(true);
    try {
      const response = await API.settings.getEstadosDocumentos();
      if (response.data && response.data.status) {
        setEstadosDocumentos(response.data.status);
      }
    } catch (error) {
      showNotification('Error al cargar estados de documentos', 'error');
    } finally {
      setLoadingEstadosDocumentos(false);
    }
  };

  // Cargar configuración de picking
  const cargarConfiguracionPicking = async () => {
    try {
      const response = await API.settings.getPickingConfig();

      if (response.data) {
        const config = response.data;

        if (config.moduleKey !== undefined) {
          setPuertaPicking(config.moduleKey);
        }

        // Establecer tipos de documentos seleccionados
        if (config.documentTypes && Array.isArray(config.documentTypes)) {
          setSelectedTiposDocumentos(config.documentTypes);
        }

        // Establecer estado de pedido a preparar
        if (config.prepareState) {
          setSelectedEstadoPreparar(config.prepareState);
        }


        // Establecer fechas y días de búsqueda
        if (config.dateFrom) {
          setFechaDesde(config.dateFrom);
        }
        if (config.daysFromCurrent) {
          setDiasDesdeActual(config.daysFromCurrent);
        }
        if (config.dateTo) {
          setFechaHasta(config.dateTo);
        }
        if (config.daysToCurrent) {
          setDiasHastaActual(config.daysToCurrent);
        }

        // Establecer prefijo de picking
        if (config.prefijoPicking) {
          setPrefijoPicking(config.prefijoPicking);
        }

        // Establecer consultar faltante solo en depósito asignado
        if (config.consultarFaltanteSoloDepositoAsignado !== undefined) {
          setConsultarFaltanteSoloDepositoAsignado(config.consultarFaltanteSoloDepositoAsignado);
        }

        // Establecer permitir pickear más que la indicada
        if (config.permitirPickearMasQueIndicada !== undefined) {
          setPermitirPickearMasQueIndicada(config.permitirPickearMasQueIndicada);
        }

        // Establecer consolidar documentos listos
        if (config.consolidarDocumentos !== undefined) {
          setConsolidarDocumentos(config.consolidarDocumentos);
        }

        // Establecer zonas de prioridad de pickeo
        if (config.zonasPrioridadPickeo && Array.isArray(config.zonasPrioridadPickeo)) {
          setZonasPrioridadPickeo(config.zonasPrioridadPickeo);
        }

        // Establecer clientes de prioridad de pickeo
        if (config.clientesPrioridadPickeo && Array.isArray(config.clientesPrioridadPickeo)) {
          setClientesPrioridadPickeo(config.clientesPrioridadPickeo);
        }
      }
    } catch (error) {
      showNotification('Error al cargar configuración de picking', 'error');
    }
  };

  const cargarConfiguracionPickingControl = async () => {
    try {
      const response = await API.settings.getPickingControlConfig();

      if (response.data) {
        const config = response.data;

        if (config.moduleKey !== undefined) {
          setPuertaPickingControl(config.moduleKey);
        }

        if (config.controlarPickings !== undefined) {
          setControlarPickings(config.controlarPickings);
        }

        if (config.controlState) {
          setSelectedEstadoControlPicking(config.controlState);
        }
      }
    } catch (error) {
      showNotification('Error al cargar configuración de picking control', 'error');
    }
  };

  // Cargar configuración de packing/armado
  const cargarConfiguracionPacking = async () => {
    try {
      const response = await API.settings.getPackingConfig();

      if (response.data) {
        const config = response.data;

        if (config.moduleKey !== undefined) {
          setPuertaPacking(config.moduleKey);
        }

        if (config.buildState) {
          setSelectedEstadoArmado(config.buildState);
        }

        if (config.processState) {
          setSelectedEstadoProcesoArmado(config.processState);
        }

        // Establecer fechas de Armado
        if (config.dateFrom) {
          setFechaDesdeArmado(config.dateFrom);
        }
        if (config.daysFromCurrent) {
          setDiasDesdeActualArmado(config.daysFromCurrent);
        }
        if (config.dateTo) {
          setFechaHastaArmado(config.dateTo);
        }
        if (config.daysToCurrent) {
          setDiasHastaActualArmado(config.daysToCurrent);
        }
      }
    } catch (error) {
      showNotification('Error al cargar configuración de packing', 'error');
    }
  };

  // Cargar configuración de packing control
  const cargarConfiguracionPackingControl = async () => {
    try {
      const response = await API.settings.getPackingControlConfig();

      if (response.data) {
        const config = response.data;

        if (config.moduleKey !== undefined) {
          setPuertaPackingControl(config.moduleKey);
        }

        if (config.controlState) {
          setSelectedEstadoControlArmado(config.controlState);
        }

        if (config.documentType) {
          setSelectedDocumentoGenerar(config.documentType);
        }

        if (config.documentPrefix) {
          setPrefijoDocumentoArmadoControl(config.documentPrefix);
        }

        if (config.controlledDocumentState) {
          setSelectedEstadoDocumentoControlado(config.controlledDocumentState);
        }
      }
    } catch (error) {
      showNotification('Error al cargar configuración de packing control', 'error');
    }
  };

  // Cargar datos cuando se monta el componente
  useEffect(() => {
    cargarTiposDocumentos();
    cargarTiposDocumentosGenerar();
    cargarEstadosDocumentos();
    cargarConfiguracionPicking();
    cargarConfiguracionPickingControl();
    cargarConfiguracionPacking();
    cargarConfiguracionPackingControl();
    cargarConfiguracionRemitos();
    cargarDepositos();
    cargarUsuarios();
    cargarZonas();
    cargarClientes();
  }, []);

  // Manejar cambio en el select múltiple
  const handleTiposDocumentosChange = (event: SelectChangeEvent<typeof selectedTiposDocumentos>) => {
    const {
      target: { value },
    } = event;
    setSelectedTiposDocumentos(
      typeof value === 'string' ? value.split(',') : value,
    );
  };

  // Manejar cambios en los selects de estados
  const handleEstadoPrepararChange = (event: SelectChangeEvent<string>) => {
    setSelectedEstadoPreparar(event.target.value);
  };

  const handleEstadoPickingChange = (event: SelectChangeEvent<string>) => {
    setSelectedEstadoPicking(event.target.value);
  };

  const handleEstadoArmadoChange = (event: SelectChangeEvent<string>) => {
    setSelectedEstadoArmado(event.target.value);
  };

  const handleEstadoProcesoArmadoChange = (event: SelectChangeEvent<string>) => {
    setSelectedEstadoProcesoArmado(event.target.value);
  };

  const handleEstadoControlPickingChange = (event: SelectChangeEvent<string>) => {
    setSelectedEstadoControlPicking(event.target.value);
  };

  const handleEstadoControlArmadoChange = (event: SelectChangeEvent<string>) => {
    setSelectedEstadoControlArmado(event.target.value);
  };

  const handleDocumentoGenerarChange = (event: SelectChangeEvent<string>) => {
    setSelectedDocumentoGenerar(event.target.value);
  };

  const handleEstadoDocumentoControladoChange = (event: SelectChangeEvent<string>) => {
    setSelectedEstadoDocumentoControlado(event.target.value);
  };

  const handlePrefijoDocumentoArmadoControlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPrefijoDocumentoArmadoControl(event.target.value);
  };

  // Manejar cambios en fechas y días
  const handleFechaDesdeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFechaDesde(event.target.value);
    // Limpiar días cuando se selecciona fecha específica
    setDiasDesdeActual('');
  };

  const handleDiasDesdeActualChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDiasDesdeActual(event.target.value);
    // Limpiar fecha cuando se selecciona días
    setFechaDesde('');
  };

  const handleFechaHastaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFechaHasta(event.target.value);
    // Limpiar días cuando se selecciona fecha específica
    setDiasHastaActual('');
  };

  const handleDiasHastaActualChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDiasHastaActual(event.target.value);
    // Limpiar fecha cuando se selecciona días
    setFechaHasta('');
  };

  // Manejar cambios en fechas de Armado
  const handleFechaDesdeArmadoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFechaDesdeArmado(event.target.value);
    // Limpiar días cuando se selecciona fecha específica
    setDiasDesdeActualArmado('');
  };

  const handleDiasDesdeActualArmadoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDiasDesdeActualArmado(event.target.value);
    // Limpiar fecha cuando se selecciona días
    setFechaDesdeArmado('');
  };

  const handleFechaHastaArmadoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFechaHastaArmado(event.target.value);
    // Limpiar días cuando se selecciona fecha específica
    setDiasHastaActualArmado('');
  };

  const handleDiasHastaActualArmadoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDiasHastaActualArmado(event.target.value);
    // Limpiar fecha cuando se selecciona días
    setFechaHastaArmado('');
  };

  // Manejar cambios en puertas de panel
  const handlePuertaPickingChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    setPuertaPicking(isNaN(value) ? undefined : value);
  };

  const handlePuertaPickingControlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    setPuertaPickingControl(isNaN(value) ? undefined : value);
  };

  const handlePuertaPackingChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    setPuertaPacking(isNaN(value) ? undefined : value);
  };

  const handlePuertaPackingControlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    setPuertaPackingControl(isNaN(value) ? undefined : value);
  };

  const handlePuertaRemitosChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    setPuertaRemitos(isNaN(value) ? undefined : value);
  };

  const handlePuertaReportesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    setPuertaReportes(isNaN(value) ? undefined : value);
  };

  const handlePrefijoRemitoTransferenciaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    setPrefijoRemitoTransferencia(isNaN(value) ? undefined : value);
  };

  // Manejar cambios en prioridad de pickeo
  const handleZonasPrioridadPickeoChange = (value: (string | number)[]) => {
    setZonasPrioridadPickeo(value as string[]);
  };

  const handleClientesPrioridadPickeoChange = (value: (string | number)[]) => {
    setClientesPrioridadPickeo(value as string[]);
  };

  // Datos de prueba para prioridad de pickeo
  const zonasTest: MTSMultiSelectOption[] = [
    { value: 'ZONA-A', label: 'Zona A - Almacén Principal' },
    { value: 'ZONA-B', label: 'Zona B - Refrigerado' },
    { value: 'ZONA-C', label: 'Zona C - Congelado' },
    { value: 'ZONA-D', label: 'Zona D - Seco' },
    { value: 'ZONA-E', label: 'Zona E - Químicos' },
    { value: 'ZONA-F', label: 'Zona F - Frágil' },
    { value: 'ZONA-G', label: 'Zona G - Pesado' },
    { value: 'ZONA-H', label: 'Zona H - Líquidos' },
  ];

  const clientesTest: MTSMultiSelectOption[] = [
    { value: 'CLI-001', label: 'Cliente 001 - Empresa ABC S.A.' },
    { value: 'CLI-002', label: 'Cliente 002 - Distribuidora XYZ' },
    { value: 'CLI-003', label: 'Cliente 003 - Supermercado 123' },
    { value: 'CLI-004', label: 'Cliente 004 - Farmacia Central' },
    { value: 'CLI-005', label: 'Cliente 005 - Restaurante El Buen Sabor' },
    { value: 'CLI-006', label: 'Cliente 006 - Tienda de Conveniencia' },
    { value: 'CLI-007', label: 'Cliente 007 - Hospital San José' },
    { value: 'CLI-008', label: 'Cliente 008 - Escuela Primaria' },
    { value: 'CLI-009', label: 'Cliente 009 - Hotel Plaza' },
    { value: 'CLI-010', label: 'Cliente 010 - Oficina Corporativa' },
  ];

  // Funciones para cargar zonas y clientes
  const cargarZonas = async () => {
    try {
      setLoadingZonas(true);
      const response = await API.settings.getZonas();

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        setZonas(response.data?.zones || []);
      } else {
        showNotification('Error al cargar zonas', 'error');
      }
    } catch (error) {
      showNotification('Error al cargar zonas', 'error');
    } finally {
      setLoadingZonas(false);
    }
  };

  const cargarClientes = async () => {
    try {
      setLoadingClientes(true);
      const response = await API.settings.getClientes();

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        setClientes(response.data?.clients || []);
      } else {
        showNotification('Error al cargar clientes', 'error');
      }
    } catch (error) {
      showNotification('Error al cargar clientes', 'error');
    } finally {
      setLoadingClientes(false);
    }
  };

  // Guardar configuración de armado
  const guardarConfiguracionArmado = async () => {
    try {
      const payload: PackingConfigPayload = {
        moduleKey: puertaPacking,
        buildState: selectedEstadoArmado,
        processState: selectedEstadoProcesoArmado || undefined,
        dateFrom: fechaDesdeArmado || undefined,
        daysFromCurrent: diasDesdeActualArmado || undefined,
        dateTo: fechaHastaArmado || undefined,
        daysToCurrent: diasHastaActualArmado || undefined
      };

      const response = await API.settings.savePackingConfig(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Configuración de armado guardada exitosamente',
          'success'
        );
      } else {
        showNotification(
          response.statusMsg || 'Error al guardar la configuración de armado',
          'error'
        );
      }
    } catch (error) {
      showNotification(
        'Error de conexión al guardar la configuración de armado',
        'error'
      );
    }
  };

  // Guardar configuración de picking
  const guardarConfiguracionPicking = async () => {
    try {

      const payload: PickingConfigPayload = {
        moduleKey: puertaPicking,
        documentTypes: selectedTiposDocumentos,
        prepareState: selectedEstadoPreparar,
        dateFrom: fechaDesde || undefined,
        daysFromCurrent: diasDesdeActual || undefined,
        dateTo: fechaHasta || undefined,
        daysToCurrent: diasHastaActual || undefined,
        prefijoPicking: prefijoPicking || undefined,
        consultarFaltanteSoloDepositoAsignado: consultarFaltanteSoloDepositoAsignado,
        permitirPickearMasQueIndicada: permitirPickearMasQueIndicada,
        consolidarDocumentos: consolidarDocumentos,
        zonasPrioridadPickeo: zonasPrioridadPickeo,
        clientesPrioridadPickeo: clientesPrioridadPickeo
      };

      const response = await API.settings.savePickingConfig(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Configuración de picking guardada exitosamente',
          'success'
        );
      } else {
        showNotification(
          response.statusMsg || 'Error al guardar la configuración de picking',
          'error'
        );
      }
    } catch (error) {
      showNotification(
        'Error de conexión al guardar la configuración de picking',
        'error'
      );
    }
  };

  // Guardar configuración de picking control
  const guardarConfiguracionPickingControl = async () => {
    try {
      const payload: PickingControlConfigPayload = {
        moduleKey: puertaPickingControl,
        controlarPickings: controlarPickings,
        controlState: selectedEstadoControlPicking
      };

      const response = await API.settings.savePickingControlConfig(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Configuración de picking control guardada exitosamente',
          'success'
        );
      } else {
        showNotification(
          response.statusMsg || 'Error al guardar la configuración de picking control',
          'error'
        );
      }
    } catch (error) {
      showNotification(
        'Error de conexión al guardar la configuración de picking control',
        'error'
      );
    }
  };

  // Guardar configuración de packing control
  const guardarConfiguracionPackingControl = async () => {
    try {
      const payload: PackingControlConfigPayload = {
        moduleKey: puertaPackingControl,
        controlState: selectedEstadoControlArmado,
        documentType: selectedDocumentoGenerar,
        documentPrefix: prefijoDocumentoArmadoControl || undefined,
        controlledDocumentState: selectedEstadoDocumentoControlado
      };

      const response = await API.settings.savePackingControlConfig(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Configuración de packing control guardada exitosamente',
          'success'
        );
      } else {
        showNotification(
          response.statusMsg || 'Error al guardar la configuración de packing control',
          'error'
        );
      }
    } catch (error) {
      showNotification(
        'Error de conexión al guardar la configuración de packing control',
        'error'
      );
    }
  };

  // Cargar configuración de remitos
  const cargarConfiguracionRemitos = async () => {
    try {
      const response = await API.settings.getRemitoConfig();

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        if (response.data) {
          setPuertaRemitos(response.data.moduleKey);
          setPrefijoRemitoTransferencia(response.data.documentPrefix);
        }
      }
    } catch (error) {
      showNotification('Error al cargar configuración de remitos', 'error');
    }
  };

  // Guardar configuración de remitos
  const guardarConfiguracionRemitos = async () => {
    try {
      const payload: RemitoConfigPayload = {
        moduleKey: puertaRemitos,
        documentPrefix: prefijoRemitoTransferencia
      };

      const response = await API.settings.saveRemitoConfig(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Configuración de remitos guardada exitosamente',
          'success'
        );
      } else {
        showNotification(
          response.statusMsg || 'Error al guardar la configuración de remitos',
          'error'
        );
      }
    } catch (error) {
      showNotification(
        'Error de conexión al guardar la configuración de remitos',
        'error'
      );
    }
  };



  // Función para actualizar depósito de un usuario
  const handleDepositoChange = async (userId: number, newDepositoCode: string, destiny: string = 'deposit') => {
    try {
      // Hacer POST al API
      const payload = {
        user: userId,
        destiny: destiny as 'deposit' | 'asignatedDeposit',
        deposit: newDepositoCode
      };

      const response = await API.settings.updateUserDestiny(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Depósito actualizado exitosamente',
          'success'
        );
      } else {
        showNotification(
          response.statusMsg || 'Error al actualizar el depósito',
          'error'
        );
      }
    } catch (error) {
      showNotification(
        'Error de conexión al actualizar el depósito',
        'error'
      );
    }
  };

  // Función para actualizar ubicación de un usuario
  const handleUbicacionChange = (userId: number, newUbicacion: string) => {
    // Esta función solo actualiza el estado local, la lógica real está en onBlur
  };

  // Función para guardar ubicación cuando el usuario termina de escribir
  const handleUbicacionBlur = async (userId: number, newUbicacion: string) => {
    try {
      // Hacer POST al API
      const payload = {
        user: userId,
        destiny: 'location' as const,
        location: newUbicacion
      };

      const response = await API.settings.updateUserDestiny(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Ubicación actualizada exitosamente',
          'success'
        );
      } else {
        showNotification(
          response.statusMsg || 'Error al actualizar la ubicación',
          'error'
        );
      }
    } catch (error) {
      showNotification(
        'Error de conexión al actualizar la ubicación',
        'error'
      );
    }
  };


  return (
    <AppLayout
      title="Configuración"
      subtitle="Configuración del sistema y preferencias de usuario"
    >
      <div className="space-y-6">

        <Box sx={{ width: '100%' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={value}
              onChange={handleChange}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="configuración tabs"
            >
              <Tab label="Ubicaciones" {...a11yProps(0)} />
              <Tab label="Picking" {...a11yProps(1)} />
              <Tab label="Picking Control" {...a11yProps(2)} />
              <Tab label="Armado" {...a11yProps(3)} />
              <Tab label="Armado Control" {...a11yProps(4)} />
              <Tab label="Remitos" {...a11yProps(5)} />
              {/* <Tab label="Reportes" {...a11yProps(6)} /> */}
            </Tabs>
          </Box>

          {/* Tab UBICACIONES */}
          <TabPanel value={value} index={0}>
            <div className="space-y-6">
              <UsersTable
                users={usuariosReales}
                loading={loadingUsuarios}
                onUserUpdate={(user, _updates) => {
                  // TODO: Implementar actualización de usuario
                  showNotification(`Actualizando usuario ${user.name}`, 'info');
                }}
                onRefresh={cargarUsuarios}
                depositos={depositos}
                loadingDepositos={loadingDepositos}
                onDepositoChange={handleDepositoChange}
                onUbicacionChange={handleUbicacionChange}
                onUbicacionBlur={handleUbicacionBlur}
              />
            </div>
          </TabPanel>

          {/* Tab PICKING */}
          <TabPanel value={value} index={1}>
            <div className="space-y-6">
              {/* Fila superior: Puerta de Panel y Fechas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tarjeta: Puerta de Panel */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-4">Puerta de Panel</h4>
                  <div className="max-w-xs">
                    <TextField
                      label="Puerta de panel"
                      type="number"
                      value={puertaPicking || ''}
                      onChange={handlePuertaPickingChange}
                      size="small"
                      fullWidth
                      placeholder="Ej: 1"
                      inputProps={{
                        min: 1,
                        max: 99
                      }}
                    />
                    <div className="text-xs text-gray-600 mt-1">
                      Número de puerta del panel para el módulo de picking
                    </div>
                  </div>
                </div>

                {/* Tarjeta: Configuración de Fechas de Búsqueda */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-4">Configuración de Fechas de Búsqueda</h4>

                  {/* Fecha Desde */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="max-w-xs">
                      <TextField
                        label="Fecha Desde"
                        type="date"
                        value={fechaDesde}
                        onChange={handleFechaDesdeChange}
                        size="small"
                        fullWidth
                        InputLabelProps={{
                          shrink: true,
                        }}
                        disabled={!!diasDesdeActual}
                      />
                      <div className="text-xs text-gray-600 mt-1">
                        Fecha específica desde la cual buscar documentos
                      </div>
                    </div>
                    <div className="max-w-xs">
                      <TextField
                        label="Cantidad de Días Desde Fecha Actual"
                        type="number"
                        value={diasDesdeActual}
                        onChange={handleDiasDesdeActualChange}
                        size="small"
                        fullWidth
                        placeholder="Ej: 7"
                        disabled={!!fechaDesde}
                        inputProps={{
                          min: 0,
                          max: 365
                        }}
                      />
                      <div className="text-xs text-gray-600 mt-1">
                        Cantidad de días hacia atrás desde hoy para buscar documentos
                      </div>
                    </div>
                  </div>

                  {/* Fecha Hasta */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="max-w-xs">
                      <TextField
                        label="Fecha Hasta"
                        type="date"
                        value={fechaHasta}
                        onChange={handleFechaHastaChange}
                        size="small"
                        fullWidth
                        InputLabelProps={{
                          shrink: true,
                        }}
                        disabled={!!diasHastaActual}
                      />
                      <div className="text-xs text-gray-600 mt-1">
                        Fecha específica hasta la cual buscar documentos
                      </div>
                    </div>
                    <div className="max-w-xs">
                      <TextField
                        label="Cantidad de Días Hasta Fecha Actual"
                        type="number"
                        value={diasHastaActual}
                        onChange={handleDiasHastaActualChange}
                        size="small"
                        fullWidth
                        placeholder="Ej: 0"
                        disabled={!!fechaHasta}
                        inputProps={{
                          min: 0,
                          max: 365
                        }}
                      />
                      <div className="text-xs text-gray-600 mt-1">
                        Cantidad de días hacia adelante desde hoy para buscar documentos
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tarjeta: Configuración de Documentos */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Columna Izquierda: Configuración de Documentos */}
                  <div className="space-y-6">
                    <h4 className="font-semibold mb-4">Configuración de Documentos</h4>
                    
                    {/* Checkbox para consolidar documentos listos */}
                    <div>
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id="consolidarDocumentos"
                          checked={consolidarDocumentos}
                          onChange={(e) => setConsolidarDocumentos(e.target.checked)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="consolidarDocumentos" className="text-sm font-medium text-gray-700">
                          Consolidar documentos listos para pickear
                        </label>
                      </div>
                      <div className="text-xs text-gray-600">
                        Si está activado, los documentos listos para pickear se mostrarán consolidados en lugar de separados
                      </div>
                    </div>

                    {/* Input para Prefijo de Pickings */}
                    <div className="space-y-2">
                      <TextField
                        label="Prefijo de Pickings"
                        type="text"
                        value={prefijoPicking}
                        onChange={(event) => setPrefijoPicking(event.target.value)}
                        size="small"
                        fullWidth
                        placeholder="Ej: PICK"
                        inputProps={{
                          maxLength: 10
                        }}
                      />
                      <div className="text-xs text-gray-600">
                        Prefijo de documentos de picking generados
                      </div>
                    </div>

                    {/* Select múltiple para tipos de documentos */}
                    <div className="space-y-2">
                      <FormControl fullWidth size="small">
                        <InputLabel id="tipos-documentos-label">Tipos de Documentos</InputLabel>
                        <Select
                          labelId="tipos-documentos-label"
                          id="tipos-documentos-select"
                          multiple
                          value={selectedTiposDocumentos}
                          onChange={handleTiposDocumentosChange}
                          input={<OutlinedInput label="Tipos de Documentos" />}
                          renderValue={(selected) => (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {selected.map((value) => {
                                const tipo = tiposDocumentos.find(t => t.id === value);
                                return (
                                  <MTSBadge
                                    key={value}
                                    variant="primary"
                                    size="small"
                                    rounded
                                  >
                                    {tipo ? `${tipo.letter} - ${capitalizarTexto(tipo.name)}` : value}
                                  </MTSBadge>
                                );
                              })}
                            </Box>
                          )}
                          MenuProps={MenuProps}
                          disabled={loadingTiposDocumentos}
                        >
                          {tiposDocumentos.map((tipo) => (
                            <MenuItem
                              key={tipo.id}
                              value={tipo.id}
                              style={getStyles(tipo.id, selectedTiposDocumentos, theme)}
                            >
                              {tipo.letter} - {capitalizarTexto(tipo.name)}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      <div className="text-xs text-gray-600">
                        Tipos de documentos que se incluirán en el proceso de picking
                      </div>
                      {loadingTiposDocumentos && (
                        <p className="text-sm text-gray-500">Cargando tipos de documentos...</p>
                      )}
                    </div>

                    {/* Select para Estado de Pedido A Preparar */}
                    <div className="space-y-2">
                      <FormControl fullWidth size="small">
                        <InputLabel id="estado-preparar-label">Estado de Pedido A Preparar</InputLabel>
                        <Select
                          labelId="estado-preparar-label"
                          id="estado-preparar-select"
                          value={selectedEstadoPreparar}
                          onChange={handleEstadoPrepararChange}
                          input={<OutlinedInput label="Estado de Pedido A Preparar" />}
                          disabled={loadingEstadosDocumentos}
                        >
                          {estadosDocumentos.map((estado) => (
                            <MenuItem key={estado.name} value={estado.name}>
                              {capitalizarTexto(estado.description || estado.name)}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      <div className="text-xs text-gray-600">
                        Estado que tendrán los documentos cuando estén listos para preparar
                      </div>
                      {loadingEstadosDocumentos && (
                        <p className="text-sm text-gray-500">Cargando estados de documentos...</p>
                      )}
                    </div>
                  </div>

                  {/* Columna Derecha: Prioridad de Pickeo */}
                  <div className="space-y-6">
                    <h4 className="font-semibold mb-4">Prioridad de Pickeo</h4>

                    {/* Selector de Zonas */}
                    <div>
                      <MTSMultiSelect
                        options={Array.isArray(zonas) ? zonas.map(zona => ({ value: zona.id, label: `(${zona.id}) ${zona.desc}` })) : []}
                        value={zonasPrioridadPickeo}
                        onChange={handleZonasPrioridadPickeoChange}
                        label="Zonas con Prioridad"
                        placeholder="Seleccionar zonas..."
                        size="small"
                        chipVariant="outlined"
                        chipColor="primary"
                        fullWidth={true}
                        loading={loadingZonas}
                        noOptionsText={loadingZonas ? "Cargando zonas..." : "No hay zonas disponibles"}
                      />
                      <div className="text-xs text-gray-600">
                        Zonas que tendrán prioridad en el proceso de picking
                      </div>
                    </div>

                    {/* Selector de Clientes */}
                    <div>
                      <MTSMultiSelect
                        options={Array.isArray(clientes) ? clientes.map(cliente => ({ value: cliente.id, label: `(${cliente.id}) ${cliente.desc}` })) : []}
                        value={clientesPrioridadPickeo}
                        onChange={handleClientesPrioridadPickeoChange}
                        label="Clientes con Prioridad"
                        placeholder="Seleccionar clientes..."
                        size="small"
                        chipVariant="outlined"
                        chipColor="secondary"
                        fullWidth={true}
                        loading={loadingClientes}
                        noOptionsText={loadingClientes ? "Cargando clientes..." : "No hay clientes disponibles"}
                      />
                      <div className="text-xs text-gray-600">
                        Clientes que tendrán prioridad en el proceso de picking
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tarjeta: Configuración de Items */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Configuración de Items</h4>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="consultarFaltanteSoloDepositoAsignado"
                        checked={consultarFaltanteSoloDepositoAsignado}
                        onChange={(e) => setConsultarFaltanteSoloDepositoAsignado(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="consultarFaltanteSoloDepositoAsignado" className="text-sm font-medium text-gray-700">
                        Consultar Faltante de Stock solo en Depósito Asignado
                      </label>
                    </div>
                    <div className="text-xs text-gray-600">
                      Si está activado, solo se consultará el stock faltante en el depósito específico asignado al usuario
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="permitirPickearMasQueIndicada"
                        checked={permitirPickearMasQueIndicada}
                        onChange={(e) => setPermitirPickearMasQueIndicada(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="permitirPickearMasQueIndicada" className="text-sm font-medium text-gray-700">
                        Permitir pickear más que la indicada
                      </label>
                    </div>
                    <div className="text-xs text-gray-600">
                      Si está activado, se permitirá pickear una cantidad mayor a la indicada en el documento
                    </div>
                  </div>
                </div>
              </div>


              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={guardarConfiguracionPicking}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
            </div>
          </TabPanel>

          {/* Tab PICKING CONTROL */}
          <TabPanel value={value} index={2}>
            <div className="space-y-6">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  {/* Puerta de panel */}
                  <div className="space-y-4 mb-6">
                    <h4 className="font-semibold text-gray-800">Puerta de Panel</h4>
                    <div className="max-w-xs">
                      <TextField
                        label="Puerta de panel"
                        type="number"
                        value={puertaPickingControl || ''}
                        onChange={handlePuertaPickingControlChange}
                        size="small"
                        fullWidth
                        placeholder="Ej: 2"
                        inputProps={{
                          min: 1,
                          max: 99
                        }}
                      />
                      <div className="text-xs text-gray-600 mt-1">
                        Número de puerta del panel para el módulo de picking control
                      </div>
                    </div>
                  </div>

                  {/* Checkbox para controlar pickings */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="controlarPickings"
                      checked={controlarPickings}
                      onChange={(e) => setControlarPickings(e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="controlarPickings" className="text-sm font-medium text-gray-700">
                      Controlar Pickings
                    </label>
                  </div>
                  <div className="text-xs text-gray-600 mt-2">
                    Si está activado, se habilitará el control de cantidad de los pickings realizados
                  </div>

                </div>

              </div>

              {/* Tarjeta: Configuración de Estados */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Configuración de Documentos</h4>

                {/* Select para Estado de Control Picking */}
                <div className="max-w-md">
                  <FormControl fullWidth size="small">
                    <InputLabel id="estado-control-picking-label">Estado de Control Picking</InputLabel>
                    <Select
                      labelId="estado-control-picking-label"
                      id="estado-control-picking-select"
                      value={selectedEstadoControlPicking}
                      onChange={handleEstadoControlPickingChange}
                      input={<OutlinedInput label="Estado de Control Picking" />}
                      disabled={loadingEstadosDocumentos}
                    >
                      {estadosDocumentos.map((estado) => (
                        <MenuItem key={estado.name} value={estado.name}>
                          {capitalizarTexto(estado.description || estado.name)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <div className="text-xs text-gray-600 mt-1">
                    Estado que tendrán los documentos cuando estén siendo controlados
                  </div>
                </div>
              </div>

              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={guardarConfiguracionPickingControl}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
            </div>

          </TabPanel>

          {/* Tab ARMADO */}
          <TabPanel value={value} index={3}>
            <div className="space-y-6">
              {/* Fila superior: Puerta de Panel y Fechas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tarjeta: Puerta de Panel */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-4">Puerta de Panel</h4>
                  <div className="max-w-xs">
                    <TextField
                      label="Puerta de panel"
                      type="number"
                      value={puertaPacking || ''}
                      onChange={handlePuertaPackingChange}
                      size="small"
                      fullWidth
                      placeholder="Ej: 3"
                      inputProps={{
                        min: 1,
                        max: 99
                      }}
                    />
                    <div className="text-xs text-gray-600 mt-1">
                      Número de puerta del panel para el módulo de armado
                    </div>
                  </div>
                </div>

                {/* Tarjeta: Configuración de Fechas de Documentos */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-4">Configuración de Fechas de Documentos</h4>
                  <div className="space-y-4">
                    {/* Fecha Desde */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="max-w-xs">
                        <TextField
                          label="Fecha Desde"
                          type="date"
                          value={fechaDesdeArmado}
                          onChange={handleFechaDesdeArmadoChange}
                          size="small"
                          fullWidth
                          InputLabelProps={{
                            shrink: true,
                          }}
                          disabled={!!diasDesdeActualArmado}
                        />
                        <div className="text-xs text-gray-600 mt-1">
                          Fecha específica desde la cual buscar documentos para armado
                        </div>
                      </div>
                      <div className="max-w-xs">
                        <TextField
                          label="Cantidad de Días Desde Fecha Actual"
                          type="number"
                          value={diasDesdeActualArmado}
                          onChange={handleDiasDesdeActualArmadoChange}
                          size="small"
                          fullWidth
                          placeholder="Ej: 7"
                          disabled={!!fechaDesdeArmado}
                          inputProps={{
                            min: 0,
                            max: 365
                          }}
                        />
                        <div className="text-xs text-gray-600 mt-1">
                          Cantidad de días hacia atrás desde hoy para buscar documentos
                        </div>
                      </div>
                    </div>

                    {/* Fecha Hasta */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="max-w-xs">
                        <TextField
                          label="Fecha Hasta"
                          type="date"
                          value={fechaHastaArmado}
                          onChange={handleFechaHastaArmadoChange}
                          size="small"
                          fullWidth
                          InputLabelProps={{
                            shrink: true,
                          }}
                          disabled={!!diasHastaActualArmado}
                        />
                        <div className="text-xs text-gray-600 mt-1">
                          Fecha específica hasta la cual buscar documentos para armado
                        </div>
                      </div>
                      <div className="max-w-xs">
                        <TextField
                          label="Cantidad de Días Hasta Fecha Actual"
                          type="number"
                          value={diasHastaActualArmado}
                          onChange={handleDiasHastaActualArmadoChange}
                          size="small"
                          fullWidth
                          placeholder="Ej: 0"
                          disabled={!!fechaHastaArmado}
                          inputProps={{
                            min: 0,
                            max: 365
                          }}
                        />
                        <div className="text-xs text-gray-600 mt-1">
                          Cantidad de días hacia adelante desde hoy para buscar documentos
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tarjeta: Configuración de Documentos */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Configuración de Documentos</h4>

                {/* Select para Estado de Armado */}
                <div className="max-w-md mb-4">
                  <FormControl fullWidth size="small">
                    <InputLabel id="estado-armado-label">Estado de Armado</InputLabel>
                    <Select
                      labelId="estado-armado-label"
                      id="estado-armado-select"
                      value={selectedEstadoArmado}
                      onChange={handleEstadoArmadoChange}
                      input={<OutlinedInput label="Estado de Armado" />}
                      disabled={loadingEstadosDocumentos}
                    >
                      {estadosDocumentos.map((estado) => (
                        <MenuItem key={estado.name} value={estado.name}>
                          {capitalizarTexto(estado.description || estado.name)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <div className="text-xs text-gray-600 mt-1">
                    Estado que tendrán los documentos cuando estén listos para armar
                  </div>
                </div>

                {/* Select para Estado en Proceso de Armado */}
                <div className="max-w-md">
                  <FormControl fullWidth size="small">
                    <InputLabel id="estado-proceso-armado-label">Estado en Proceso de Armado</InputLabel>
                    <Select
                      labelId="estado-proceso-armado-label"
                      id="estado-proceso-armado-select"
                      value={selectedEstadoProcesoArmado}
                      onChange={handleEstadoProcesoArmadoChange}
                      input={<OutlinedInput label="Estado en Proceso de Armado" />}
                      disabled={loadingEstadosDocumentos}
                    >
                      {estadosDocumentos.map((estado) => (
                        <MenuItem key={estado.name} value={estado.name}>
                          {capitalizarTexto(estado.description || estado.name)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <div className="text-xs text-gray-600 mt-1">
                    Estado que tendrán los documentos cuando estén siendo procesados en armado
                  </div>
                </div>

              </div>
              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={guardarConfiguracionArmado}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
            </div>

          </TabPanel>

          {/* Tab PACKING CONTROL */}
          <TabPanel value={value} index={4}>
            <div className="space-y-6">
              {/* Fila superior: Puerta de Panel y Configuración de Documentos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tarjeta: Puerta de Panel */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-4">Puerta de Panel</h4>
                  <div className="max-w-xs">
                    <TextField
                      label="Puerta de panel"
                      type="number"
                      value={puertaPackingControl || ''}
                      onChange={handlePuertaPackingControlChange}
                      size="small"
                      fullWidth
                      placeholder="Ej: 4"
                      inputProps={{
                        min: 1,
                        max: 99
                      }}
                    />
                    <div className="text-xs text-gray-600 mt-1">
                      Número de puerta del panel para el módulo de armado control
                    </div>
                  </div>
                </div>
              </div>

              {/* Tarjeta: Configuración de Documentos */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Configuración de Documentos</h4>

                {/* Select para Estado de Control de Armado */}
                <div className="max-w-md mb-4">
                  <FormControl fullWidth size="small">
                    <InputLabel id="estado-control-armado-label">Estado de Control de Armado</InputLabel>
                    <Select
                      labelId="estado-control-armado-label"
                      id="estado-control-armado-select"
                      value={selectedEstadoControlArmado}
                      onChange={handleEstadoControlArmadoChange}
                      input={<OutlinedInput label="Estado de Control de Armado" />}
                      disabled={loadingEstadosDocumentos}
                    >
                      {estadosDocumentos.map((estado) => (
                        <MenuItem key={estado.name} value={estado.name}>
                          {capitalizarTexto(estado.description || estado.name)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <div className="text-xs text-gray-600 mt-1">
                    Estado que tendrán los documentos cuando estén siendo controlados en armado
                  </div>
                </div>

                {/* Input para Prefijo de Documento */}
                <div className="max-w-md mb-4">
                  <TextField
                    label="Prefijo de Documento"
                    type="text"
                    value={prefijoDocumentoArmadoControl}
                    onChange={handlePrefijoDocumentoArmadoControlChange}
                    size="small"
                    fullWidth
                    placeholder="Ej: ARM"
                    inputProps={{
                      maxLength: 10
                    }}
                  />
                  <div className="text-xs text-gray-600 mt-1">
                    Prefijo de documentos de armado control generados
                  </div>
                </div>

                {/* Select para Documento a Generar */}
                <div className="max-w-md mb-4">
                  <FormControl fullWidth size="small">
                    <InputLabel id="documento-generar-label">Documento a Generar</InputLabel>
                    <Select
                      labelId="documento-generar-label"
                      id="documento-generar-select"
                      value={selectedDocumentoGenerar}
                      onChange={handleDocumentoGenerarChange}
                      input={<OutlinedInput label="Documento a Generar" />}
                      disabled={loadingTiposDocumentosGenerar}
                    >
                      {tiposDocumentosGenerar.map((tipo) => (
                        <MenuItem key={tipo.id} value={tipo.id}>
                          {tipo.letter} - {capitalizarTexto(tipo.name)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <div className="text-xs text-gray-600 mt-1">
                    Tipo de documento que se generará después del control de armado
                  </div>
                  {loadingTiposDocumentosGenerar && (
                    <p className="text-sm text-gray-500 mt-2">Cargando tipos de documentos a generar...</p>
                  )}
                </div>

                {/* Select para Estado de Documento Controlado */}
                <div className="max-w-md">
                  <FormControl fullWidth size="small">
                    <InputLabel id="estado-documento-controlado-label">Estado de Documento Controlado</InputLabel>
                    <Select
                      labelId="estado-documento-controlado-label"
                      id="estado-documento-controlado-select"
                      value={selectedEstadoDocumentoControlado}
                      onChange={handleEstadoDocumentoControladoChange}
                      input={<OutlinedInput label="Estado de Documento Controlado" />}
                      disabled={loadingEstadosDocumentos}
                    >
                      {estadosDocumentos.map((estado) => (
                        <MenuItem key={estado.name} value={estado.name}>
                          {capitalizarTexto(estado.description || estado.name)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <div className="text-xs text-gray-600 mt-1">
                    Estado que tendrán los documentos después de ser controlados exitosamente
                  </div>
                  {loadingEstadosDocumentos && (
                    <p className="text-sm text-gray-500 mt-2">Cargando estados de documentos...</p>
                  )}
                </div>
              </div>

              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={guardarConfiguracionPackingControl}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
            </div>

          </TabPanel>

          {/* Tab REMITOS */}
          <TabPanel value={value} index={5}>
            <div className="space-y-6">
              {/* Fila superior: Puerta de Panel y Configuración de Documentos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tarjeta: Puerta de Panel */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-4">Puerta de Panel</h4>
                  <div className="max-w-xs">
                    <TextField
                      label="Puerta de panel"
                      type="number"
                      value={puertaRemitos || ''}
                      onChange={handlePuertaRemitosChange}
                      size="small"
                      fullWidth
                      placeholder="Ej: 5"
                      inputProps={{
                        min: 1,
                        max: 99
                      }}
                    />
                    <div className="text-xs text-gray-600 mt-1">
                      Número de puerta del panel para el módulo de remitos
                    </div>
                  </div>
                </div>
              </div>

              {/* Tarjeta: Configuración de Documentos */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Configuración de Documentos</h4>

                {/* Input para Prefijo de Remito de Transferencia */}
                <div className="max-w-md">
                  <TextField
                    label="Prefijo de Remito de Transferencia"
                    type="number"
                    value={prefijoRemitoTransferencia || ''}
                    onChange={handlePrefijoRemitoTransferenciaChange}
                    size="small"
                    fullWidth
                    placeholder="Ej: 1"
                    inputProps={{
                      min: 1,
                      max: 999
                    }}
                  />
                  <div className="text-xs text-gray-600 mt-1">
                    Prefijo de documentos de remitos de transferencia
                  </div>
                </div>
              </div>

              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={guardarConfiguracionRemitos}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
            </div>

          </TabPanel>

          {/* Tab REPORTES */}
          <TabPanel value={value} index={6}>
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                {/* Puerta de panel */}
                <div className="space-y-4 mb-6">
                  <h4 className="font-semibold text-gray-800">Puerta de Panel</h4>
                  <div className="max-w-xs">
                    <TextField
                      label="Puerta de panel"
                      type="number"
                      value={puertaReportes || ''}
                      onChange={handlePuertaReportesChange}
                      size="small"
                      fullWidth
                      placeholder="Ej: 6"
                      inputProps={{
                        min: 1,
                        max: 99
                      }}
                    />
                  </div>
                </div>

                <h4 className="font-semibold mb-4">Configuración de Reportes</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Configuración de Reportes
                    </label>
                    <div className="text-sm text-gray-600">
                      Configuraciones específicas para reportes
                    </div>
                  </div>
                </div>
              </div>

              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={() => showNotification('Configuración de reportes guardada exitosamente', 'success')}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
            </div>

          </TabPanel>

        </Box>
      </div >
      <NotificationComponent />
    </AppLayout >
  );
}
