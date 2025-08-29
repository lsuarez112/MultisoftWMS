import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme/ThemeContext';
import { 
  MTSCard, 
  MTSCardHeader, 
  MTSCardContent, 
  MTSButton, 
  MTSBadge,
  AppLayout,
  MTSIcon
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import { API } from '@/lib/api';
import BarcodeScanner from 'react-qr-barcode-scanner';

// Datos dummy para los items
const dummyItems = [
  {
    id: 1,
    codigo: 'PROD-001',
    nombre: 'Laptop HP Pavilion 15"',
    descripcion: 'Laptop HP Pavilion 15.6" Intel Core i5 8GB RAM 256GB SSD',
    cantidad: 2,
    cantidadPicked: 1,
    precioUnitario: 899.99,
    ubicacion: 'A-01-02-03',
    estado: 'En Proceso',
    categoria: 'Electrónicos',
    peso: '2.5 kg',
    dimensiones: '35 x 24 x 2 cm'
  },
  {
    id: 2,
    codigo: 'PROD-002',
    nombre: 'Mouse Inalámbrico Logitech',
    descripcion: 'Mouse inalámbrico Logitech M185 con receptor USB',
    cantidad: 5,
    cantidadPicked: 5,
    precioUnitario: 25.99,
    ubicacion: 'B-02-01-05',
    estado: 'Completado',
    categoria: 'Accesorios',
    peso: '0.1 kg',
    dimensiones: '10 x 6 x 3 cm'
  },
  {
    id: 3,
    codigo: 'PROD-003',
    nombre: 'Teclado Mecánico RGB',
    descripcion: 'Teclado mecánico gaming con switches Cherry MX Red y RGB',
    cantidad: 1,
    cantidadPicked: 0,
    precioUnitario: 149.99,
    ubicacion: 'C-03-02-01',
    estado: 'Pendiente',
    categoria: 'Accesorios',
    peso: '1.2 kg',
    dimensiones: '44 x 13 x 3 cm'
  },
  {
    id: 4,
    codigo: 'PROD-004',
    nombre: 'Monitor 24" Full HD',
    descripcion: 'Monitor LED 24" Full HD 1920x1080 con HDMI y VGA',
    cantidad: 3,
    cantidadPicked: 2,
    precioUnitario: 199.99,
    ubicacion: 'A-01-03-04',
    estado: 'En Proceso',
    categoria: 'Monitores',
    peso: '3.8 kg',
    dimensiones: '54 x 32 x 20 cm'
  },
  {
    id: 5,
    codigo: 'PROD-005',
    nombre: 'Cable HDMI 2.0',
    descripcion: 'Cable HDMI 2.0 de alta velocidad 4K 60Hz 2 metros',
    cantidad: 10,
    cantidadPicked: 10,
    precioUnitario: 12.99,
    ubicacion: 'D-04-01-02',
    estado: 'Completado',
    categoria: 'Cables',
    peso: '0.05 kg',
    dimensiones: '2 m x 1 cm'
  }
];

interface OrderItem {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  cantidad: number;
  cantidadPicked: number;
  precioUnitario: number;
  ubicacion: string;
  estado: string;
  categoria: string;
  peso: string;
  dimensiones: string;
}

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
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { showNotification, NotificationComponent } = useNotification();
  
  // Estados
  const [items, setItems] = useState<OrderItem[]>([]);
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [showModal, setShowModal] = useState(false);
  
  // Estados para el escáner de códigos QR/barras
  const [scannedData, setScannedData] = useState<string>('');
  const [showScanner, setShowScanner] = useState(false);
  const [scannerError, setScannerError] = useState<string>('');
  const [cameraPermission, setCameraPermission] = useState<boolean>(false);

  // Obtener parámetros de la URL
  const pickingId = searchParams.get('picking');
  const documentos = searchParams.get('documentos');

  useEffect(() => {
    cargarDatos();
  }, [pickingId, documentos]);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      // Preparar parámetros para el API
      const apiParams: any = {};
      
      if (pickingId) {
        apiParams.recnos = pickingId;
        console.log(`🔄 Ingresó a la página de items con el ID de picking seleccionado: ${pickingId}`);
        console.log(`📡 Se va a hacer GET a /picking/data con el parámetro: recnos=${pickingId}`);
        console.log(`⏳ API call comentado - esperando que el backend esté listo`);
      } else {
        console.log(`🔄 Ingresó a la página de items sin ID de picking`);
        console.log(`📡 Se va a hacer GET a /picking/data sin parámetros (retorna todos los pickings y documentos posibles)`);
        console.log(`⏳ API call comentado - esperando que el backend esté listo`);
      }
      
      // TODO: Descomentar cuando el backend esté listo
      // const response = await API.picking.getPickingData(apiParams);
      // console.log('📊 Respuesta del endpoint /picking/data:', response);
      
      // Por ahora usamos datos dummy directamente
      setItems(dummyItems);
      setOrderInfo({
        numero: pickingId ? `PED-${pickingId}` : 'PED-MULTI',
        cliente: 'Cliente Ejemplo',
        fecha: new Date().toLocaleDateString('es-ES'),
        estado: 'En Pickeo',
        totalItems: dummyItems.length,
        itemsCompletados: dummyItems.filter(item => getEstadoItem(item) === 'Completado').length
      });
      
    } catch (error) {
      console.error('❌ Error cargando items:', error);
      showNotification('Error al cargar los items del pedido', 'error');
      
      // Fallback a datos dummy en caso de error
      setItems(dummyItems);
      setOrderInfo({
        numero: pickingId ? `PED-${pickingId}` : 'PED-MULTI',
        cliente: 'Cliente Ejemplo',
        fecha: new Date().toLocaleDateString('es-ES'),
        estado: 'En Pickeo',
        totalItems: dummyItems.length,
        itemsCompletados: dummyItems.filter(item => getEstadoItem(item) === 'Completado').length
      });
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (item: OrderItem) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const getEstadoVariant = (estado: string) => {
    switch (estado) {
      case 'Completado': return 'success';
      case 'Incompleto': return 'warning';
      case 'En Proceso': return 'warning';
      case 'Pendiente': return 'error';
      default: return 'primary';
    }
  };

  const getEstadoItem = (item: OrderItem) => {
    if (item.cantidadPicked === 0) {
      return 'Pendiente';
    } else if (item.cantidadPicked === item.cantidad) {
      return 'Completado';
    } else if (item.cantidadPicked > 0 && item.cantidadPicked < item.cantidad) {
      return 'Incompleto';
    } else {
      return item.estado;
    }
  };

  const getProgresoPorcentaje = (item: OrderItem) => {
    return Math.round((item.cantidadPicked / item.cantidad) * 100);
  };

  // Función para manejar el toggle del escáner
  const handleScannerToggle = () => {
    setShowScanner(!showScanner);
  };

  const ItemCard = ({ item }: { item: OrderItem }) => (
    <MTSCard 
      variant="elevated" 
      padding="medium"
      className="cursor-pointer hover:shadow-lg transition-all duration-200"
      onClick={() => handleItemClick(item)}
    >
      <MTSCardContent>
        <div className="space-y-3">
          {/* Header con código y estado */}
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-lg" style={{ color: theme.palette.text.primary }}>
                {item.codigo}
              </h3>
              <p className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                {item.nombre}
              </p>
            </div>
            <MTSBadge variant={getEstadoVariant(getEstadoItem(item))}>
              {getEstadoItem(item)}
            </MTSBadge>
          </div>

          {/* Información principal */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                Cantidad:
              </span>
              <span className="ml-1" style={{ color: theme.palette.text.primary }}>
                {item.cantidadPicked}/{item.cantidad}
              </span>
            </div>
            <div>
              <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                Ubicación:
              </span>
              <span className="ml-1" style={{ color: theme.palette.text.primary }}>
                {item.ubicacion}
              </span>
            </div>
            <div>
              <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                Precio:
              </span>
              <span className="ml-1" style={{ color: theme.palette.text.primary }}>
                ${item.precioUnitario}
              </span>
            </div>
            <div>
              <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                Categoría:
              </span>
              <span className="ml-1" style={{ color: theme.palette.text.primary }}>
                {item.categoria}
              </span>
            </div>
          </div>

          {/* Barra de progreso */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span style={{ color: theme.palette.text.secondary }}>
                Progreso
              </span>
              <span style={{ color: theme.palette.text.primary }}>
                {getProgresoPorcentaje(item)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${getProgresoPorcentaje(item)}%`,
                  backgroundColor: theme.palette.primary.main 
                }}
              />
            </div>
          </div>
        </div>
      </MTSCardContent>
    </MTSCard>
  );

  const ItemModal = () => {
    if (!selectedItem) return null;

    return (
      <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                  {selectedItem.codigo}
                </h2>
                <p className="text-lg font-medium" style={{ color: theme.palette.text.secondary }}>
                  {selectedItem.nombre}
                </p>
              </div>
              <MTSBadge variant={getEstadoVariant(getEstadoItem(selectedItem))}>
                {getEstadoItem(selectedItem)}
              </MTSBadge>
            </div>

            {/* Descripción */}
            <div className="mb-4">
              <h3 className="font-medium mb-2" style={{ color: theme.palette.text.primary }}>
                Descripción
              </h3>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                {selectedItem.descripcion}
              </p>
            </div>

            {/* Detalles */}
            <div className="space-y-3 mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                    Cantidad Total:
                  </span>
                  <p className="font-bold text-lg" style={{ color: theme.palette.text.primary }}>
                    {selectedItem.cantidad}
                  </p>
                </div>
                <div>
                  <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                    Cantidad Picked:
                  </span>
                  <p className="font-bold text-lg" style={{ color: theme.palette.text.primary }}>
                    {selectedItem.cantidadPicked}
                  </p>
                </div>
                <div>
                  <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                    Precio Unitario:
                  </span>
                  <p className="font-bold" style={{ color: theme.palette.text.primary }}>
                    ${selectedItem.precioUnitario}
                  </p>
                </div>
                <div>
                  <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                    Total:
                  </span>
                  <p className="font-bold" style={{ color: theme.palette.text.primary }}>
                    ${(selectedItem.cantidad * selectedItem.precioUnitario).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                    Ubicación:
                  </span>
                  <p style={{ color: theme.palette.text.primary }}>
                    {selectedItem.ubicacion}
                  </p>
                </div>
                <div>
                  <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                    Categoría:
                  </span>
                  <p style={{ color: theme.palette.text.primary }}>
                    {selectedItem.categoria}
                  </p>
                </div>
                <div>
                  <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                    Peso:
                  </span>
                  <p style={{ color: theme.palette.text.primary }}>
                    {selectedItem.peso}
                  </p>
                </div>
                <div>
                  <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                    Dimensiones:
                  </span>
                  <p style={{ color: theme.palette.text.primary }}>
                    {selectedItem.dimensiones}
                  </p>
                </div>
              </div>
            </div>

                         {/* Control de escaneo de códigos QR/barras */}
             <div className="mb-6 p-4 border rounded-lg border-gray-300">
               <h3 className="font-medium mb-3" style={{ color: theme.palette.text.primary }}>
                 Escanear Código
               </h3>
               
               <div className="flex gap-3 items-center mb-3">
                 <MTSButton 
                   variant="secondary"
                   onClick={handleScannerToggle}
                   size="small"
                   className="flex items-center gap-2"
                 >
                   <MTSIcon name="search" size="small" />
                   {showScanner ? 'Ocultar Cámara' : 'Abrir Cámara'}
                 </MTSButton>
                 
                 <div className="flex-1">
                   <input
                     type="text"
                     value={scannedData}
                     onChange={(e) => setScannedData(e.target.value)}
                     placeholder="Código escaneado aparecerá aquí..."
                     className="w-full px-3 py-2 border rounded-md text-sm border-gray-300 bg-white text-gray-900"
                   />
                 </div>
               </div>

                               {/* Mensaje de error */}
                {scannerError && (
                  <div className="mb-3 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-800">
                    ❌ {scannerError}
                  </div>
                )}
                
                                 {showScanner && (
                   <div className="border rounded-lg overflow-hidden border-gray-300">
                     <div className="p-2 bg-gray-100 text-sm text-gray-600 flex items-center justify-between">
                       <span>📹 Cámara activa - Apunta el código QR/barras hacia la cámara</span>
                       <div className="flex items-center gap-2">
                         <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                         <span className="text-xs">Escaneando...</span>
                       </div>
                     </div>
                     <BarcodeScanner
                       width={400}
                       height={300}
                       onUpdate={(err: any, result: any) => {
                         if (result) {
                           console.log('Código escaneado:', result.text);
                           setScannedData(result.text);
                           showNotification(`Código escaneado: ${result.text}`, 'success');
                           setScannerError('');
                         } else if (err) {
                           console.error('Error del escáner:', err);
                           // Solo mostrar errores específicos, no el error de "No MultiFormat Readers"
                           if (err.message && !err.message.includes('No MultiFormat Readers')) {
                             setScannerError(`Error: ${err.message}`);
                           }
                         }
                       }}
                       delay={500}
                       facingMode="environment"
                     />
                   </div>
                 )}

               {/* Botón de prueba para simular escaneo */}
               <div className="mt-3">
                 <MTSButton 
                   variant="outline"
                   onClick={() => {
                     const testCode = `TEST-${Date.now()}`;
                     setScannedData(testCode);
                     showNotification(`Código de prueba: ${testCode}`, 'info');
                   }}
                   size="small"
                   className="text-xs"
                 >
                   🧪 Probar con código de prueba
                 </MTSButton>
               </div>
             </div>

            {/* Botones */}
            <div className="flex gap-3 justify-end">
              <MTSButton 
                variant="outline" 
                onClick={() => setShowModal(false)}
                size="small"
                className="w-24"
              >
                Cerrar
              </MTSButton>
              <MTSButton 
                variant="primary"
                onClick={() => {
                  // TODO: Implementar lógica de edición
                  showNotification('Función de edición en desarrollo', 'info');
                  setShowModal(false);
                }}
                size="small"
                className="w-24"
              >
                Editar
              </MTSButton>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <AppLayout title="Cargando..." subtitle="Obteniendo items del pedido">
        <div className="flex items-center justify-center min-h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" 
                 style={{ borderColor: theme.palette.primary.main }} />
            <p style={{ color: theme.palette.text.secondary }}>
              Cargando items del pedido...
            </p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout 
      title={
        <div className="flex items-center justify-between">
          <span>
            {pickingId ? `Picking ID: ${pickingId}` : 'Todos los Pickings'}
          </span>
          <MTSBadge variant="primary">
            {orderInfo?.estado}
          </MTSBadge>
        </div>
      }
      subtitle={
        pickingId 
          ? `Items del picking procesado - ${orderInfo?.cliente} - ${orderInfo?.fecha}`
          : `Todos los pickings y documentos disponibles para procesar - ${orderInfo?.fecha}`
      }
         >
               <div className="space-y-6">
          {/* Componente de prueba del escáner QR */}
          <MTSCard variant="elevated" padding="medium">
            <MTSCardContent>
              <div className="space-y-4">
                <h3 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
                  🧪 Prueba del Escáner QR/Barras
                </h3>
                                 <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                   Prueba el escáner de códigos QR y códigos de barras directamente en esta página
                 </p>
                 
                 {/* Consejos para mejor escaneo */}
                 <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                   <h4 className="font-medium text-sm mb-2" style={{ color: theme.palette.text.primary }}>
                     💡 Consejos para mejor escaneo:
                   </h4>
                   <ul className="text-xs space-y-1" style={{ color: theme.palette.text.secondary }}>
                     <li>• Mantén el código a una distancia de 10-30 cm de la cámara</li>
                     <li>• Asegúrate de que el código esté bien iluminado</li>
                     <li>• Mantén la cámara estable y el código centrado</li>
                     <li>• Para códigos QR, apunta hacia el centro del código</li>
                     <li>• Para códigos de barras, mantén el código horizontal</li>
                   </ul>
                 </div>
                
                <div className="flex gap-4 items-center">
                  <MTSButton 
                    variant="secondary"
                    onClick={() => setShowScanner(!showScanner)}
                    size="small"
                    className="flex items-center gap-2"
                  >
                    <MTSIcon name="search" size="small" />
                    {showScanner ? 'Ocultar Cámara' : 'Abrir Cámara'}
                  </MTSButton>
                  
                  <div className="flex-1">
                    <input
                      type="text"
                      value={scannedData}
                      onChange={(e) => setScannedData(e.target.value)}
                      placeholder="Código escaneado aparecerá aquí..."
                      className="w-full px-3 py-2 border rounded-md text-sm border-gray-300 bg-white text-gray-900"
                    />
                  </div>
                </div>

                {scannerError && (
                  <div className="p-2 bg-red-100 border border-red-300 rounded text-sm text-red-800">
                    ❌ {scannerError}
                  </div>
                )}
                
                                 {showScanner && (
                   <div className="border rounded-lg overflow-hidden border-gray-300">
                     <div className="p-2 bg-gray-100 text-sm text-gray-600 flex items-center justify-between">
                       <span>📹 Cámara activa - Apunta el código QR/barras hacia la cámara</span>
                       <div className="flex items-center gap-2">
                         <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                         <span className="text-xs">Escaneando...</span>
                       </div>
                     </div>
                                          <BarcodeScanner
                        width={400}
                        height={300}
                        onUpdate={(err: any, result: any) => {
                          if (result) {
                            console.log('Código escaneado:', result.text);
                            setScannedData(result.text);
                            showNotification(`Código escaneado: ${result.text}`, 'success');
                            setScannerError('');
                          } else if (err) {
                            console.error('Error del escáner:', err);
                            // Solo mostrar errores específicos, no el error de "No MultiFormat Readers"
                            if (err.message && !err.message.includes('No MultiFormat Readers')) {
                              setScannerError(`Error: ${err.message}`);
                            }
                          }
                        }}
                        delay={500}
                        facingMode="environment"
                      />
                  </div>
                )}

                {/* Botón de prueba para simular escaneo */}
                <div className="mt-3">
                  <MTSButton 
                    variant="outline"
                    onClick={() => {
                      const testCode = `TEST-${Date.now()}`;
                      setScannedData(testCode);
                      showNotification(`Código de prueba: ${testCode}`, 'info');
                    }}
                    size="small"
                    className="text-xs"
                  >
                    🧪 Probar con código de prueba
                  </MTSButton>
                </div>
              </div>
            </MTSCardContent>
          </MTSCard>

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
                    {orderInfo ? Math.round((orderInfo.itemsCompletados / orderInfo.totalItems) * 100) : 0}%
                  </span>
                </div>
                <div 
                  className="w-full bg-gray-200 rounded-full h-3 cursor-help relative group"
                  title={`${items.filter(item => getEstadoItem(item) === 'Completado').length} completados, ${items.filter(item => getEstadoItem(item) === 'Incompleto').length} incompletos, ${items.filter(item => getEstadoItem(item) === 'Pendiente').length} pendientes`}
                >
                  <div 
                    className="h-3 rounded-full transition-all duration-500 ease-out"
                    style={{ 
                      width: `${orderInfo ? Math.round((orderInfo.itemsCompletados / orderInfo.totalItems) * 100) : 0}%`,
                      backgroundColor: theme.palette.primary.main 
                    }}
                  />
                  
                  {/* Tooltip personalizado */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                    <div className="text-center">
                      <div className="font-medium">Detalles del progreso</div>
                      <div className="text-xs mt-1">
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
                          <span className="ml-2 font-medium">{orderInfo?.totalItems}</span>
                        </div>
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
              {items.length} {pickingId ? 'items' : 'pickings'}
            </MTSBadge>
          </div>

                     {items.map((item) => (
             <ItemCard key={item.id} item={item} />
           ))}
         </div>
       </div>

      {/* Modal de detalles */}
      {showModal && <ItemModal />}
      
      {/* Notificaciones */}
      <NotificationComponent />
    </AppLayout>
  );
}
