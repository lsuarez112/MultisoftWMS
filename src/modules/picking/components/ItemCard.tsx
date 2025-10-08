import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import { MTSCard, MTSBadge, MTSIcon } from '@/components';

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

  const getBarColor = () => {
    const progreso = getProgresoPorcentaje(item);
    if (progreso === 0) return '#ef4444'; // red-500 - Pendiente
    if (progreso === 100) return theme.palette.primary.main; // Completado
    return '#f59e0b'; // amber-500 - En progreso
  };

  return (
    <MTSCard
      variant="elevated"
      padding="none"
      className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
        item.hasPriority 
          ? 'border-orange-300 bg-orange-50 ring-2 ring-orange-100' 
          : 'border-gray-200'
      }`}
      onClick={() => onClick(item)}
    >
      <div className="p-3 sm:p-4 flex flex-col gap-3">
        {/* BLOQUE 1: Header + Título */}
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0 flex items-baseline gap-2 flex-wrap">
            <h3 
              className="font-semibold text-base leading-tight whitespace-nowrap"
              style={{ color: theme.palette.text.primary }}
            >
              {item.codigo}
            </h3>
            {item.hasPriority && (
              <MTSBadge variant="warning" size="small" rounded>
                PRIORIDAD
              </MTSBadge>
            )}
            <p 
              className="flex-1 text-sm leading-tight truncate min-w-0"
              style={{ color: theme.palette.text.secondary }}
              title={item.nombre}
            >
              {item.nombre}
            </p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClick(item);
            }}
            className="flex-shrink-0 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150"
            style={{
              backgroundColor: theme.palette.primary.main,
              color: '#ffffff'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1';
            }}
            aria-label={`Iniciar pickeo del ítem ${item.codigo}`}
          >
            A Pickear
          </button>
        </div>

        {/* BLOQUE 2: Metadata en chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Chip: Cantidad */}
          <div 
            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
            style={{
              backgroundColor: '#f9fafb',
              borderColor: '#e5e7eb',
              color: theme.palette.text.primary
            }}
            title={`Cantidad: ${item.cantidadPicked} de ${item.cantidad}`}
            aria-label={`Cantidad: ${item.cantidadPicked} de ${item.cantidad}`}
          >
            <MTSIcon name="package" size="small" variant="solid" aria-hidden="true" />
            <span className="font-medium whitespace-nowrap">
              {item.cantidadPicked}/{item.cantidad}
            </span>
          </div>

          {/* Chip: Ubicación */}
          <div 
            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
            style={{
              backgroundColor: '#f9fafb',
              borderColor: '#e5e7eb',
              color: theme.palette.text.primary
            }}
            title={`Ubicación: ${item.ubicacion}`}
            aria-label={`Ubicación: ${item.ubicacion}`}
          >
            <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
            <span className="font-medium whitespace-nowrap truncate max-w-[80px]">
              {item.ubicacion}
            </span>
          </div>

          {/* Chip: Depósito */}
          <div 
            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
            style={{
              backgroundColor: '#f9fafb',
              borderColor: '#e5e7eb',
              color: theme.palette.text.primary
            }}
            title={`Depósito: ${item.deposito}`}
            aria-label={`Depósito: ${item.deposito}`}
          >
            <MTSIcon name="building" size="small" variant="solid" aria-hidden="true" />
            <span className="font-medium whitespace-nowrap">
              {item.deposito}
            </span>
          </div>

          {/* Chip: Marca/Lote */}
          <div 
            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
            style={{
              backgroundColor: '#f9fafb',
              borderColor: '#e5e7eb',
              color: theme.palette.text.primary
            }}
            title={`Marca: ${item.marca || 'N/A'}`}
            aria-label={`Marca: ${item.marca || 'N/A'}`}
          >
            <MTSIcon name="tag" size="small" variant="solid" aria-hidden="true" />
            <span className="font-medium whitespace-nowrap truncate max-w-[80px]">
              {item.marca || 'N/A'}
            </span>
          </div>
        </div>

        {/* BLOQUE 3: Progreso */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <span 
              className="font-medium"
              style={{ color: theme.palette.text.secondary }}
            >
              Progreso
            </span>
            <span 
              className="font-semibold tabular-nums"
              style={{ color: theme.palette.text.primary }}
            >
              {getProgresoPorcentaje(item)}%
            </span>
          </div>
          <div 
            className="w-full rounded-full overflow-hidden"
            style={{
              height: '6px',
              backgroundColor: '#e5e7eb'
            }}
            role="progressbar"
            aria-valuenow={getProgresoPorcentaje(item)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progreso del pickeo: ${getProgresoPorcentaje(item)}%`}
          >
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${getProgresoPorcentaje(item)}%`,
                backgroundColor: getBarColor()
              }}
            />
          </div>
        </div>
      </div>
    </MTSCard>
  );
};
