import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import { MTSCard, MTSCardContent, MTSBadge } from '@/components';

export interface OrderItem {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  cantidad: number;
  cantidadPicked: number;
  ubicacion: string;
  estado: string;
  pickingStatus: string;
  deposito: string;
  marca?: string;
  observation?: string; // Observación del item
  calculatedStock?: number; // Stock existente del artículo
  hasPriority?: boolean; // Indica si el item tiene prioridad
}

interface ItemCardProps {
  item: OrderItem;
  onClick: (item: OrderItem) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onClick }) => {
  const { theme } = useTheme();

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

  const getProgresoPorcentaje = (item: OrderItem) => {
    return Math.round((item.cantidadPicked / item.cantidad) * 100);
  };

  return (
    <MTSCard
      variant="elevated"
      padding="medium"
      className={`cursor-pointer hover:shadow-lg transition-all duration-200 ${
        item.hasPriority 
          ? 'border-orange-300 bg-orange-50 ring-1 ring-orange-100' 
          : 'border-gray-200'
      }`}
      onClick={() => onClick(item)}
    >
      <MTSCardContent>
        <div className="space-y-3">
          {/* Header con código y estado */}
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg" style={{ color: theme.palette.text.primary }}>
                  {item.codigo}
                </h3>
                {item.hasPriority && (
                  <MTSBadge variant="warning" size="small">
                    PRIORIDAD
                  </MTSBadge>
                )}
              </div>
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
                Depósito:
              </span>
              <span className="ml-1" style={{ color: theme.palette.text.primary }}>
                {item.deposito}
              </span>
            </div>
            <div>
              <span className="font-medium" style={{ color: theme.palette.text.secondary }}>
                Marca:
              </span>
              <span className="ml-1" style={{ color: theme.palette.text.primary }}>
                {item.marca || 'N/A'}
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
};
