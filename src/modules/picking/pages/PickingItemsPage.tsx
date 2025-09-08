import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSCardContent,
  MTSButton,
  MTSBadge,
  AppLayout,
  MTSIcon
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import { PickingDataProcessor } from '@/modules/picking/api/picking.api';
import { ItemCardLoader, ItemCard, type OrderItem } from '@/modules/picking/components';
import BarcodeScanner from 'react-qr-barcode-scanner';

// Estado inicial vacío para los items
const initialItems: OrderItem[] = [];

interface OrderInfo {
  numero: string;
  cliente: string;
  fecha: string;
  estado: string;
  totalItems: number;
  itemsCompletados: number;
}

export default function PickingItemsPage() {
  const [searchParams] = useSearchParams();
  const { theme } = useTheme();
  const { showNotification, NotificationComponent } = useNotification();

  // Estados
  const [items, setItems] = useState<OrderItem[]>(initialItems);
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [showModal, setShowModal] = useState(false);

    // Estados para el escáner de códigos QR/barras
    const [showScanner, setShowScanner] = useState(false);
    const [scannerError, setScannerError] = useState<string>('');
    const [isScanning, setIsScanning] = useState(false);
    const [lastScannedValue, setLastScannedValue] = useState<string>('');

  // Obtener parámetros de la URL
  const pickingId = searchParams.get('picking');
  const documentos = searchParams.get('documentos');

  // Estados para el flujo de carga de datos
  const [showItemLoaders, setShowItemLoaders] = useState(true);

  // Estados para ordenamiento
  const [sortField, setSortField] = useState<'ubicacion' | 'codigo' | 'cantidad' | 'estado' | 'deposito' | 'marca'>('ubicacion');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // useEffect: Cargar datos de picking cuando el componente se monta
  useEffect(() => {
    if (pickingId) {
      cargarDatosPicking();
    }
  }, [pickingId]);



    // Función para cargar datos de picking
  const cargarDatosPicking = async () => {
    setShowItemLoaders(true);
    try {
      let apiParams: any = {};
      
      if (pickingId) {
        // Separar prefix y number del formato "7-00000001"
        const [prefix, number] = pickingId.split('-');
        
        if (prefix && number) {
          apiParams.prefix = prefix;
          apiParams.number = number;
        }
      }
      
      const pickingResponse = await API.picking.getPickingData(apiParams);
      
      if (pickingResponse.status === 'OK' && pickingResponse.data) {
        // Procesar el picking usando PickingDataProcessor
        if (pickingResponse.data.pickings && pickingResponse.data.pickings.length > 0) {
          const picking = pickingResponse.data.pickings[0]; // Tomamos el primer picking
          const pickingConsolidado = PickingDataProcessor.procesarPicking(picking);

          // Actualizar orderInfo con los datos reales del picking
          setOrderInfo({
            numero: `${pickingConsolidado.tipo} - ${pickingConsolidado.prefix.toString().padStart(4, '0')}-${pickingConsolidado.number}`,
            cliente: pickingConsolidado.clientes,
            fecha: pickingConsolidado.fecha ? new Date(pickingConsolidado.fecha).toLocaleDateString('es-ES') : new Date().toLocaleDateString('es-ES'),
            estado: pickingConsolidado.estado || 'En Pickeo',
            totalItems: pickingConsolidado.totalItems || 0,
            itemsCompletados: 0 // Por ahora en 0, se puede calcular después
          });

          // Convertir itemsConsolidados a OrderItem[] para setItems
          if (pickingConsolidado.itemsConsolidados && pickingConsolidado.itemsConsolidados.length > 0) {
            const itemsReales = pickingConsolidado.itemsConsolidados.map(item => ({
              id: `${item.code}-${item.alternativeCode || 'ALT'}-${item.brand || 'PROV'}`,
              codigo: item.code,
              nombre: item.description,
              descripcion: item.description,
              cantidad: item.quantity,
              cantidadPicked: 0, // Por ahora en 0, se puede implementar después
              ubicacion: item.location,
              estado: 'Activo', // Por defecto, se puede obtener del backend después
              pickingStatus: 'Pendiente', // Por defecto, se puede obtener del backend después
              deposito: item.deposit,
              marca: item.brand
            }));

            setItems(itemsReales);
            setShowItemLoaders(false);
          } else {
            // Si no hay items consolidados, establecer array vacío
            setItems([]);
            setShowItemLoaders(false);
          }
        } else {
          // Fallback si no hay pickings
          setOrderInfo({
            numero: pickingId ? `PED-${pickingId}` : 'PED-MULTI',
            cliente: 'Sin picking disponible',
            fecha: new Date().toLocaleDateString('es-ES'),
            estado: 'Sin datos',
            totalItems: 0,
            itemsCompletados: 0
          });
          setShowItemLoaders(false);
        }
      }
      
    } catch (error) {
      showNotification('Error al cargar los datos del picking', 'error');
      
      // Fallback en caso de error - establecer arrays vacíos
      setItems([]);
      setShowItemLoaders(false);
      setOrderInfo({
        numero: pickingId ? `PED-${pickingId}` : 'PED-MULTI',
        cliente: 'Error al cargar datos',
        fecha: new Date().toLocaleDateString('es-ES'),
        estado: 'Error',
        totalItems: 0,
        itemsCompletados: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (item: OrderItem) => {
    setSelectedItem(item);
    setShowModal(true);
  };



  // Función para manejar el toggle del escáner
  const handleScannerToggle = () => {
    setShowScanner(!showScanner);
    if (!showScanner) {
      // Al abrir el escáner, resetear estados
      setIsScanning(false);
      setLastScannedValue('');
      setScannerError('');
    }
  };

  // Función auxiliar para obtener el estado del item (usada en ordenamiento y otros lugares)
  const getEstadoItem = (item: OrderItem) => {
    // Usar el pickingStatus si está disponible, sino calcular basándose en cantidadPicked
    if (item.pickingStatus && item.pickingStatus !== 'N/A') {
      return item.pickingStatus;
    }

    // Fallback: calcular estado basándose en cantidadPicked
    if (item.cantidadPicked === 0) {
      return 'Pendiente';
    } else if (item.cantidadPicked === item.cantidad) {
      return 'Completado';
    } else if (item.cantidadPicked > 0 && item.cantidadPicked < item.cantidad) {
      return 'Incompleto';
    } else {
      return item.estado || 'Sin estado';
    }
  };


  // Función para ordenar items
  const getSortedItems = () => {
    if (!items || items.length === 0) return [];

    return [...items].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      // Obtener valores para comparar según el campo de ordenamiento
      switch (sortField) {
        case 'ubicacion':
          aValue = a.ubicacion?.toLowerCase() || '';
          bValue = b.ubicacion?.toLowerCase() || '';
          break;
        case 'codigo':
          aValue = a.codigo?.toLowerCase() || '';
          bValue = b.codigo?.toLowerCase() || '';
          break;
        case 'cantidad':
          aValue = a.cantidad || 0;
          bValue = b.cantidad || 0;
          break;
        case 'estado':
          aValue = getEstadoItem(a)?.toLowerCase() || '';
          bValue = getEstadoItem(b)?.toLowerCase() || '';
          break;
        case 'deposito':
          aValue = a.deposito?.toLowerCase() || '';
          bValue = b.deposito?.toLowerCase() || '';
          break;
        case 'marca':
          aValue = (a.marca || 'N/A')?.toLowerCase() || '';
          bValue = (b.marca || 'N/A')?.toLowerCase() || '';
          break;
        default:
          aValue = a.ubicacion?.toLowerCase() || '';
          bValue = b.ubicacion?.toLowerCase() || '';
      }

      // Comparar valores
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  };

  // Función para cambiar el campo de ordenamiento
  const handleSortChange = (field: typeof sortField) => {
    if (sortField === field) {
      // Si es el mismo campo, cambiar dirección
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Si es un campo nuevo, establecer dirección ascendente por defecto
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Función para obtener el ícono de ordenamiento
  const getSortIcon = (field: typeof sortField) => {
    if (sortField !== field) return 'chevron-down';

    return sortDirection === 'asc' ? 'chevron-up' : 'chevron-down';
  };





  const ItemModal = () => {
    if (!selectedItem) return null;

    // Estados para los controles de escaneo
    const [scannedLocation, setScannedLocation] = useState('');
    const [scannedArticle, setScannedArticle] = useState('');
    const [scannedQuantity, setScannedQuantity] = useState(1);
    const [itemObservation, setItemObservation] = useState('');

    // Estados para habilitación progresiva
    const [locationValidated, setLocationValidated] = useState(false);
    const [articleValidated, setArticleValidated] = useState(false);
    const [quantityValidated, setQuantityValidated] = useState(false);
    
    // Estados para loading de validación
    const [validatingLocation, setValidatingLocation] = useState(false);
    const [validatingArticle, setValidatingArticle] = useState(false);

    // Lógica de habilitación progresiva
    const isArticleEnabled = locationValidated;
    const isQuantityEnabled = locationValidated && articleValidated;

    // Función para validar ubicación usando la API
    const validateLocation = async (location: string) => {
      if (!location.trim()) {
        setLocationValidated(false);
        return false;
      }

      setValidatingLocation(true);
      try {
        const response = await API.picking.validateItemLocation({
          location: location.trim(),
          code: selectedItem.codigo,
          prefix: pickingId ? pickingId.split('-')[0] : undefined,
          number: pickingId ? pickingId.split('-')[1] : undefined
        });

        if (response.status === 'OK' || response.status === 'SUCCESS') {
          const isValid = response.data?.isValid || false;
          setLocationValidated(isValid);
          
          if (isValid) {
            showNotification('Ubicación validada correctamente', 'success');
          } else {
            showNotification(response.data?.message || 'Ubicación no válida para este artículo', 'error');
          }
          return isValid;
        } else {
          setLocationValidated(false);
          showNotification(response.statusMsg || 'Error al validar ubicación', 'error');
          return false;
        }
      } catch (error) {
        setLocationValidated(false);
        showNotification('Error de conexión al validar ubicación', 'error');
        return false;
      } finally {
        setValidatingLocation(false);
      }
    };

    // Función para validar artículo
    const validateArticle = async (article: string) => {
      if (!article.trim()) {
        setArticleValidated(false);
        return false;
      }

      setValidatingArticle(true);
      try {
        // Por ahora mantenemos la validación simple, pero se puede extender con API
        const isValid = article.trim() === selectedItem.codigo;
        setArticleValidated(isValid);
        
        if (isValid) {
          showNotification('Artículo validado correctamente', 'success');
        } else {
          showNotification('Artículo no coincide con el esperado', 'error');
        }
        return isValid;
      } catch (error) {
        setArticleValidated(false);
        showNotification('Error al validar artículo', 'error');
        return false;
      } finally {
        setValidatingArticle(false);
      }
    };

    // Función para validar cantidad
    const validateQuantity = (quantity: number) => {
      // Simular validación - en producción esto sería una consulta a la API
      const isValid = quantity > 0 && quantity <= selectedItem.cantidad;
      setQuantityValidated(isValid);
      if (isValid) {
        showNotification('Cantidad validada correctamente', 'success');
      } else {
        showNotification('Cantidad no válida', 'error');
      }
      return isValid;
    };

    return (
      <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
        <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            {/* Header con fecha y hora */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
                  Fecha y Hora de Picking
                </h2>
                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                  {new Date().toLocaleString('es-ES')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <MTSIcon name="close" size="medium" />
                </button>
              </div>
            </div>

            {/* Información del Item - Panel superior */}
            <div className="bg-gray-50 rounded-lg mb-6">
              <div className="space-y-2">
                  <div>
                    <h3 className="font-medium text-sm" style={{ color: theme.palette.text.secondary }}>
                      Descripción
                    </h3>
                    <p className="font-bold text-base" style={{ color: theme.palette.text.primary }}>
                      {selectedItem.descripcion}
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-sm" style={{ color: theme.palette.text.secondary }}>
                      Código de Artículo
                    </h3>
                    <p className="font-bold text-base" style={{ color: theme.palette.text.primary }}>
                      {selectedItem.codigo}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div>
                      <h3 className="font-medium text-sm" style={{ color: theme.palette.text.secondary }}>
                        Cantidad Requerida:
                      </h3>
                      <p className="font-bold text-lg text-red-600">
                        {selectedItem.cantidad}
                      </p>
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-medium text-sm" style={{ color: theme.palette.text.secondary }}>
                        Ubicación
                      </h3>
                      <p className="font-bold text-base" style={{ color: theme.palette.text.primary }}>
                        {selectedItem.ubicacion}
                      </p>
                    </div>
                    
                  </div>
              </div>
            </div>

            {/* Controles de Escaneo */}
            <div className="space-y-4 mb-6">
              {/* Escanear Ubicación */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                  Escanee Ubicación 
                  {validatingLocation && <span className="text-blue-600">⏳</span>}
                  {locationValidated && !validatingLocation && <span className="text-green-600">✓</span>}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={scannedLocation}
                    onChange={(e) => setScannedLocation(e.target.value)}
                    onBlur={() => scannedLocation && validateLocation(scannedLocation)}
                    placeholder="Escanee Ubicación"
                    disabled={validatingLocation}
                    className={`flex-1 px-3 py-2 border rounded-md text-sm ${
                      validatingLocation
                        ? 'border-blue-300 bg-blue-50'
                        : locationValidated 
                          ? 'border-green-500 bg-green-50' 
                          : 'border-gray-300'
                    }`}
                  />
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={handleScannerToggle}
                    disabled={validatingLocation}
                    className="px-3"
                  >
                    <MTSIcon name="barcode" size="small" />
                  </MTSButton>
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={handleScannerToggle}
                    disabled={validatingLocation}
                    className="px-3"
                  >
                    <MTSIcon name="qr-code-scan" size="small" />
                  </MTSButton>
                </div>
              </div>

              {/* Escanear Artículo */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                  Escanee Artículo 
                  {validatingArticle && <span className="text-blue-600">⏳</span>}
                  {articleValidated && !validatingArticle && <span className="text-green-600">✓</span>}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={scannedArticle}
                    onChange={(e) => setScannedArticle(e.target.value)}
                    onBlur={() => scannedArticle && validateArticle(scannedArticle)}
                    placeholder="Escanee Artículo"
                    disabled={!isArticleEnabled || validatingArticle}
                    className={`flex-1 px-3 py-2 border rounded-md text-sm ${
                      !isArticleEnabled 
                        ? 'border-gray-200 bg-gray-100 text-gray-400' 
                        : validatingArticle
                          ? 'border-blue-300 bg-blue-50'
                          : articleValidated 
                            ? 'border-green-500 bg-green-50' 
                            : 'border-gray-300'
                    }`}
                  />
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={() => {
                      setScannedArticle(selectedItem.codigo);
                      validateArticle(selectedItem.codigo);
                    }}
                    disabled={!isArticleEnabled || validatingArticle}
                    className="px-3"
                  >
                    <MTSIcon name="barcode" size="small" />
                  </MTSButton>
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={() => {
                      setScannedArticle(selectedItem.codigo);
                      validateArticle(selectedItem.codigo);
                    }}
                    disabled={!isArticleEnabled || validatingArticle}
                    className="px-3"
                  >
                    <MTSIcon name="qr-code-scan" size="small" />
                  </MTSButton>
                </div>
                {!isArticleEnabled && (
                  <p className="text-xs text-gray-500 mt-1">
                    Complete la validación de ubicación primero
                  </p>
                )}
              </div>

              {/* Cantidad */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                  Cantidad {quantityValidated && <span className="text-green-600">✓</span>}
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={scannedQuantity}
                    onChange={(e) => setScannedQuantity(parseInt(e.target.value) || 1)}
                    onBlur={() => validateQuantity(scannedQuantity)}
                    min="1"
                    max={selectedItem.cantidad}
                    disabled={!isQuantityEnabled}
                    className={`flex-1 px-3 py-2 border rounded-md text-sm ${
                      !isQuantityEnabled 
                        ? 'border-gray-200 bg-gray-100 text-gray-400' 
                        : quantityValidated 
                          ? 'border-green-500 bg-green-50' 
                          : 'border-gray-300'
                    }`}
                  />
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={() => {
                      const newQuantity = Math.min(scannedQuantity + 1, selectedItem.cantidad);
                      setScannedQuantity(newQuantity);
                      validateQuantity(newQuantity);
                    }}
                    disabled={!isQuantityEnabled}
                    className="px-3"
                  >
                    +
                  </MTSButton>
                  <MTSButton
                    variant="outline"
                    size="small"
                    onClick={() => {
                      const newQuantity = Math.max(scannedQuantity - 1, 1);
                      setScannedQuantity(newQuantity);
                      validateQuantity(newQuantity);
                    }}
                    disabled={!isQuantityEnabled}
                    className="px-3"
                  >
                    -
                  </MTSButton>
                </div>
                {!isQuantityEnabled && (
                  <p className="text-xs text-gray-500 mt-1">
                    Complete la validación de ubicación y artículo primero
                  </p>
                )}
              </div>

              {/* Iconos de escaneo adicionales */}
              <div className="flex gap-2 justify-center">
                <MTSButton
                  variant="outline"
                  size="small"
                  onClick={handleScannerToggle}
                  className="flex items-center gap-2"
                >
                  <MTSIcon name="barcode" size="small" />
                  Código de Barras
                </MTSButton>
                <MTSButton
                  variant="outline"
                  size="small"
                  onClick={handleScannerToggle}
                  className="flex items-center gap-2"
                >
                  <MTSIcon name="qr-code-scan" size="small" />
                  QR Code
                </MTSButton>
              </div>

              {/* Observación del Artículo */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                  Observación del Artículo
                </label>
                <textarea
                  value={itemObservation}
                  onChange={(e) => setItemObservation(e.target.value)}
                  placeholder="Agregar observaciones..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none"
                />
              </div>
            </div>

            {/* Modal de escáner en pantalla completa */}
            {showScanner && (
              <div className="fixed inset-0 z-50 bg-black">
                {/* Botón de cerrar en la esquina superior izquierda */}
                <button
                  onClick={handleScannerToggle}
                  className="absolute top-4 left-4 z-10 w-12 h-12 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center transition-colors duration-200 shadow-lg"
                  aria-label="Cerrar escáner"
                >
                  <MTSIcon name="close" size="medium" />
                </button>

                {/* Indicador de estado en la esquina superior derecha */}
                <div className="absolute top-4 right-4 z-10 bg-black/70 text-white px-3 py-2 rounded-lg flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full animate-pulse ${
                    isScanning ? 'bg-green-500' : 'bg-yellow-500'
                  }`}></div>
                  <span className="text-sm">
                    {isScanning ? 'Escaneando...' : 'No escaneado'}
                  </span>
                </div>

                {/* Instrucciones en la parte inferior */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 bg-black/70 text-white px-4 py-2 rounded-lg text-center">
                  <p className="text-sm">Apunta el código QR o de barras hacia la mira</p>
                  {lastScannedValue && (
                    <p className="text-xs mt-1 text-green-300">
                      Último escaneado: {lastScannedValue}
                    </p>
                  )}
                </div>

                {/* Overlay oscuro con área de escaneo transparente */}
                <div className="absolute inset-0 bg-black/50 z-5"></div>
                
                {/* Mira/Crosshair en el centro */}
                <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                  <div className="relative">
                    {/* Área de escaneo transparente - más grande */}
                    <div className="w-80 h-60 bg-transparent relative">
                      {/* Esquinas de la mira - más grandes y visibles */}
                      <div className="absolute -top-1 -left-1 w-10 h-10 border-t-4 border-l-4 border-white rounded-tl-lg"></div>
                      <div className="absolute -top-1 -right-1 w-10 h-10 border-t-4 border-r-4 border-white rounded-tr-lg"></div>
                      <div className="absolute -bottom-1 -left-1 w-10 h-10 border-b-4 border-l-4 border-white rounded-bl-lg"></div>
                      <div className="absolute -bottom-1 -right-1 w-10 h-10 border-b-4 border-r-4 border-white rounded-br-lg"></div>
                      
                      {/* Punto central con animación */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full animate-pulse shadow-lg"></div>
                    </div>
                    
                    {/* Texto de instrucción en la mira */}
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-white text-center">
                      <p className="text-sm font-medium">Apunta aquí</p>
                    </div>
                  </div>
                </div>

                {/* Cámara de fondo */}
                <div className="absolute inset-0">
                  <BarcodeScanner
                    width="100%"
                    height="100%"
                  onUpdate={async (err: any, result: any) => {
                    if (result) {
                      const scannedText = result.text;
                      
                      // Mostrar en consola el valor escaneado
                      console.log('🔍 Código escaneado:', scannedText);
                      
                      // Actualizar estados
                      setIsScanning(true);
                      setLastScannedValue(scannedText);
                      showNotification(`Código escaneado: ${scannedText}`, 'success');
                      setScannerError('');
                      
                      // Por ahora, asumir que es ubicación por defecto
                      // TODO: Implementar lógica para determinar si es ubicación o artículo
                      setScannedLocation(scannedText);
                      await validateLocation(scannedText);
                      
                      // Cerrar el escáner después de escanear exitosamente
                      setShowScanner(false);
                    } else if (err) {
                      console.log('❌ Error del escáner:', err);
                      if (err.message && !err.message.includes('No MultiFormat Readers')) {
                        setScannerError(`Error: ${err.message}`);
                      }
                    } else {
                      // No hay resultado ni error - cámara activa pero no detectando
                      setIsScanning(false);
                    }
                  }}
                    delay={500}
                    facingMode="environment"
                  />
                </div>
              </div>
            )}

            {/* Mensaje de error */}
            {scannerError && (
              <div className="mb-4 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-800">
                ❌ {scannerError}
              </div>
            )}

            {/* Botón Aceptar */}
            <div className="flex justify-end">
              <MTSButton
                variant="primary"
                onClick={() => {
                  // TODO: Implementar lógica de procesamiento
                  showNotification('Item procesado correctamente', 'success');
                  setShowModal(false);
                }}
                disabled={!locationValidated || !articleValidated || !quantityValidated}
                size="medium"
                className="px-8"
              >
                Aceptar
              </MTSButton>
            </div>
            
            {/* Indicador de progreso */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span style={{ color: theme.palette.text.secondary }}>
                  Progreso de validación:
                </span>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs ${locationValidated ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                    Ubicación {locationValidated ? '✓' : '○'}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs ${articleValidated ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                    Artículo {articleValidated ? '✓' : '○'}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs ${quantityValidated ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                    Cantidad {quantityValidated ? '✓' : '○'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Componente de controles de ordenamiento
  const SortControls = () => (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
        Ordenar por:
      </span>

      {[
        { field: 'ubicacion' as const, label: 'Ubicación', icon: 'search' as const },
        { field: 'codigo' as const, label: 'Código', icon: 'settings' as const },
        { field: 'cantidad' as const, label: 'Cantidad', icon: 'check' as const },
        { field: 'estado' as const, label: 'Estado', icon: 'check' as const },
        { field: 'deposito' as const, label: 'Depósito', icon: 'settings' as const },
        { field: 'marca' as const, label: 'Marca', icon: 'check' as const }
      ].map(({ field, label, icon }) => (
        <MTSButton
          key={field}
          variant={sortField === field ? 'primary' : 'outline'}
          size="small"
          onClick={() => handleSortChange(field)}
          className="flex items-center gap-2 text-xs"
        >
          <MTSIcon name={icon} size="small" />
          {label}
          <MTSIcon name={getSortIcon(field)} size="small" />
        </MTSButton>
      ))}
        </div>
    );

  // No necesitamos el loader general, las tarjetas de loader se muestran automáticamente
  // cuando showItemLoaders es true

  return (
    <AppLayout
      title={
        <div className="flex items-center justify-between">
          <span>
            {pickingId ? `Picking ID: ${pickingId}` : 'Todos los Pickings'}
          </span>
          <MTSBadge variant="primary">
            {orderInfo?.estado || (loading ? 'Cargando...' : 'Sin estado')}
          </MTSBadge>
        </div>
      }
      subtitle={
        loading
          ? 'Cargando items del picking...'
          : pickingId
          ? `Items del picking procesado - ${orderInfo?.cliente} - ${orderInfo?.fecha}`
          : `Todos los pickings y documentos disponibles para procesar - ${orderInfo?.fecha}`
      }
    >
      <div className="space-y-6">
        {/* Información del pedido con barra de progreso */}
        <MTSCard variant="elevated" padding="medium">
          <MTSCardContent>
            <div className="space-y-4">
              {/* Barra de progreso */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span style={{ color: theme.palette.text.secondary }}>
                    Progreso del pedido
                  </span>
                  <span style={{ color: theme.palette.text.primary }}>
                    {loading ? 'Cargando...' : (items.length > 0 && orderInfo?.totalItems
                      ? Math.round((orderInfo.itemsCompletados / orderInfo.totalItems) * 100)
                      : 0) + '%'}
                  </span>
                </div>
                <div
                  className="w-full bg-gray-200 rounded-full h-3 cursor-help relative group"
                  title={loading
                    ? 'Cargando datos del picking...'
                    : items.length > 0
                      ? `${items.filter(item => getEstadoItem(item) === 'Completado').length} completados, ${items.filter(item => getEstadoItem(item) === 'Incompleto').length} incompletos, ${items.filter(item => getEstadoItem(item) === 'Pendiente').length} pendientes`
                      : 'No hay items disponibles'
                  }
                >
                  <div
                    className="h-3 rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: loading ? '0%' : `${items.length > 0 && orderInfo?.totalItems
                        ? Math.round((orderInfo.itemsCompletados / orderInfo.totalItems) * 100)
                        : 0}%`,
                      backgroundColor: loading ? theme.palette.background.paper : theme.palette.primary.main
                    }}
                  />

                  {/* Tooltip personalizado */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                    <div className="text-center">
                      <div className="font-medium">Detalles del progreso</div>
                      <div className="text-xs mt-1">
                        {loading ? (
                          <div className="text-center text-gray-300">
                            Cargando datos...
                          </div>
                        ) : items.length > 0 ? (
                          <>
                        <div className="flex items-center justify-between">
                          <span>Completados:</span>
                          <span className="ml-2 font-medium text-green-400">{items.filter(item => getEstadoItem(item) === 'Completado').length}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Incompletos:</span>
                          <span className="ml-2 font-medium text-yellow-400">{items.filter(item => getEstadoItem(item) === 'Incompleto').length}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Pendientes:</span>
                          <span className="ml-2 font-medium text-blue-400">{items.filter(item => getEstadoItem(item) === 'Pendiente').length}</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-600 pt-1 mt-1">
                          <span>Total:</span>
                              <span className="ml-2 font-medium">{orderInfo?.totalItems || items.length}</span>
                            </div>
                          </>
                        ) : (
                          <div className="text-center text-gray-300">
                            No hay items disponibles
                        </div>
                        )}
                      </div>
                    </div>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
                  </div>
                </div>
              </div>
            </div>
          </MTSCardContent>
        </MTSCard>

        {/* Lista de items */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
              {pickingId ? 'Items del Picking' : 'Pickings Disponibles'}
            </h2>
            <MTSBadge variant="primary">
              {loading ? 'Cargando...' : `${items.length} ${pickingId ? 'items' : 'pickings'}`}
            </MTSBadge>
          </div>

          {/* Controles de ordenamiento */}
          {!loading && items.length > 0 && (
            <div className="space-y-3">
              <SortControls />
              <div className="text-xs" style={{ color: theme.palette.text.secondary }}>
                Ordenando por: <strong>{sortField}</strong> ({sortDirection === 'asc' ? 'ascendente' : 'descendente'})
              </div>
            </div>
          )}

          {(showItemLoaders || loading) ? (
            // Mostrar 3 loaders mientras se cargan los datos
            Array.from({ length: 3 }).map((_, index) => (
              <ItemCardLoader key={`loader-${index}`} />
            ))
          ) : items.length > 0 ? (
                         // Mostrar items reales ordenados cuando estén cargados
             getSortedItems().map((item) => (
               <ItemCard key={item.id} item={item} onClick={handleItemClick} />
             ))
          ) : (
            // Mostrar mensaje cuando no hay items
            <MTSCard variant="elevated" padding="medium">
              <MTSCardContent>
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">📦</div>
                  <h3 className="text-lg font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                    No hay items disponibles
                  </h3>
                  <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                    {pickingId
                      ? 'Este picking no tiene items asociados o no se pudieron cargar los datos.'
                      : 'No hay pickings disponibles para mostrar.'
                    }
                  </p>
                </div>
              </MTSCardContent>
            </MTSCard>
          )}
        </div>
      </div>

      {/* Modal de detalles */}
      {showModal && <ItemModal />}

      {/* Notificaciones */}
      <NotificationComponent />
    </AppLayout>
  );
}
