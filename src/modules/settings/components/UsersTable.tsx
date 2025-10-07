import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Paper,
  TextField,
  Select,
  MenuItem,
  Typography,
  Toolbar,
  Box
} from '@mui/material';
import type { Theme } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { MTSIcon } from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import type { User, Deposito } from '../api/settings.api';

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

// Función para capitalizar textos
function capitalizarTexto(texto: string): string {
  if (!texto) return '';
  return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
}

// Función para obtener estilos del tema
function getStyles(name: string, selectedItems: readonly string[], theme: Theme) {
  return {
    fontWeight: selectedItems.includes(name)
      ? theme.typography.fontWeightMedium
      : theme.typography.fontWeightRegular,
  };
}

interface UsersTableProps {
  users: User[];
  loading: boolean;
  onUserUpdate: (user: User, updates: Partial<User>) => void;
  onRefresh: () => void;
  depositos: Deposito[];
  loadingDepositos: boolean;
  onDepositoChange: (userId: number, newDepositoCode: string, destiny?: string) => void;
  onUbicacionChange: (userId: number, newUbicacion: string) => void;
  onUbicacionBlur: (userId: number, newUbicacion: string) => void;
}

interface HeadCell {
  id: keyof UserData;
  label: string;
  numeric: boolean;
}

// Interfaces para la tabla de usuarios (igual que antes)
interface UserData {
  id: number;
  userId: string;
  apellido: string;
  nombre: string;
  depositoAsignado: string;
  depositoFiltro: string;
  ubicacion: string;
}

const headCells: readonly HeadCell[] = [
  {
    id: 'userId',
    numeric: false,
    label: 'Id Usuario',
  },
  {
    id: 'apellido',
    numeric: false,
    label: 'Apellido',
  },
  {
    id: 'nombre',
    numeric: false,
    label: 'Nombre',
  },
  {
    id: 'depositoAsignado',
    numeric: false,
    label: 'Depósito Asignado',
  },
  {
    id: 'depositoFiltro',
    numeric: false,
    label: 'Filtro de Depósito',
  },
  {
    id: 'ubicacion',
    numeric: false,
    label: 'Ubicación',
  },
];


export const UsersTable: React.FC<UsersTableProps> = ({
  users,
  loading,
  onUserUpdate,
  onRefresh,
  depositos,
  loadingDepositos,
  onDepositoChange,
  onUbicacionChange,
  onUbicacionBlur
}) => {
  const theme = useTheme();
  const { showNotification } = useNotification();
  
  // Función para validar si un depósito existe en la lista
  const isValidDeposito = (depositoId: string): boolean => {
    if (!depositoId || depositoId === '000') return true; // Permitir valores vacíos y "Sin depósito"
    return depositos.some(deposito => deposito.id === depositoId);
  };
  
  // Convertir usuarios reales al formato de la tabla (igual que antes)
  const convertirUsuariosATabla = (usuarios: User[]): UserData[] => {
    return usuarios.map((user) => {
      
      return {
        id: user.id,
        userId: `usrNro-${user.id.toString().padStart(3, '0')}`,
        apellido: user.lastName || '',
        nombre: user.name || '',
        depositoAsignado: user.asignatedDeposit || '',
        depositoFiltro: user.deposit || '',
        ubicacion: user.locations || ''
      };
    });
  };

  const userData = convertirUsuariosATabla(users);
  
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [orderBy, setOrderBy] = useState<keyof UserData>('userId');
  const [page, setPage] = useState(0);
  const [dense, setDense] = useState(true);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Estado local para manejar cambios en tiempo real
  const [localUserData, setLocalUserData] = useState<UserData[]>(userData);
  
  // Actualizar estado local cuando cambien los usuarios
  React.useEffect(() => {
    setLocalUserData(convertirUsuariosATabla(users));
  }, [users]);

  const handleRequestSort = (
    event: React.MouseEvent<unknown>,
    property: keyof UserData,
  ) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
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

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  // Función para manejar cambios en depósito asignado localmente
  const handleLocalDepositoAsignadoChange = (userId: number, newDepositoCode: string) => {
    // Obtener el valor actual del usuario
    const currentUser = localUserData.find(user => user.id === userId);
    if (!currentUser) return;

    // Solo hacer POST si el valor realmente cambió
    if (currentUser.depositoAsignado !== newDepositoCode) {
      setLocalUserData(prev => 
        prev.map(user => 
          user.id === userId 
            ? { ...user, depositoAsignado: newDepositoCode }
            : user
        )
      );
      // Llamar a la función del padre para guardar con destiny específico
      onDepositoChange(userId, newDepositoCode, 'asignatedDeposit');
    }
  };

  // Función para manejar cambios en filtro de depósito localmente
  const handleLocalDepositoFiltroChange = (userId: number, newDepositoCode: string) => {
    // Obtener el valor actual del usuario
    const currentUser = localUserData.find(user => user.id === userId);
    if (!currentUser) return;

    // Solo hacer POST si el valor realmente cambió
    if (currentUser.depositoFiltro !== newDepositoCode) {
      setLocalUserData(prev => 
        prev.map(user => 
          user.id === userId 
            ? { ...user, depositoFiltro: newDepositoCode }
            : user
        )
      );
      // Llamar a la función del padre para guardar con destiny por defecto
      onDepositoChange(userId, newDepositoCode, 'deposit');
    }
  };

  // Función para manejar cambios en ubicación localmente
  const handleLocalUbicacionChange = (userId: number, newUbicacion: string) => {
    setLocalUserData(prev => 
      prev.map(user => 
        user.id === userId 
          ? { ...user, ubicacion: newUbicacion }
          : user
      )
    );
    // Llamar a la función del padre para el estado local
    onUbicacionChange(userId, newUbicacion);
  };

  // Función para manejar blur en ubicación
  const handleLocalUbicacionBlur = (userId: number, newUbicacion: string) => {
    // Obtener el valor original del usuario (antes de los cambios locales)
    const originalUser = users.find(user => user.id === userId);
    if (!originalUser) return;

    // Solo hacer POST si el valor realmente cambió
    if (originalUser.locations !== newUbicacion) {
      // Llamar a la función del padre para guardar
      onUbicacionBlur(userId, newUbicacion);
    }
  };

  // Filtrar datos según el término de búsqueda
  const filteredData = React.useMemo(() => {
    if (!searchTerm) return localUserData;

    const searchLower = searchTerm.toLowerCase();
    return localUserData.filter(user =>
      user.userId.toLowerCase().includes(searchLower) ||
      user.apellido.toLowerCase().includes(searchLower) ||
      user.nombre.toLowerCase().includes(searchLower) ||
      user.depositoAsignado.toLowerCase().includes(searchLower) ||
      user.depositoFiltro.toLowerCase().includes(searchLower) ||
      user.ubicacion.toLowerCase().includes(searchLower)
    );
  }, [localUserData, searchTerm]);

  // Evitar salto de layout cuando se llega a la última página con filas vacías
  const emptyRows =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredData.length) : 0;

  const visibleRows = React.useMemo(
    () =>
      [...filteredData]
        .sort((a, b) => {
          if (orderBy === 'userId') {
            return order === 'asc' ? a.userId.localeCompare(b.userId) : b.userId.localeCompare(a.userId);
          }
          const aValue = a[orderBy]?.toString().toLowerCase() || '';
          const bValue = b[orderBy]?.toString().toLowerCase() || '';
          
          if (aValue < bValue) {
            return order === 'asc' ? -1 : 1;
          }
          if (aValue > bValue) {
            return order === 'asc' ? 1 : -1;
          }
          return 0;
        })
        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [order, orderBy, page, rowsPerPage, filteredData],
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando usuarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Box sx={{ width: '100%' }}>
        <Paper sx={{ width: '100%', mb: 2 }}>
          <Toolbar
            sx={{
              pl: { sm: 2 },
              pr: { xs: 1, sm: 1 },
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: { xs: 2, sm: 0 }
            }}
          >
            <Typography
              sx={{ 
                flex: { xs: 'none', sm: '1 1 100%' },
                textAlign: { xs: 'center', sm: 'left' },
                fontSize: { xs: '1rem', sm: '1.25rem' }
              }}
              variant="h6"
              id="tableTitle"
              component="div"
            >
              Preasignaciones de Depósitos y Ubicaciones
            </Typography>
            <TextField
              placeholder="Buscar usuario..."
              value={searchTerm}
              onChange={handleSearchChange}
              size="small"
              sx={{ 
                minWidth: { xs: 200, sm: 250 },
                maxWidth: { xs: '100%', sm: 'none' },
                width: { xs: '100%', sm: 'auto' }
              }}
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
          <TableContainer>
            <Table
              sx={{ minWidth: 750 }}
              aria-labelledby="tableTitle"
              size={dense ? 'small' : 'medium'}
            >
              <TableHead>
                <TableRow>
                  {headCells.map((headCell) => (
                    <TableCell
                      key={headCell.id}
                      align={headCell.numeric ? 'right' : 'left'}
                      padding="normal"
                      sortDirection={orderBy === headCell.id ? order : false}
                    >
                      <TableSortLabel
                        active={orderBy === headCell.id}
                        direction={orderBy === headCell.id ? order : 'asc'}
                        onClick={(event) => handleRequestSort(event, headCell.id)}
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
              <TableBody>
                {visibleRows.map((row, index) => {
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
                      <TableCell>{capitalizarTexto(row.apellido)}</TableCell>
                      <TableCell>{capitalizarTexto(row.nombre)}</TableCell>
                      <TableCell>
                        <Select
                          value={row.depositoAsignado || ''}
                          onChange={(e) => handleLocalDepositoAsignadoChange(row.id, e.target.value)}
                          size="small"
                          onClick={(e) => e.stopPropagation()}
                          sx={{ minWidth: 120 }}
                          disabled={loadingDepositos}
                          displayEmpty
                        >
                          <MenuItem value="000">
                            Sin depósito asignado
                          </MenuItem>
                          {depositos.map((deposito) => (
                            <MenuItem key={deposito.id} value={deposito.id}>
                              {deposito.description}
                            </MenuItem>
                          ))}
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={row.depositoFiltro || ''}
                          onChange={(e) => handleLocalDepositoFiltroChange(row.id, e.target.value)}
                          size="small"
                          onClick={(e) => e.stopPropagation()}
                          sx={{ minWidth: 120 }}
                          disabled={loadingDepositos}
                          displayEmpty
                        >
                          <MenuItem value="000">
                            Sin filtro de depósito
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
                          onChange={(e) => handleLocalUbicacionChange(row.id, e.target.value)}
                          onBlur={(e) => handleLocalUbicacionBlur(row.id, e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              const target = e.target as HTMLInputElement;
                              handleLocalUbicacionBlur(row.id, target.value);
                            }
                          }}
                          size="small"
                          onClick={(e) => e.stopPropagation()}
                          sx={{ minWidth: 120 }}
                          placeholder="Ubicación"
                        />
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
  );
};
