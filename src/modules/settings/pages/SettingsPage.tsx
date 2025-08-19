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
  Select
} from '@mui/material';
import type { Theme, SelectChangeEvent } from '@mui/material';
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

      if (response.data) {
        const config = response.data;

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

  // Guardar configuración de picking
  const guardarConfiguracionPicking = async () => {
    try {
      const payload: PickingConfigPayload = {
        documentTypes: selectedTiposDocumentos,
        prepareState: selectedEstadoPreparar,
        pickingState: selectedEstadoPicking
      };

      console.log('Enviando configuración de picking:', payload);

      const response = await API.settings.savePickingConfig(payload);

      if (response.status === 'OK' || response.status === 'SUCCESS') {
        console.log('Configuración guardada exitosamente:', response.statusMsg);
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
              <Tab label="Picking" {...a11yProps(0)} />
              <Tab label="Packing" {...a11yProps(1)} />
              <Tab label="Control" {...a11yProps(2)} />
              <Tab label="Remito" {...a11yProps(3)} />
              <Tab label="Test" {...a11yProps(4)} />
            </Tabs>
          </Box>

          {/* Tab PICKING */}
          <TabPanel value={value} index={0}>
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Configuración de Picking</h4>
                <div className="space-y-6">
                  {/* Select múltiple para tipos de documentos */}
                  <div>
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
                  <div>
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
                  <div>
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

                  {/* Botón de guardar */}
                  <div className="pt-4 flex justify-end">
                    <MTSButton
                      variant="primary"
                      size="large"
                      onClick={guardarConfiguracionPicking}
                    >
                      Guardar Configuración
                    </MTSButton>
                  </div>
                </div>
              </div>
            </div>
          </TabPanel>

          {/* Tab PACKING */}
          <TabPanel value={value} index={1}>
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Configuración de Packing</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Validación de Empaque
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" defaultChecked />
                        <span className="text-sm">Validar peso del paquete</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" defaultChecked />
                        <span className="text-sm">Validar dimensiones</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" />
                        <span className="text-sm">Validar etiquetas</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Impresión Automática
                    </label>
                    <select className="w-full p-2 border border-gray-300 rounded-md">
                      <option>Etiquetas de envío</option>
                      <option>Etiquetas de producto</option>
                      <option>Ambas</option>
                      <option>Ninguna</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </TabPanel>

          {/* Tab CONTROL */}
          <TabPanel value={value} index={2}>
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Configuración de Control</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nivel de Auditoría
                    </label>
                    <select className="w-full p-2 border border-gray-300 rounded-md">
                      <option>Bajo - Solo errores críticos</option>
                      <option>Medio - Errores y advertencias</option>
                      <option>Alto - Todo el tráfico</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Retención de Logs
                    </label>
                    <select className="w-full p-2 border border-gray-300 rounded-md">
                      <option>7 días</option>
                      <option>30 días</option>
                      <option>90 días</option>
                      <option>1 año</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alertas de Seguridad
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" defaultChecked />
                        <span className="text-sm">Intentos de acceso fallidos</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" defaultChecked />
                        <span className="text-sm">Cambios en configuraciones críticas</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" />
                        <span className="text-sm">Actividad fuera de horario</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabPanel>

          {/* Tab REMITO */}
          <TabPanel value={value} index={3}>
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Configuración de Remitos</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Formato de Remito
                    </label>
                    <select className="w-full p-2 border border-gray-300 rounded-md">
                      <option>Formato estándar</option>
                      <option>Formato compacto</option>
                      <option>Formato detallado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Numeración Automática
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" defaultChecked />
                        <span className="text-sm">Generar números automáticamente</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" />
                        <span className="text-sm">Incluir prefijo de sucursal</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Campos Obligatorios
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" defaultChecked />
                        <span className="text-sm">Cliente</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" defaultChecked />
                        <span className="text-sm">Productos</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" />
                        <span className="text-sm">Observaciones</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded mr-2" />
                        <span className="text-sm">Firma digital</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabPanel>

          {/* Tab Test - Contenido original */}
          <TabPanel value={value} index={4}>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-4">Configuración General</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Idioma
                      </label>
                      <select className="w-full p-2 border border-gray-300 rounded-md">
                        <option>Español</option>
                        <option>English</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Zona Horaria
                      </label>
                      <select className="w-full p-2 border border-gray-300 rounded-md">
                        <option>America/Argentina/Buenos_Aires</option>
                        <option>UTC</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tema
                      </label>
                      <div className="text-sm text-gray-600">
                        Tema MultiSoft (configurado por defecto)
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold mb-4">Notificaciones</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Notificaciones por email</span>
                      <input type="checkbox" className="rounded" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Notificaciones push</span>
                      <input type="checkbox" className="rounded" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Alertas de stock bajo</span>
                      <input type="checkbox" className="rounded" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Reportes automáticos</span>
                      <input type="checkbox" className="rounded" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-4">Información del Sistema</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Versión:</span>
                    <span className="ml-2 font-medium">1.0.0</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Última actualización:</span>
                    <span className="ml-2 font-medium">15/01/2025</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Estado:</span>
                    <span className="ml-2 font-medium text-green-600">Activo</span>
                  </div>
                </div>
              </div>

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
