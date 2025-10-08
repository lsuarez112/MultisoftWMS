import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSBadge,
  MTSIcon
} from '@/components';
import type { PickingControlItem, PickingControlDocumentItem } from '@/modules/picking/api/picking-control.api';

interface ControlCardProps {
  item: PickingControlItem | PickingControlDocumentItem;
  onCardClick?: (item: PickingControlItem | PickingControlDocumentItem) => void;
}

export const ControlCard: React.FC<ControlCardProps> = ({
  item,
  onCardClick
}) => {
  const { theme } = useTheme();

  // Función para obtener el ID formateado
  const getFormattedId = () => {
    return `${item.prefix.toString().padStart(4, '0')}-${item.number.padStart(8, '0')}`;
  };

  // Función para formatear fecha y hora
  const formatDateTime = (date: string, time: string) => {
    if (!date || !time) return 'No disponible';
    return `${date} ${time}`;
  };

  // Función para obtener el nombre completo del usuario
  const getUserFullName = () => {
    // Solo los pickings tienen pickingUserData
    if ('pickingUserData' in item) {
      const name = item.pickingUserData?.name || '';
      const lastName = item.pickingUserData?.lastName || '';
      
      if (name || lastName) {
        return `${name} ${lastName}`.trim();
      }
      return `Usuario ${item.pickingUser}`;
    }
    // Para documents, no mostramos información del usuario
    return '';
  };

  // Función para obtener el tipo de item
  const getItemType = () => {
    return 'pickingUserData' in item ? 'Picking' : 'Documento';
  };

  const isPicking = 'pickingUserData' in item;

  return (
    <MTSCard
      variant="elevated"
      padding="none"
      className="transition-all duration-200 hover:shadow-lg cursor-pointer"
      onClick={() => onCardClick?.(item)}
    >
      <div className="p-3 sm:p-4 flex flex-col gap-3">
        {/* BLOQUE 1: Header + ID */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <MTSBadge variant="primary" size="small">
              {getItemType()}
            </MTSBadge>
            <h3 className="text-base font-semibold truncate" style={{ color: theme.palette.text.primary }}>
              {getFormattedId()}
            </h3>
          </div>
          <button
            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onCardClick?.(item);
            }}
            aria-label="Ver detalles"
            title="Ver detalles"
          >
            <MTSIcon name="chevron-right" size="small" aria-hidden="true" />
          </button>
        </div>

        {/* BLOQUE 2: Metadata en chips */}
        <div className="grid grid-cols-2 gap-2">
          {isPicking ? (
            <>
              {/* Chip: Usuario */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border col-span-2"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Usuario: ${getUserFullName()}`}
                aria-label={`Usuario: ${getUserFullName()}`}
              >
                <MTSIcon name="user" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap truncate">
                  {getUserFullName()}
                </span>
              </div>

              {/* Chip: Fecha Inicio */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Inicio: ${formatDateTime((item as PickingControlItem).pickingDate, (item as PickingControlItem).pickingTime)}`}
                aria-label={`Fecha inicio: ${formatDateTime((item as PickingControlItem).pickingDate, (item as PickingControlItem).pickingTime)}`}
              >
                <MTSIcon name="calendar" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap truncate text-[10px]">
                  {formatDateTime((item as PickingControlItem).pickingDate, (item as PickingControlItem).pickingTime)}
                </span>
              </div>

              {/* Chip: Fecha Fin */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Fin: ${formatDateTime((item as PickingControlItem).pickingEndDate, (item as PickingControlItem).pickingEndTime)}`}
                aria-label={`Fecha fin: ${formatDateTime((item as PickingControlItem).pickingEndDate, (item as PickingControlItem).pickingEndTime)}`}
              >
                <MTSIcon name="check" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap truncate text-[10px]">
                  {formatDateTime((item as PickingControlItem).pickingEndDate, (item as PickingControlItem).pickingEndTime)}
                </span>
              </div>
            </>
          ) : (
            <>
              {/* Chip: Tipo */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Tipo: ${(item as PickingControlDocumentItem).docType}`}
                aria-label={`Tipo: ${(item as PickingControlDocumentItem).docType}`}
              >
                <MTSIcon name="info" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap truncate">
                  {(item as PickingControlDocumentItem).docType}
                </span>
              </div>

              {/* Chip: Zona */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Zona: ${(item as PickingControlDocumentItem).zone}`}
                aria-label={`Zona: ${(item as PickingControlDocumentItem).zone}`}
              >
                <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap truncate">
                  {(item as PickingControlDocumentItem).zone}
                </span>
              </div>

              {/* Chip: Estado */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Estado: ${(item as PickingControlDocumentItem).status}`}
                aria-label={`Estado: ${(item as PickingControlDocumentItem).status}`}
              >
                <MTSIcon name="check" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap truncate">
                  {(item as PickingControlDocumentItem).status}
                </span>
              </div>

              {/* Chip: Items */}
              <div 
                className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                style={{
                  backgroundColor: '#f9fafb',
                  borderColor: '#e5e7eb',
                  color: theme.palette.text.primary
                }}
                title={`Items: ${(item as PickingControlDocumentItem).items?.length || 0}`}
                aria-label={`Cantidad de items: ${(item as PickingControlDocumentItem).items?.length || 0}`}
              >
                <MTSIcon name="package" size="small" variant="solid" aria-hidden="true" />
                <span className="font-medium whitespace-nowrap">
                  {(item as PickingControlDocumentItem).items?.length || 0}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </MTSCard>
  );
};

// Componente de tarjeta de loader para mostrar mientras se cargan los datos
export const ControlCardLoader: React.FC = () => (
  <div className="w-full h-full bg-white rounded-lg shadow-sm border border-gray-200 animate-pulse">
    <div className="p-4 space-y-3">
      {/* Header con número y tipo */}
      <div className="flex justify-between items-start">
        <div className="h-5 bg-gray-200 rounded w-20"></div>
        <div className="h-4 bg-gray-200 rounded w-16"></div>
      </div>

      {/* Información del cliente */}
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded w-32"></div>
        <div className="h-3 bg-gray-200 rounded w-24"></div>
      </div>

      {/* Detalles adicionales */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-20"></div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-16"></div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-18"></div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-24"></div>
        </div>
      </div>

      {/* Botón de acción */}
      <div className="pt-2">
        <div className="h-8 bg-gray-200 rounded w-full"></div>
      </div>
    </div>
  </div>
);
