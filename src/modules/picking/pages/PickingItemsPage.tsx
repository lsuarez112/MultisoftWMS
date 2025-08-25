import React, { useState, useEffect } from 'react';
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
        apiParams.picking = pickingId;
      } else if (documentos) {
        apiParams.documentos = documentos;
      }
      
      // Llamada al API
      const response = await API.picking.getPickingItems(apiParams);
      
      if (response.data) {
        // TODO: Mapear respuesta real del API
        // Por ahora usamos datos dummy
        setItems(dummyItems);
        setOrderInfo({
          numero: pickingId ? `PED-${pickingId}` : 'PED-MULTI',
          cliente: 'Cliente Ejemplo',
          fecha: new Date().toLocaleDateString('es-ES'),
          estado: 'En Pickeo',
          totalItems: dummyItems.length,
          itemsCompletados: dummyItems.filter(item => item.estado === 'Completado').length
        });
      } else {
        showNotification('No se encontraron items para este pedido', 'warning');
      }
    } catch (error) {
      console.error('Error cargando items:', error);
      showNotification('Error al cargar los items del pedido', 'error');
      
      // Fallback a datos dummy en caso de error
      setItems(dummyItems);
      setOrderInfo({
        numero: pickingId ? `PED-${pickingId}` : 'PED-MULTI',
        cliente: 'Cliente Ejemplo',
        fecha: new Date().toLocaleDateString('es-ES'),
        estado: 'En Pickeo',
        totalItems: dummyItems.length,
        itemsCompletados: dummyItems.filter(item => item.estado === 'Completado').length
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
      case 'En Proceso': return 'warning';
      case 'Pendiente': return 'error';
      default: return 'primary';
    }
  };

  const getProgresoPorcentaje = (item: OrderItem) => {
    return Math.round((item.cantidadPicked / item.cantidad) * 100);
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
            <MTSBadge variant={getEstadoVariant(item.estado)}>
              {item.estado}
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
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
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
              <MTSBadge variant={getEstadoVariant(selectedItem.estado)}>
                {selectedItem.estado}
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
      title={`Pedido ${orderInfo?.numero}`}
      subtitle={`${orderInfo?.cliente} - ${orderInfo?.fecha}`}
    >
      <div className="space-y-6">
        {/* Información del pedido */}
        <MTSCard variant="elevated" padding="medium">
          <MTSCardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                  Estado
                </p>
                <MTSBadge variant="primary" className="mt-1">
                  {orderInfo?.estado}
                </MTSBadge>
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                  Total Items
                </p>
                <p className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                  {orderInfo?.totalItems}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                  Completados
                </p>
                <p className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                  {orderInfo?.itemsCompletados}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: theme.palette.text.secondary }}>
                  Progreso
                </p>
                <p className="text-xl font-bold" style={{ color: theme.palette.text.primary }}>
                  {orderInfo ? Math.round((orderInfo.itemsCompletados / orderInfo.totalItems) * 100) : 0}%
                </p>
              </div>
            </div>
          </MTSCardContent>
        </MTSCard>

        {/* Lista de items */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
              Items del Pedido
            </h2>
            <MTSBadge variant="primary">
              {items.length} items
            </MTSBadge>
          </div>

          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>

        {/* Botón de regreso */}
        <div className="flex justify-center pt-6">
          <MTSButton 
            variant="outline"
            onClick={() => navigate(-1)}
          >
            <MTSIcon name="arrow-left" className="mr-2" />
            Volver
          </MTSButton>
        </div>
      </div>

      {/* Modal de detalles */}
      {showModal && <ItemModal />}
      
      {/* Notificaciones */}
      <NotificationComponent />
    </AppLayout>
  );
}
