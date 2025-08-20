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
import FilterListIcon from '@mui/icons-material/FilterList';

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
import { AppLayout, MTSButton, MTSBadge } from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import type { TipoDocumento, EstadoDocumento, PickingConfigPayload } from '../api/settings.api';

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

const userRows = [
  createUserData(1, 'USR001', 'García', 'María', 'Depósito Central', 'A-01-01'),
  createUserData(2, 'USR002', 'López', 'Juan', 'Depósito Norte', 'B-02-03'),
  createUserData(3, 'USR003', 'Martínez', 'Ana', 'Depósito Sur', 'C-01-05'),
  createUserData(4, 'USR004', 'Rodríguez', 'Carlos', 'Depósito Este', 'A-03-02'),
  createUserData(5, 'USR005', 'González', 'Laura', 'Depósito Oeste', 'B-01-04'),
  createUserData(6, 'USR006', 'Pérez', 'Diego', 'Depósito Central', 'C-02-01'),
  createUserData(7, 'USR007', 'Fernández', 'Sofía', 'Depósito Norte', 'A-02-03'),
  createUserData(8, 'USR008', 'Gómez', 'Miguel', 'Depósito Sur', 'B-03-01'),
];

// Opciones de depósitos
const depositosOptions = [
  'Depósito Central',
  'Depósito Norte',
  'Depósito Sur',
  'Depósito Este',
  'Depósito Oeste',
];

// Opciones de ubicaciones
const ubicacionesOptions = [
  'A-01-01', 'A-01-02', 'A-01-03', 'A-02-01', 'A-02-02', 'A-02-03', 'A-03-01', 'A-03-02',
  'B-01-01', 'B-01-02', 'B-01-03', 'B-01-04', 'B-02-01', 'B-02-02', 'B-02-03', 'B-03-01',
  'C-01-01', 'C-01-02', 'C-01-03', 'C-01-04', 'C-01-05', 'C-02-01', 'C-02-02', 'C-03-01',
];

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
    disablePadding: true,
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
  numSelected: number;
  onRequestSort: (event: React.MouseEvent<unknown>, property: keyof UserData) => void;
  onSelectAllClick: (event: React.ChangeEvent<HTMLInputElement>) => void;
  order: Order;
  orderBy: string;
  rowCount: number;
}

// Componente del header de la tabla
function EnhancedTableHead(props: EnhancedTableHeadProps) {
  const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } = props;
  const createSortHandler =
    (property: keyof UserData) => (event: React.MouseEvent<unknown>) => {
      onRequestSort(event, property);
    };

  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
            inputProps={{
              'aria-label': 'select all users',
            }}
          />
        </TableCell>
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
  numSelected: number;
}

// Componente de la toolbar de la tabla
function EnhancedTableToolbar(props: EnhancedTableToolbarProps) {
  const { numSelected } = props;
  return (
    <Toolbar
      sx={[
        {
          pl: { sm: 2 },
          pr: { xs: 1, sm: 1 },
        },
        numSelected > 0 && {
          bgcolor: (theme) =>
            alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity),
        },
      ]}
    >
      {numSelected > 0 ? (
        <Typography
          sx={{ flex: '1 1 100%' }}
          color="inherit"
          variant="subtitle1"
          component="div"
        >
          {numSelected} seleccionados
        </Typography>
      ) : (
        <Typography
          sx={{ flex: '1 1 100%' }}
          variant="h6"
          id="tableTitle"
          component="div"
        >
          Usuarios y Ubicaciones
        </Typography>
      )}
      {numSelected > 0 ? (
        <Tooltip title="Eliminar">
          <IconButton>
            <DeleteIcon />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title="Filtrar lista">
          <IconButton>
            <FilterListIcon />
          </IconButton>
        </Tooltip>
      )}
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
  const [dense, setDense] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [userData, setUserData] = useState<UserData[]>(userRows);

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
      console.error('Error al cargar tipos de documentos:', error);
    } finally {
      setLoadingTiposDocumentos(false);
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
      console.error('Error al cargar estados de documentos:', error);
    } finally {
      setLoadingEstadosDocumentos(false);
    }
  };

  // Cargar configuración de picking
  const cargarConfiguracionPicking = async () => {
    try {
      const response = await API.settings.getPickingConfig();

      console.log('response', response);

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
      }
    } catch (error) {
      console.error('Error al cargar configuración de picking:', error);
    }
  };

  // Cargar datos cuando se monta el componente
  useEffect(() => {
    cargarTiposDocumentos();
    cargarEstadosDocumentos();
    cargarConfiguracionPicking();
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
        daysToCurrent: diasHastaActual || undefined
      };

      console.log('Enviando configuración de picking:', payload);

      const response = await API.settings.savePickingConfig(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        showNotification(
          response.statusMsg || 'Configuración de picking guardada exitosamente',
          'success'
        );
      } else {
        console.error('Error al guardar configuración:', response.statusMsg);
        showNotification(
          response.statusMsg || 'Error al guardar la configuración de picking',
          'error'
        );
      }
    } catch (error) {
      console.error('Error al guardar configuración de picking:', error);
      showNotification(
        'Error de conexión al guardar la configuración de picking',
        'error'
      );
    }
  };

  const testAuthMe = async () => {
    try {
      const response = await API.auth.validateLogin();
      console.log('GET /auth/me response:', response);
    } catch (error) {
      console.error('Error en GET /auth/me:', error);
    }
  };

  const testTiposDocumentos = async () => {
    try {
      const response = await API.settings.getTiposDocumentos();
      console.log('GET /config/tipos-documentos response:', response);
    } catch (error) {
      console.error('Error en GET /config/tipos-documentos:', error);
    }
  };

  const testPickingData = async () => {
    try {
      const response = await API.picking.getPickingData();
      console.log('GET /picking/data response:', response);
    } catch (error) {
      console.error('Error en GET /picking/data:', error);
    }
  };

  const testUsers = async () => {
    try {
      const response = await API.settings.getUsers();
      console.log('GET /config/users response:', response);
    } catch (error) {
      console.error('Error en GET /config/users:', error);
    }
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
  const handleDepositoChange = (userId: number, newDeposito: string) => {
    setUserData(prevData =>
      prevData.map(user =>
        user.id === userId ? { ...user, deposito: newDeposito } : user
      )
    );
  };

  // Función para actualizar ubicación de un usuario
  const handleUbicacionChange = (userId: number, newUbicacion: string) => {
    setUserData(prevData =>
      prevData.map(user =>
        user.id === userId ? { ...user, ubicacion: newUbicacion } : user
      )
    );
  };

  // Evitar salto de layout cuando se llega a la última página con filas vacías
  const emptyRows =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - userData.length) : 0;

  const visibleRows = React.useMemo(
    () =>
      [...userData]
        .sort(getComparator(order, orderBy))
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [order, orderBy, page, rowsPerPage, userData],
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
                  <EnhancedTableToolbar numSelected={selected.length} />
                  <TableContainer>
                    <Table
                      sx={{ minWidth: 750 }}
                      aria-labelledby="tableTitle"
                      size={dense ? 'small' : 'medium'}
                    >
                      <EnhancedTableHead
                        numSelected={selected.length}
                        order={order}
                        orderBy={orderBy}
                        onSelectAllClick={handleSelectAllClick}
                        onRequestSort={handleRequestSort}
                        rowCount={userData.length}
                      />
                      <TableBody>
                        {visibleRows.map((row, index) => {
                          const isItemSelected = selected.includes(row.id);
                          const labelId = `enhanced-table-checkbox-${index}`;

                          return (
                            <TableRow
                              hover
                              onClick={(event) => handleClick(event, row.id)}
                              role="checkbox"
                              aria-checked={isItemSelected}
                              tabIndex={-1}
                              key={row.id}
                              selected={isItemSelected}
                              sx={{ cursor: 'pointer' }}
                            >
                              <TableCell padding="checkbox">
                                <Checkbox
                                  color="primary"
                                  checked={isItemSelected}
                                  inputProps={{
                                    'aria-labelledby': labelId,
                                  }}
                                />
                              </TableCell>
                              <TableCell
                                component="th"
                                id={labelId}
                                scope="row"
                                padding="none"
                              >
                                {row.userId}
                              </TableCell>
                              <TableCell>{row.apellido}</TableCell>
                              <TableCell>{row.nombre}</TableCell>
                              <TableCell>
                                <Select
                                  value={row.deposito}
                                  onChange={(e) => handleDepositoChange(row.id, e.target.value)}
                                  size="small"
                                  onClick={(e) => e.stopPropagation()}
                                  sx={{ minWidth: 150 }}
                                >
                                  {depositosOptions.map((deposito) => (
                                    <MenuItem key={deposito} value={deposito}>
                                      {deposito}
                                    </MenuItem>
                                  ))}
                                </Select>
                              </TableCell>
                              <TableCell>
                                <TextField
                                  value={row.ubicacion}
                                  onChange={(e) => handleUbicacionChange(row.id, e.target.value)}
                                  size="small"
                                  onClick={(e) => e.stopPropagation()}
                                  sx={{ minWidth: 120 }}
                                  inputProps={{
                                    list: 'ubicaciones-list'
                                  }}
                                />
                                <datalist id="ubicaciones-list">
                                  {ubicacionesOptions.map((ubicacion) => (
                                    <option key={ubicacion} value={ubicacion} />
                                  ))}
                                </datalist>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                        {emptyRows > 0 && (
                          <TableRow
                            style={{
                              height: (dense ? 33 : 53) * emptyRows,
                            }}
                          >
                            <TableCell colSpan={6} />
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={userData.length}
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
                <FormControlLabel
                  control={<Switch checked={dense} onChange={handleChangeDense} />}
                  label="Padding denso"
                />
              </Box>

              {/* Botón de guardar */}
              <div className="flex justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={() => showNotification('Configuración de ubicaciones guardada exitosamente', 'success')}
                >
                  Guardar Configuración
                </MTSButton>
              </div>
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

          {/* Tab Test - Contenido original */}
          <TabPanel value={value} index={7}>
            <div className="space-y-6">
              {/* Botones de prueba de endpoints */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Pruebas de API</h4>
                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={testAuthMe}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Probar GET /auth/me
                  </button>
                  <button
                    onClick={testTiposDocumentos}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    Probar GET /config/tipos-documentos
                  </button>
                  <button
                    onClick={testPickingData}
                    className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                  >
                    Probar GET /picking/data
                  </button>
                  <button
                    onClick={testUsers}
                    className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
                  >
                    Probar GET /config/users
                  </button>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  Revisa la consola del navegador para ver los resultados
                </p>
              </div>
            </div>
          </TabPanel>

        </Box>
      </div>
      <NotificationComponent />
    </AppLayout>
  );
}
