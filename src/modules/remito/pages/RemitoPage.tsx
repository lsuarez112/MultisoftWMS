import React, { useState, useEffect } from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  TextField
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';

import { AppLayout, MTSIcon, MTSCard, MTSCardContent, MTSBadge, MTSButton, MTSScanner } from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { RemitoAPI, type ArticuloInfo, type RemitoTransferenciaPayload } from '../api/remito.api';
import type { Deposito } from '@/modules/settings/api/settings.api';

// Interfaz para artículos escaneados
interface ArticuloEscaneado {
  id: string;
  codigo: string;
  descripcion: string;
  codigoAlternativo?: string;
  marca?: string;
  precioBase: number;
  moneda: string;
  stock: number;
  stockCalculado: number;
  unidad: string;
  ubicacion: string;
  activo: boolean;
  ivaIncluido: boolean;
  fotoUrl?: string;
  fechaActualizacion: string;
  cantidad: number;
  deposito: string;
}

export default function RemitoPage() {
  const { showNotification, NotificationComponent } = useNotification();
  
  // Estados para depósitos
  const [depositos, setDepositos] = useState<Deposito[]>([]);
  const [loadingDepositos, setLoadingDepositos] = useState(false);
  
  // Estados para selección de depósitos
  const [depositoOrigen, setDepositoOrigen] = useState<string>('');
  const [depositoDestino, setDepositoDestino] = useState<string>('');

        // Estados para escáner de artículos
        const [codigoEscaneado, setCodigoEscaneado] = useState<string>('');
        const [cantidadArticulo, setCantidadArticulo] = useState<string>('');
        const [articulosEscaneados, setArticulosEscaneados] = useState<ArticuloEscaneado[]>([]);
        
        // Estados para el escáner de códigos QR/barras
        const [showScanner, setShowScanner] = useState(false);
        const [scannerMode, setScannerMode] = useState<'barcode' | 'qr'>('barcode');
        
        // Estados para el modal de artículo
        const [showArticleModal, setShowArticleModal] = useState(false);
        const [selectedArticle, setSelectedArticle] = useState<ArticuloEscaneado | null>(null);
        const [modalQuantity, setModalQuantity] = useState(0);
        
        // Estados para el modal de confirmación de eliminación
        const [showDeleteModal, setShowDeleteModal] = useState(false);
        const [articleToDelete, setArticleToDelete] = useState<ArticuloEscaneado | null>(null);

  // Cargar depósitos
  const cargarDepositos = async () => {
    try {
      setLoadingDepositos(true);
      const response = await RemitoAPI.getDepositos();
      
      if (response.status === 'OK' || response.status === 'SUCCESS') {
        if (response.data?.deposits) {
          setDepositos(response.data.deposits);
        }
      }
    } catch (error) {
      showNotification('Error al cargar depósitos', 'error');
    } finally {
      setLoadingDepositos(false);
    }
  };

  // Manejar cambio de depósito origen
  const handleDepositoOrigenChange = (event: SelectChangeEvent<string>) => {
    setDepositoOrigen(event.target.value);
  };

  // Manejar cambio de depósito destino
  const handleDepositoDestinoChange = (event: SelectChangeEvent<string>) => {
    setDepositoDestino(event.target.value);
  };

  // Manejar escaneo de código
  const handleCodigoEscaneadoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCodigoEscaneado(event.target.value);
  };

  // Manejar cambio de cantidad
  const handleCantidadArticuloChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCantidadArticulo(event.target.value);
  };

        // Procesar código escaneado usando la API real
        const procesarCodigoEscaneado = async (codigo?: string) => {
          const codigoAProcesar = codigo || codigoEscaneado;
          
          if (!codigoAProcesar.trim()) {
            showNotification('Por favor ingresa un código para escanear', 'warning');
            return;
          }

          if (!depositoOrigen) {
            showNotification('Debes seleccionar un depósito origen', 'warning');
            return;
          }

          // Obtener la cantidad (si está vacía, usar 1)
          const cantidad = cantidadArticulo.trim() ? parseInt(cantidadArticulo.trim()) : 1;
          
          if (isNaN(cantidad) || cantidad <= 0) {
            showNotification('La cantidad debe ser un número mayor a 0', 'warning');
            return;
          }

          // Verificar si el artículo ya fue escaneado
          const articuloExistente = articulosEscaneados.find(
            articulo => articulo.codigo === codigoAProcesar.trim()
          );

          if (articuloExistente) {
            // Si ya existe, incrementar la cantidad
            setArticulosEscaneados(prev => 
              prev.map(articulo => 
                articulo.codigo === codigoAProcesar.trim()
                  ? { ...articulo, cantidad: articulo.cantidad + cantidad }
                  : articulo
              )
            );
            showNotification(`Cantidad incrementada en ${cantidad} para ${codigoAProcesar}`, 'success');
            
            // Limpiar los inputs solo si no se pasó un código como parámetro
            if (!codigo) {
              setCodigoEscaneado('');
              setCantidadArticulo('');
            }
            return;
          }

          try {
            showNotification('Buscando información del artículo...', 'info');
            
            // Llamar a la API para obtener información del artículo
            const response = await RemitoAPI.getArticuloInfo(
              codigoAProcesar.trim(), 
              depositoOrigen
            );

            if (response.data && response.status === 'OK') {
              const articuloInfo = response.data;
              
              const nuevoArticulo: ArticuloEscaneado = {
                id: `art_${Date.now()}`,
                codigo: articuloInfo.code,
                descripcion: articuloInfo.description,
                codigoAlternativo: articuloInfo.alternativeCode,
                marca: articuloInfo.brand,
                precioBase: articuloInfo.basePrice,
                moneda: articuloInfo.currency,
                stock: articuloInfo.stock,
                stockCalculado: articuloInfo.calculatedStock,
                unidad: articuloInfo.unit,
                ubicacion: articuloInfo.defaultLocation,
                activo: articuloInfo.active,
                ivaIncluido: articuloInfo.vatIncluded,
                fotoUrl: articuloInfo.photoUrl,
                fechaActualizacion: articuloInfo.lastUpdateDate,
                cantidad: cantidad,
                deposito: depositoOrigen
              };

              setArticulosEscaneados(prev => [...prev, nuevoArticulo]);
              showNotification(`Artículo ${nuevoArticulo.codigo} agregado con cantidad ${cantidad}`, 'success');
              
              // Limpiar los inputs solo si no se pasó un código como parámetro
              if (!codigo) {
                setCodigoEscaneado('');
                setCantidadArticulo('');
              }
            } else {
              showNotification(
                response.statusMsg || 'No se pudo obtener información del artículo', 
                'error'
              );
            }
          } catch (error) {
            console.error('Error al obtener información del artículo:', error);
            showNotification('Error al buscar el artículo. Verifica el código.', 'error');
          }

          // Limpiar el input solo si no se pasó un código como parámetro
          if (!codigo) {
            setCodigoEscaneado('');
          }
        };

  // Manejar tecla Enter en el input
  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      // Procesar automáticamente el código ingresado
      procesarCodigoEscaneado();
    }
  };

        // Eliminar artículo de la lista
        const eliminarArticulo = (id: string) => {
          setArticulosEscaneados(prev => prev.filter(articulo => articulo.id !== id));
          showNotification('Artículo eliminado', 'info');
        };

        // Función para abrir el escáner
        const handleOpenScanner = (mode: 'barcode' | 'qr') => {
          setScannerMode(mode);
          setShowScanner(true);
        };

        // Función para cerrar el escáner
        const handleCloseScanner = () => {
          setShowScanner(false);
        };

        // Función para procesar el código escaneado
        const handleScannedCode = (scannedCode: string) => {
          setCodigoEscaneado(scannedCode);
          handleCloseScanner();
          
          // Procesar automáticamente el código escaneado
          procesarCodigoEscaneado(scannedCode);
        };

        // Función para abrir el modal de artículo
        const handleOpenArticleModal = (articulo: ArticuloEscaneado) => {
          setSelectedArticle(articulo);
          setModalQuantity(articulo.cantidad);
          setShowArticleModal(true);
        };

        // Función para cerrar el modal de artículo
        const handleCloseArticleModal = () => {
          setShowArticleModal(false);
          setSelectedArticle(null);
          setModalQuantity(0);
        };

        // Función para actualizar la cantidad del artículo
        const handleUpdateArticleQuantity = () => {
          if (selectedArticle && modalQuantity > 0) {
            setArticulosEscaneados(prev => 
              prev.map(articulo => 
                articulo.id === selectedArticle.id
                  ? { ...articulo, cantidad: modalQuantity }
                  : articulo
              )
            );
            showNotification(`Cantidad actualizada a ${modalQuantity}`, 'success');
            handleCloseArticleModal();
          }
        };

        // Función para escanear cantidad en el modal
        const handleModalScannedCode = (scannedCode: string) => {
          // Simular escaneo de cantidad (por ahora incrementar en 1)
          setModalQuantity(prev => prev + 1);
          showNotification(`Cantidad incrementada: ${modalQuantity + 1}`, 'info');
        };

        // Función para mostrar confirmación de eliminación
        const handleConfirmDeleteArticle = (articulo: ArticuloEscaneado) => {
          setArticleToDelete(articulo);
          setShowDeleteModal(true);
        };

        // Función para confirmar eliminación
        const handleConfirmDelete = () => {
          if (articleToDelete) {
            eliminarArticulo(articleToDelete.id);
            setShowDeleteModal(false);
            setArticleToDelete(null);
          }
        };

        // Función para cancelar eliminación
        const handleCancelDelete = () => {
          setShowDeleteModal(false);
          setArticleToDelete(null);
        };

        // Función para generar remito de transferencia
        const handleGenerarRemito = async () => {
          if (articulosEscaneados.length === 0) {
            showNotification('No hay artículos para generar el remito', 'warning');
            return;
          }

          if (!depositoOrigen || !depositoDestino) {
            showNotification('Debes seleccionar depósito origen y destino', 'warning');
            return;
          }

          try {
            showNotification('Generando remito de transferencia...', 'info');
            
            // Preparar el payload con la estructura requerida
            const payload: RemitoTransferenciaPayload = {
              depositoOrigen,
              depositoDestino,
              articulos: articulosEscaneados.map(articulo => ({
                codigo: articulo.codigo,
                cantidad: articulo.cantidad
              }))
            };

            // Llamar a la API para crear el remito
            const response = await RemitoAPI.crearRemitoTransferencia(payload);

            if (response.status === 'OK') {
              showNotification(
                'Remito de transferencia generado exitosamente', 
                'success'
              );
              
              // Recargar la página en 2 segundos
              setTimeout(() => {
                window.location.reload();
              }, 2000);
              
              console.log('Remito generado exitosamente');
            } else {
              showNotification(
                response.statusMsg || 'Error al generar el remito', 
                'error'
              );
            }
          } catch (error) {
            console.error('Error al generar remito:', error);
            showNotification('Error al generar el remito. Intenta nuevamente.', 'error');
          }
        };

  // Cargar datos al montar el componente
  useEffect(() => {
    cargarDepositos();
  }, []);

  return (
    <AppLayout
      title="Remito"
      subtitle="Gestión de remitos y documentos de entrega"
    >
      <div className="space-y-6">
        {/* Selectores de Depósitos */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Selección de Depósitos
          </h3>
          
          <div className="flex flex-col md:flex-row items-center gap-2">
            {/* Depósito Origen */}
            <div className="flex-1">
              <FormControl fullWidth size="small">
                <InputLabel id="deposito-origen-label">Depósito Origen</InputLabel>
                       <Select
                         labelId="deposito-origen-label"
                         id="deposito-origen-select"
                         value={depositoOrigen}
                         onChange={handleDepositoOrigenChange}
                         input={<OutlinedInput label="Depósito Origen" />}
                         disabled={loadingDepositos || articulosEscaneados.length > 0}
                       >
                  {depositos.map((deposito) => (
                    <MenuItem key={deposito.id} value={deposito.id}>
                      {deposito.id} - {deposito.description}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
                     <div className="text-xs text-gray-600 mt-1">
                       Depósito de donde se retira artículos
                     </div>
            </div>

            {/* Flecha de dirección */}
            <div className="flex items-center justify-center">
              <MTSIcon 
                name="chevron-right" 
                size="large" 
                className="text-blue-600 rotate-90 md:rotate-0"
              />
            </div>

            {/* Depósito Destino */}
            <div className="flex-1">
              <FormControl fullWidth size="small">
                <InputLabel id="deposito-destino-label">Depósito Destino</InputLabel>
                       <Select
                         labelId="deposito-destino-label"
                         id="deposito-destino-select"
                         value={depositoDestino}
                         onChange={handleDepositoDestinoChange}
                         input={<OutlinedInput label="Depósito Destino" />}
                         disabled={loadingDepositos || articulosEscaneados.length > 0}
                       >
                  {depositos.map((deposito) => (
                    <MenuItem key={deposito.id} value={deposito.id}>
                      {deposito.id} - {deposito.description}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
                     <div className="text-xs text-gray-600 mt-1">
                       Depósito hacia donde se envían artículos
                     </div>
            </div>
          </div>

          {loadingDepositos && (
            <p className="text-sm text-gray-500 mt-2">Cargando depósitos...</p>
          )}
        </div>

        {/* Contenido dinámico según selección de depósitos */}
        {depositoOrigen && depositoDestino ? (
          <div className="space-y-4">
                   {/* Escáner de artículos */}
                   <div className="bg-white border border-gray-200 rounded-lg p-6">
                     <h3 className="text-lg font-semibold text-gray-800 mb-4">
                       Escáner de Artículos
                     </h3>
                     
                     <div className="space-y-4">
                       {/* Input del código con botones de escáner */}
                       <div>
                         <div className="flex flex-col sm:flex-row gap-2 items-center">
                           <div className="flex-1">
                             <TextField
                               label="Código de artículo"
                               placeholder="Escanea o ingresa el código del artículo"
                               value={codigoEscaneado}
                               onChange={handleCodigoEscaneadoChange}
                               onKeyPress={handleKeyPress}
                               size="small"
                               fullWidth
                               autoFocus
                             />
                           </div>
                           
                           <div className="w-24">
                             <TextField
                               label="Cantidad"
                               placeholder="1"
                               value={cantidadArticulo}
                               onChange={handleCantidadArticuloChange}
                               onKeyPress={handleKeyPress}
                               size="small"
                               fullWidth
                               type="number"
                               inputProps={{ min: 1 }}
                             />
                           </div>
                           
                           {/* Botones de escáner */}
                           <div className="flex gap-2 w-full sm:w-auto">
                             <MTSButton
                               variant="outline"
                               size="small"
                               onClick={() => handleOpenScanner('barcode')}
                               className="flex items-center gap-2 flex-1 sm:flex-none"
                             >
                               <MTSIcon name="barcode" size="small" />
                               <span className="hidden sm:inline">Código</span>
                             </MTSButton>
                             
                             <MTSButton
                               variant="outline"
                               size="small"
                               onClick={() => handleOpenScanner('qr')}
                               className="flex items-center gap-2 flex-1 sm:flex-none"
                             >
                               <MTSIcon name="qr-code-scan" size="small" />
                               <span className="hidden sm:inline">QR</span>
                             </MTSButton>
                           </div>
                         </div>
                         <div className="text-xs text-gray-600 mt-1">
                           Escanea el código de barras o ingresa manualmente el código del artículo. Si no especificas cantidad, se agregará 1 unidad.
                         </div>
                       </div>
                     </div>
                   </div>

            {/* Lista de artículos escaneados */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Artículos Escaneados ({articulosEscaneados.length})
              </h3>
              
              {articulosEscaneados.length > 0 ? (
                <div className="space-y-2">
                  {articulosEscaneados.map((articulo) => (
                    <div 
                      key={articulo.id} 
                      className="bg-white border border-gray-200 rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => handleOpenArticleModal(articulo)}
                    >
                      <div className="flex items-center justify-between gap-2">
                        {/* Información principal */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 flex-1">
                          <div className="flex-shrink-0">
                            <h4 className="font-semibold text-blue-800 text-sm">
                              {articulo.codigo}
                            </h4>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-700 truncate">
                              {articulo.descripcion}
                            </p>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-2 sm:gap-6 text-xs text-gray-600">
                            <div className="flex items-center gap-1">
                              <span className="font-medium">Ubicación:</span>
                              <span>{articulo.ubicacion}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="font-medium">Stock:</span>
                              <span>{articulo.stockCalculado}</span>
                            </div>
                            {articulo.codigoAlternativo && (
                              <div className="flex items-center gap-1">
                                <span className="font-medium">Alt:</span>
                                <span>{articulo.codigoAlternativo}</span>
                              </div>
                            )}
                            {articulo.marca && (
                              <div className="flex items-center gap-1">
                                <span className="font-medium">Marca:</span>
                                <span>{articulo.marca}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Cantidad y botón eliminar */}
                        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
                          <MTSBadge variant="primary" size="small">
                            {articulo.cantidad}
                          </MTSBadge>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleConfirmDeleteArticle(articulo);
                            }}
                            className="text-gray-400 hover:text-gray-700 transition-colors p-1"
                          >
                            <MTSIcon name="close" size="small" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MTSIcon name="info" size="large" className="mx-auto text-gray-400 mb-3" />
                  <p className="text-gray-500 text-sm">
                    No hay artículos escaneados
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    Escanea artículos para agregarlos a la lista
                  </p>
                </div>
              )}
            </div>
            
            {/* Botón para generar remito */}
            {articulosEscaneados.length > 0 && (
              <div className="mt-6 flex justify-center sm:justify-end">
                <MTSButton
                  variant="primary"
                  size="large"
                  onClick={() => handleGenerarRemito()}
                  className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                >
                  <MTSIcon name="check" size="small" className="mr-2" />
                  <span className="hidden sm:inline">Generar Remito de Transferencia</span>
                  <span className="sm:hidden">Generar Remito</span>
                </MTSButton>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <p className="text-orange-700">
              Selecciona los depósitos de origen y destino para continuar con la gestión de remitos.
            </p>
          </div>
        )}
             </div>
             
             {/* Componente de escáner reutilizable */}
             <MTSScanner
               isOpen={showScanner}
               onClose={handleCloseScanner}
               onScan={handleScannedCode}
               mode={scannerMode}
               message={`Escaneando ${scannerMode === 'barcode' ? 'Código de Barras' : 'QR Code'}`}
             />

             {/* Modal de artículo */}
             {showArticleModal && selectedArticle && (
               <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
                 <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                   <div className="p-6">
                     {/* Header del modal */}
                     <div className="flex justify-between items-center mb-6">
                       <h2 className="text-lg font-bold text-gray-800">
                         Modificar Cantidad
                       </h2>
                       <button
                         onClick={handleCloseArticleModal}
                         className="text-gray-500 hover:text-gray-700 transition-colors"
                       >
                         <MTSIcon name="close" size="small" />
                       </button>
                     </div>

                     {/* Información del artículo */}
                     <div className="mb-6">
                       <h3 className="font-semibold text-blue-800 mb-2">
                         {selectedArticle.codigo}
                       </h3>
                       <p className="text-sm text-gray-700 mb-2">
                         {selectedArticle.descripcion}
                       </p>
                       <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                         <div>
                           <span className="font-medium">Ubicación:</span>
                           <p>{selectedArticle.ubicacion}</p>
                         </div>
                         <div>
                           <span className="font-medium">Stock:</span>
                           <p>{selectedArticle.stock}</p>
                         </div>
                       </div>
                     </div>

                     {/* Controles de cantidad */}
                     <div className="mb-6">
                       <label className="block text-sm font-medium text-gray-700 mb-2">
                         Cantidad
                       </label>
                       <div className="flex items-center gap-4">
                         <button
                           onClick={() => setModalQuantity(Math.max(0, modalQuantity - 1))}
                           className="w-10 h-10 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                         >
                           <MTSIcon name="chevron-down" size="small" />
                         </button>
                         
                         <div className="flex-1 text-center">
                           <span className="text-2xl font-bold text-blue-600">
                             {modalQuantity}
                           </span>
                         </div>
                         
                         <button
                           onClick={() => setModalQuantity(modalQuantity + 1)}
                           className="w-10 h-10 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                         >
                           <MTSIcon name="chevron-up" size="small" />
                         </button>
                       </div>
                     </div>

                     {/* Botones de escáner */}
                     <div className="mb-6">
                       <label className="block text-sm font-medium text-gray-700 mb-2">
                         Escanear Cantidad
                       </label>
                       <div className="flex gap-2">
                         <MTSButton
                           variant="outline"
                           size="small"
                           onClick={() => {
                             setScannerMode('barcode');
                             setShowScanner(true);
                           }}
                           className="flex items-center gap-2 flex-1"
                         >
                           <MTSIcon name="barcode" size="small" />
                           Código de Barras
                         </MTSButton>
                         
                         <MTSButton
                           variant="outline"
                           size="small"
                           onClick={() => {
                             setScannerMode('qr');
                             setShowScanner(true);
                           }}
                           className="flex items-center gap-2 flex-1"
                         >
                           <MTSIcon name="qr-code-scan" size="small" />
                           QR Code
                         </MTSButton>
                       </div>
                       <div className="text-xs text-gray-600 mt-1">
                         Escanea códigos para incrementar la cantidad
                       </div>
                     </div>

                     {/* Botones de acción */}
                     <div className="flex gap-3">
                       <MTSButton
                         variant="outline"
                         size="small"
                         onClick={handleCloseArticleModal}
                         className="flex-1"
                       >
                         Cancelar
                       </MTSButton>
                       <MTSButton
                         variant="primary"
                         size="small"
                         onClick={handleUpdateArticleQuantity}
                         disabled={modalQuantity <= 0}
                         className="flex-1"
                       >
                         Actualizar
                       </MTSButton>
                     </div>
                   </div>
                 </div>
               </div>
             )}

             {/* Componente de escáner para el modal */}
             <MTSScanner
               isOpen={showScanner && showArticleModal}
               onClose={handleCloseScanner}
               onScan={handleModalScannedCode}
               mode={scannerMode}
               message={`Escaneando cantidad para ${selectedArticle?.codigo}`}
             />

             {/* Modal de confirmación de eliminación */}
             {showDeleteModal && articleToDelete && (
               <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
                 <div className="bg-white rounded-lg max-w-md w-full">
                   <div className="p-6">
                     {/* Header del modal */}
                     <div className="flex justify-between items-center mb-4">
                       <h2 className="text-lg font-bold text-gray-800">
                         Confirmar Eliminación
                       </h2>
                       <button
                         onClick={handleCancelDelete}
                         className="text-gray-500 hover:text-gray-700 transition-colors"
                       >
                         <MTSIcon name="close" size="small" />
                       </button>
                     </div>

                     {/* Contenido del modal */}
                     <div className="mb-6">
                       <p className="text-gray-700 mb-4">
                         ¿Estás seguro de que quieres eliminar este artículo?
                       </p>
                       
                       <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                         <div className="flex items-center gap-3">
                           <div className="flex-shrink-0">
                             <h4 className="font-semibold text-blue-800 text-sm">
                               {articleToDelete.codigo}
                             </h4>
                           </div>
                           <div className="flex-1 min-w-0">
                             <p className="text-sm text-gray-700 truncate">
                               {articleToDelete.descripcion}
                             </p>
                           </div>
                           <MTSBadge variant="primary" size="small">
                             {articleToDelete.cantidad}
                           </MTSBadge>
                         </div>
                       </div>
                     </div>

                     {/* Botones de acción */}
                     <div className="flex gap-3">
                       <MTSButton
                         variant="outline"
                         size="small"
                         onClick={handleCancelDelete}
                         className="flex-1"
                       >
                         Cancelar
                       </MTSButton>
                       <MTSButton
                         variant="primary"
                         size="small"
                         onClick={handleConfirmDelete}
                         className="flex-1 bg-red-600 hover:bg-red-700"
                       >
                         Eliminar
                       </MTSButton>
                     </div>
                   </div>
                 </div>
               </div>
             )}
             
             <NotificationComponent />
           </AppLayout>
         );
       }
