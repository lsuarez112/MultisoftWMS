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
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Paper,
  Checkbox,
  IconButton,
  Tooltip,
  FormControlLabel,
  Switch,
  Typography,
  Toolbar,
  alpha
} from '@mui/material';
import type { Theme, SelectChangeEvent } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

// Función para ocultar elementos visualmente pero mantenerlos accesibles
const visuallyHidden = {
  border: 0,
  margin: -1,
  padding: 0,
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
  wordWrap: 'normal',
} as const;
import { AppLayout, MTSButton, MTSBadge, MTSIcon } from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import type { TipoDocumento, EstadoDocumento, PickingConfigPayload, Deposito, User } from '../api/settings.api';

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

// Interfaces para la tabla de usuarios
interface UserData {
  id: number;
  userId: string;
  apellido: string;
  nombre: string;
  deposito: string;
  ubicacion: string;
}

// Datos de prueba para usuarios
const createUserData = (
  id: number,
  userId: string,
  apellido: string,
  nombre: string,
  deposito: string,
  ubicacion: string,
): UserData => {
  return {
    id,
    userId,
    apellido,
    nombre,
    deposito,
    ubicacion,
  };
};

const userRows: UserData[] = [];

// Opciones de depósitos (se cargarán desde el API)
const depositosOptions: string[] = [];



// Funciones de ordenamiento
function descendingComparator<T>(a: T, b: T, orderBy: keyof T) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}

type Order = 'asc' | 'desc';

function getComparator<Key extends keyof any>(
  order: Order,
  orderBy: Key,
): (
  a: { [key in Key]: number | string },
  b: { [key in Key]: number | string },
) => number {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

// Configuración de las columnas de la tabla
interface HeadCell {
  disablePadding: boolean;
  id: keyof UserData;
  label: string;
  numeric: boolean;
}

const headCells: readonly HeadCell[] = [
  {
    id: 'userId',
    numeric: false,
    disablePadding: false,
    label: 'Id Usuario',
  },
  {
    id: 'apellido',
    numeric: false,
    disablePadding: false,
    label: 'Apellido',
  },
  {
    id: 'nombre',
    numeric: false,
    disablePadding: false,
    label: 'Nombre',
  },
  {
    id: 'deposito',
    numeric: false,
    disablePadding: false,
    label: 'Depósito',
  },
  {
    id: 'ubicacion',
    numeric: false,
    disablePadding: false,
    label: 'Ubicación',
  },
];

// Props para el header de la tabla
interface EnhancedTableHeadProps {
  onRequestSort: (event: React.MouseEvent<unknown>, property: keyof UserData) => void;
  order: Order;
  orderBy: string;
}

// Componente del header de la tabla
function EnhancedTableHead(props: EnhancedTableHeadProps) {
  const { order, orderBy, onRequestSort } = props;
  const createSortHandler =
    (property: keyof UserData) => (event: React.MouseEvent<unknown>) => {
      onRequestSort(event, property);
    };

  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell) => (
          <TableCell
            key={headCell.id}
            align={headCell.numeric ? 'right' : 'left'}
            padding={headCell.disablePadding ? 'none' : 'normal'}
            sortDirection={orderBy === headCell.id ? order : false}
          >
            <TableSortLabel
              active={orderBy === headCell.id}
              direction={orderBy === headCell.id ? order : 'asc'}
              onClick={createSortHandler(headCell.id)}
            >
              {headCell.label}
              {orderBy === headCell.id ? (
                <Box component="span" sx={visuallyHidden}>
                  {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                </Box>
              ) : null}
            </TableSortLabel>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

// Props para la toolbar de la tabla
interface EnhancedTableToolbarProps {
  searchTerm: string;
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

// Componente de la toolbar de la tabla
function EnhancedTableToolbar(props: EnhancedTableToolbarProps) {
  const { searchTerm, onSearchChange } = props;
  return (
    <Toolbar
      sx={{
        pl: { sm: 2 },
        pr: { xs: 1, sm: 1 },
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <Typography
        sx={{ flex: '1 1 100%' }}
        variant="h6"
        id="tableTitle"
        component="div"
      >
        Preasignaciones de Depósitos y Ubicaciones
      </Typography>
             <TextField
         placeholder="Buscar usuario..."
         value={searchTerm}
         onChange={onSearchChange}
         size="small"
         sx={{ minWidth: 250 }}
         InputProps={{
           startAdornment: (
             <div style={{ display: 'flex', alignItems: 'center', marginRight: '8px' }}>
               <MTSIcon 
                 name="search" 
                 size="small" 
                 className="" 
                 color="rgba(0, 0, 0, 0.6)" 
               />
             </div>
           ),
         }}
       />
    </Toolbar>
  );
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
  const [loadingEstadosDocumentos, setLoadingEstadosDocumentos] = useState(false);

  // Estados para fechas y días de búsqueda
  const [fechaDesde, setFechaDesde] = useState<string>('');
  const [diasDesdeActual, setDiasDesdeActual] = useState<string>('');
  const [fechaHasta, setFechaHasta] = useState<string>('');
  const [diasHastaActual, setDiasHastaActual] = useState<string>('');

  // Estado para prefijo de picking
  const [prefijoPicking, setPrefijoPicking] = useState<string>('');

  // Estados para puertas de panel
  const [puertaPicking, setPuertaPicking] = useState<number | undefined>(undefined);
  const [puertaPickingControl, setPuertaPickingControl] = useState<number | undefined>(undefined);
  const [puertaPacking, setPuertaPacking] = useState<number | undefined>(undefined);
  const [puertaPackingControl, setPuertaPackingControl] = useState<number | undefined>(undefined);
  const [puertaRemitos, setPuertaRemitos] = useState<number | undefined>(undefined);
  const [puertaReportes, setPuertaReportes] = useState<number | undefined>(undefined);

  // Estados para la tabla de usuarios
  const [order, setOrder] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<keyof UserData>('userId');
  const [selected, setSelected] = useState<readonly number[]>([]);
  const [page, setPage] = useState(0);
  const [dense, setDense] = useState(true);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [userData, setUserData] = useState<UserData[]>(userRows);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Función para convertir usuarios reales al formato de la tabla
  const convertirUsuariosATabla = (usuarios: User[]): UserData[] => {
    return usuarios.map((user) => ({
      id: user.id,
      userId: `usrNro-${user.id.toString().padStart(3, '0')}`,
      apellido: user.lastName || '',
      nombre: user.name || '',
      deposito: user.deposit || '', // Este campo ahora contendrá el código del depósito
      ubicacion: user.locations || ''
    }));
  };

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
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
        // Convertir y actualizar los datos de la tabla
        const usuariosConvertidos = convertirUsuariosATabla(response.data.users);
        setUserData(usuariosConvertidos);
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

        // Establecer estado de pedido en picking
        if (config.pickingState) {
          setSelectedEstadoPicking(config.pickingState);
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
      }
    } catch (error) {
      showNotification('Error al cargar configuración de picking', 'error');
    }
  };

  // Cargar datos cuando se monta el componente
  useEffect(() => {
    cargarTiposDocumentos();
    cargarEstadosDocumentos();
    cargarConfiguracionPicking();
    cargarDepositos();
    cargarUsuarios();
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



  // Guardar configuración de picking
  const guardarConfiguracionPicking = async () => {
    try {

      const payload: PickingConfigPayload = {
        moduleKey: puertaPicking,
        documentTypes: selectedTiposDocumentos,
        prepareState: selectedEstadoPreparar,
        pickingState: selectedEstadoPicking,
        dateFrom: fechaDesde || undefined,
        daysFromCurrent: diasDesdeActual || undefined,
        dateTo: fechaHasta || undefined,
        daysToCurrent: diasHastaActual || undefined,
        prefijoPicking: prefijoPicking || undefined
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

  // Estados para la sección de test
  const [testEndpoint, setTestEndpoint] = useState<string>('');
  const [testResult, setTestResult] = useState<any>(null);
  const [testLoading, setTestLoading] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);

  // Función para hacer test de endpoints
  const testEndpointCall = async () => {
    if (!testEndpoint.trim()) {
      showNotification('Por favor ingresa un endpoint para probar', 'warning');
      return;
    }

    setTestLoading(true);
    setTestResult(null);
    setTestError(null);

    try {
      let response;
      const endpoint = testEndpoint.trim();
      
      // Parsear el endpoint para detectar parámetros
      const [baseEndpoint, queryString] = endpoint.split('?');
      const params: any = {};
      
      // Si hay query string, parsear parámetros clave-valor
      if (queryString) {
        const searchParams = new URLSearchParams(queryString);
        searchParams.forEach((value, key) => {
          params[key] = value;
        });
      }
      
      // Limpiar el endpoint base (remover barras iniciales)
      const cleanEndpoint = baseEndpoint.replace(/^\/+/, '').toLowerCase();
      
      // Parsear endpoint y parámetros

      // Mapeo de endpoints comunes para usar métodos específicos de la API
      switch (cleanEndpoint) {
        case 'auth/me':
          response = await API.auth.me();
          break;
        case 'auth':
          response = await API.auth.validateLogin();
          break;
        case 'config/tipos-documentos':
        case 'tipos-documentos':
        case 'tipos':
          response = await API.settings.getTiposDocumentos();
          break;
        case 'config/users':
        case 'users':
        case 'usuarios':
          response = await API.settings.getUsers();
          break;
        case 'picking/data':
        case 'picking':
          // Usar parámetros parseados automáticamente
          response = await API.picking.getPickingData(params);
          break;
        case 'config/estados-documentos':
        case 'estados-documentos':
        case 'estados':
          response = await API.settings.getEstadosDocumentos();
          break;
        case 'config/picking':
        case 'picking-config':
          response = await API.settings.getPickingConfig();
          break;
        case 'config/depositos':
        case 'depositos':
          response = await API.settings.getDepositos();
          break;
        case 'config/user-destiny':
        case 'user-destiny':
          // Para este endpoint necesitaríamos datos de ejemplo, pero lo incluimos en la lista
          showNotification('Este endpoint requiere datos específicos (user, destiny, deposit/location)', 'info');
          return;
        default:
          // Para cualquier otro endpoint, hacer una llamada GET genérica
          // Construir URL con parámetros si existen
          let url = cleanEndpoint;
          if (Object.keys(params).length > 0) {
            const searchParams = new URLSearchParams(params);
            url += `?${searchParams.toString()}`;
          }
          
          response = await fetch(url, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              // Incluir headers de autorización si es necesario
              ...(localStorage.getItem('token') && {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              })
            }
          });
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          
          response = await response.json();
          break;
      }

      setTestResult(response);
      showNotification(`Test exitoso para: ${endpoint}`, 'success');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Error desconocido';
      setTestError(errorMessage);
      showNotification(`Error en test: ${errorMessage}`, 'error');
    } finally {
      setTestLoading(false);
    }
  };

  // Función para limpiar resultados
  const clearTestResults = () => {
    setTestResult(null);
    setTestError(null);
    setTestEndpoint('');
  };

  // Funciones para manejar la tabla de usuarios
  const handleRequestSort = (
    event: React.MouseEvent<unknown>,
    property: keyof UserData,
  ) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = userData.map((n) => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event: React.MouseEvent<unknown>, id: number) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }
    setSelected(newSelected);
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleChangeDense = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDense(event.target.checked);
  };

  // Función para actualizar depósito de un usuario
  const handleDepositoChange = async (userId: number, newDepositoCode: string) => {
    try {
      // Actualizar el estado local inmediatamente para UI responsiva
      setUserData(prevData =>
        prevData.map(user =>
          user.id === userId ? { ...user, deposito: newDepositoCode } : user
        )
      );

      // Hacer POST al API
      const payload = {
        user: userId,
        destiny: 'deposit' as const,
        deposit: newDepositoCode // Ahora enviamos el código del depósito
      };

      const response = await API.settings.updateUserDestiny(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Depósito actualizado exitosamente',
          'success'
        );
      } else {
        // Revertir el cambio si hay error
        setUserData(prevData =>
          prevData.map(user =>
            user.id === userId ? { ...user, deposito: user.deposito } : user
          )
        );
        showNotification(
          response.statusMsg || 'Error al actualizar el depósito',
          'error'
        );
      }
    } catch (error) {
      // Revertir el cambio si hay error
      setUserData(prevData =>
        prevData.map(user =>
          user.id === userId ? { ...user, deposito: user.deposito } : user
        )
      );
      showNotification(
        'Error de conexión al actualizar el depósito',
        'error'
      );
    }
  };

  // Función para actualizar ubicación de un usuario (solo actualiza el estado local)
  const handleUbicacionChange = (userId: number, newUbicacion: string) => {
    setUserData(prevData =>
      prevData.map(user =>
        user.id === userId ? { ...user, ubicacion: newUbicacion } : user
      )
    );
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
        // Revertir el cambio si hay error
        setUserData(prevData =>
          prevData.map(user =>
            user.id === userId ? { ...user, ubicacion: user.ubicacion } : user
          )
        );
        showNotification(
          response.statusMsg || 'Error al actualizar la ubicación',
          'error'
        );
      }
    } catch (error) {
      // Revertir el cambio si hay error
      setUserData(prevData =>
        prevData.map(user =>
          user.id === userId ? { ...user, ubicacion: user.ubicacion } : user
        )
      );
      showNotification(
        'Error de conexión al actualizar la ubicación',
        'error'
      );
    }
  };

  // Función para manejar la búsqueda
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0); // Resetear a la primera página cuando se busca
  };

  // Filtrar datos según el término de búsqueda
  const filteredData = React.useMemo(() => {
    if (!searchTerm) return userData;
    
    const searchLower = searchTerm.toLowerCase();
    return userData.filter(user => 
      user.userId.toLowerCase().includes(searchLower) ||
      user.apellido.toLowerCase().includes(searchLower) ||
      user.nombre.toLowerCase().includes(searchLower) ||
      user.deposito.toLowerCase().includes(searchLower) ||
      user.ubicacion.toLowerCase().includes(searchLower)
    );
  }, [userData, searchTerm]);

  // Evitar salto de layout cuando se llega a la última página con filas vacías
  const emptyRows =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredData.length) : 0;

  const visibleRows = React.useMemo(
    () =>
      [...filteredData]
        .sort(getComparator(order, orderBy))
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [order, orderBy, page, rowsPerPage, filteredData],
  );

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
              <Tab label="Packing" {...a11yProps(3)} />
              <Tab label="Packing Control" {...a11yProps(4)} />
              <Tab label="Remitos" {...a11yProps(5)} />
              <Tab label="Reportes" {...a11yProps(6)} />
              <Tab label="Test" {...a11yProps(7)} />
            </Tabs>
          </Box>

          {/* Tab UBICACIONES */}
          <TabPanel value={value} index={0}>
            <div className="space-y-6">
              <Box sx={{ width: '100%' }}>
                <Paper sx={{ width: '100%', mb: 2 }}>
                                     <EnhancedTableToolbar 
                     searchTerm={searchTerm}
                     onSearchChange={handleSearchChange}
                   />
                  <TableContainer>
                    <Table
                      sx={{ minWidth: 750 }}
                      aria-labelledby="tableTitle"
                      size={dense ? 'small' : 'medium'}
                    >
                      <EnhancedTableHead
                        order={order}
                        orderBy={orderBy}
                        onRequestSort={handleRequestSort}
                      />
                                             <TableBody>
                         {loadingUsuarios ? (
                           <TableRow>
                             <TableCell colSpan={5} align="center">
                               <div className="flex items-center justify-center py-4">
                                 <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                 <span className="ml-2 text-gray-600">Cargando usuarios...</span>
                               </div>
                             </TableCell>
                           </TableRow>
                         ) : (
                           visibleRows.map((row, index) => {
                             const labelId = `enhanced-table-row-${index}`;

                             return (
                            <TableRow
                              hover
                              key={row.id}
                              sx={{ cursor: 'pointer' }}
                            >
                              <TableCell
                                component="th"
                                id={labelId}
                                scope="row"
                                padding="normal"
                              >
                                {row.userId}
                              </TableCell>
                              <TableCell>{row.apellido}</TableCell>
                              <TableCell>{row.nombre}</TableCell>
                                                             <TableCell>
                                 <Select
                                   value={row.deposito || ''}
                                   onChange={(e) => handleDepositoChange(row.id, e.target.value)}
                                   size="small"
                                   onClick={(e) => e.stopPropagation()}
                                   sx={{ minWidth: 120 }}
                                   disabled={loadingDepositos}
                                   displayEmpty
                                 >
                                   <MenuItem value="000">
                                     Sin depósito definido
                                   </MenuItem>
                                   {depositos.map((deposito) => (
                                     <MenuItem key={deposito.id} value={deposito.id}>
                                       {deposito.description}
                                     </MenuItem>
                                   ))}
                                 </Select>
                               </TableCell>
                                                             <TableCell>
                                 <TextField
                                   value={row.ubicacion}
                                   onChange={(e) => handleUbicacionChange(row.id, e.target.value)}
                                   onBlur={(e) => handleUbicacionBlur(row.id, e.target.value)}
                                   onKeyPress={(e) => {
                                     if (e.key === 'Enter') {
                                       const target = e.target as HTMLInputElement;
                                       handleUbicacionBlur(row.id, target.value);
                                     }
                                   }}
                                   size="small"
                                   onClick={(e) => e.stopPropagation()}
                                   sx={{ minWidth: 120 }}
                                 />
                               </TableCell>
                             </TableRow>
                           );
                         })
                         )}
                        {emptyRows > 0 && (
                          <TableRow
                            style={{
                              height: (dense ? 33 : 53) * emptyRows,
                            }}
                          >
                            <TableCell colSpan={5} />
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                                     <TablePagination
                     rowsPerPageOptions={[5, 10, 25]}
                     component="div"
                     count={filteredData.length}
                     rowsPerPage={rowsPerPage}
                     page={page}
                     onPageChange={handleChangePage}
                     onRowsPerPageChange={handleChangeRowsPerPage}
                     labelRowsPerPage="Filas por página:"
                     labelDisplayedRows={({ from, to, count }) =>
                       `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
                     }
                   />
                </Paper>

                             </Box>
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
                    </div>
                  </div>
                </div>
              </div>

                             {/* Tarjeta: Configuración de Documentos */}
               <div className="bg-white border border-gray-200 rounded-lg p-4">
                 <h4 className="font-semibold mb-4">Configuración de Documentos</h4>

                 {/* Input para Prefijo de Pickings */}
                 <div className="max-w-md mb-4">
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
                 </div>

                 {/* Select múltiple para tipos de documentos */}
                 <div className="max-w-md mb-4">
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
                   {loadingTiposDocumentos && (
                     <p className="text-sm text-gray-500 mt-2">Cargando tipos de documentos...</p>
                   )}
                 </div>

                 {/* Select para Estado de Pedido A Preparar */}
                 <div className="max-w-md mb-4">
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
                   {loadingEstadosDocumentos && (
                     <p className="text-sm text-gray-500 mt-2">Cargando estados de documentos...</p>
                   )}
                 </div>

                 {/* Select para Estado de Pedido En Picking */}
                 <div className="max-w-md">
                   <FormControl fullWidth size="small">
                     <InputLabel id="estado-picking-label">Estado de Pedido En Picking</InputLabel>
                     <Select
                       labelId="estado-picking-label"
                       id="estado-picking-select"
                       value={selectedEstadoPicking}
                       onChange={handleEstadoPickingChange}
                       input={<OutlinedInput label="Estado de Pedido En Picking" />}
                       disabled={loadingEstadosDocumentos}
                     >
                       {estadosDocumentos.map((estado) => (
                         <MenuItem key={estado.name} value={estado.name}>
                           {capitalizarTexto(estado.description || estado.name)}
                         </MenuItem>
                       ))}
                     </Select>
                   </FormControl>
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
                  </div>
                </div>

                <h4 className="font-semibold mb-4">Configuración de Picking Control</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Configuración de Control de Picking
                    </label>
                    <div className="text-sm text-gray-600">
                      Configuraciones específicas para el control de picking
                    </div>
                  </div>
                </div>
              </div>

              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={() => showNotification('Configuración de picking control guardada exitosamente', 'success')}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
            </div>

          </TabPanel>

          {/* Tab PACKING */}
          <TabPanel value={value} index={3}>
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                {/* Puerta de panel */}
                <div className="space-y-4 mb-6">
                  <h4 className="font-semibold text-gray-800">Puerta de Panel</h4>
                  <div className="max-w-xs">
                    <TextField
                      label="Puerta de panel"
                      type="number"
                      value={puertaPacking || ''}
                      onChange={handlePuertaPackingChange}
                      size="small"
                      fullWidth
                      placeholder="Ej: 2"
                      inputProps={{
                        min: 1,
                        max: 99
                      }}
                    />
                  </div>
                </div>

                <h4 className="font-semibold mb-4">Configuración de Packing</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Configuración de Packing
                    </label>
                    <div className="text-sm text-gray-600">
                      Configuraciones específicas para el packing
                    </div>
                  </div>
                </div>
              </div>

              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={() => showNotification('Configuración de packing guardada exitosamente', 'success')}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
            </div>

          </TabPanel>

          {/* Tab PACKING CONTROL */}
          <TabPanel value={value} index={4}>
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                {/* Puerta de panel */}
                <div className="space-y-4 mb-6">
                  <h4 className="font-semibold text-gray-800">Puerta de Panel</h4>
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
                  </div>
                </div>

                <h4 className="font-semibold mb-4">Configuración de Packing Control</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Configuración de Control de Packing
                    </label>
                    <div className="text-sm text-gray-600">
                      Configuraciones específicas para el control de packing
                    </div>
                  </div>
                </div>
              </div>

              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={() => showNotification('Configuración de packing control guardada exitosamente', 'success')}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
            </div>

          </TabPanel>

          {/* Tab REMITOS */}
          <TabPanel value={value} index={5}>
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                {/* Puerta de panel */}
                <div className="space-y-4 mb-6">
                  <h4 className="font-semibold text-gray-800">Puerta de Panel</h4>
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
                  </div>
                </div>

                <h4 className="font-semibold mb-4">Configuración de Remitos</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Configuración de Remitos
                    </label>
                    <div className="text-sm text-gray-600">
                      Configuraciones específicas para remitos
                    </div>
                  </div>
                </div>
              </div>

              {/* Botón de guardar sin tarjeta */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={() => showNotification('Configuración de remitos guardada exitosamente', 'success')}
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

                     {/* Tab Test - Nueva interfaz mejorada */}
           <TabPanel value={value} index={7}>
             <div className="space-y-6">
               <div className="bg-white border border-gray-200 rounded-lg p-6">
                 <h4 className="font-semibold mb-6">Pruebas de API - Endpoints</h4>
                 
                 {/* Input y botones de control */}
                 <div className="flex flex-col sm:flex-row gap-4 mb-6">
                   <div className="flex-1">
                                           <TextField
                        label="Endpoint a probar"
                        placeholder="Ej: auth/me, picking/data?deposit=001&location=A-01, config/users..."
                        value={testEndpoint}
                        onChange={(e) => setTestEndpoint(e.target.value)}
                        size="small"
                        fullWidth
                        disabled={testLoading}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            testEndpointCall();
                          }
                        }}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        💡 Puedes agregar parámetros usando formato: endpoint?clave=valor&clave2=valor2
                      </p>
                   </div>
                   <div className="flex gap-2">
                     <MTSButton
                       variant="primary"
                       size="medium"
                       onClick={testEndpointCall}
                       disabled={testLoading || !testEndpoint.trim()}
                     >
                       {testLoading ? 'Probando...' : 'Probar'}
                     </MTSButton>
                     <MTSButton
                       variant="secondary"
                       size="medium"
                       onClick={clearTestResults}
                       disabled={testLoading}
                     >
                       Limpiar
                     </MTSButton>
                   </div>
                 </div>

                                                     {/* Endpoints sugeridos */}
                  <div className="mb-6">
                    <h5 className="font-medium text-gray-700 mb-3">Endpoints sugeridos con ejemplos de parámetros:</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {[
                        { endpoint: 'auth/me', description: 'Datos del usuario' },
                        { endpoint: 'config/users', description: 'Lista de usuarios' },
                        { endpoint: 'config/tipos-documentos', description: 'Tipos de documentos' },
                        { endpoint: 'config/estados-documentos', description: 'Estados de documentos' },
                        { endpoint: 'config/picking', description: 'Configuración de picking' },
                        { endpoint: 'config/depositos', description: 'Lista de depósitos' },
                        { endpoint: 'picking/data', description: 'Datos de picking' },
                        { endpoint: 'picking/data?deposit=001', description: 'Picking con depósito específico' },
                        { endpoint: 'picking/data?deposit=001&location=A-01', description: 'Picking con depósito y ubicación' }
                      ].map((item) => (
                        <button
                          key={item.endpoint}
                          onClick={() => setTestEndpoint(item.endpoint)}
                          className="text-left px-3 py-2 text-sm bg-gray-50 hover:bg-gray-100 rounded-md border transition-colors"
                          disabled={testLoading}
                          title={item.description}
                        >
                          <div className="font-mono text-blue-600 text-xs">GET</div>
                          <div className="text-xs">/{item.endpoint}</div>
                          <div className="text-xs text-gray-500 mt-1">{item.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                                   {/* Resultados */}
                  {(testResult || testError) && (
                    <div className="border-t pt-6">
                      <h5 className="font-medium text-gray-700 mb-3">Resultado:</h5>
                      
                      {/* Mostrar información de parámetros detectados */}
                      {testEndpoint.includes('?') && (
                        <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
                          <div className="flex items-center">
                            <MTSIcon name="info" size="small" color="#2563eb" className="mr-2" />
                            <span className="text-blue-800 font-medium">Parámetros detectados:</span>
                          </div>
                          <div className="mt-2">
                            {(() => {
                              const [baseEndpoint, queryString] = testEndpoint.split('?');
                              const params = new URLSearchParams(queryString);
                              return Array.from(params.entries()).map(([key, value]) => (
                                <div key={key} className="text-blue-700 text-sm">
                                  <span className="font-mono">{key}</span>: <span className="font-mono">{value}</span>
                                </div>
                              ));
                            })()}
                          </div>
                        </div>
                      )}
                     
                     {testError && (
                       <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
                         <div className="flex items-center">
                           <MTSIcon name="warning" size="small" color="#dc2626" className="mr-2" />
                           <span className="text-red-800 font-medium">Error:</span>
                         </div>
                         <pre className="text-red-700 text-sm mt-2 whitespace-pre-wrap font-mono">
                           {testError}
                         </pre>
                       </div>
                     )}

                     {testResult && (
                       <div className="bg-green-50 border border-green-200 rounded-md p-4">
                         <div className="flex items-center mb-2">
                           <MTSIcon name="check" size="small" color="#059669" className="mr-2" />
                           <span className="text-green-800 font-medium">Respuesta exitosa:</span>
                         </div>
                         <pre className="text-green-700 text-sm whitespace-pre-wrap font-mono overflow-auto max-h-96">
                           {JSON.stringify(testResult, null, 2)}
                         </pre>
                       </div>
                     )}
                   </div>
                 )}
               </div>
             </div>
           </TabPanel>

        </Box>
      </div>
      <NotificationComponent />
    </AppLayout>
  );
}
