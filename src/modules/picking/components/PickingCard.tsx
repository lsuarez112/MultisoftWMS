import React, { useState } from 'react';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSButton,
  MTSBadge,
  MTSCheckbox,
  MTSIcon,
  IconWithText
} from '@/components';
import type { PickingConsolidado, DocumentConsolidado } from '@/modules/picking/api/picking.api';
import { ItemsDetailModal } from './ItemsDetailModal';

interface PickingCardProps {
  item: PickingConsolidado | DocumentConsolidado;
  variant: 'enPickeo' | 'listos';
  isExpanded?: boolean;
  isSelected?: boolean;
  hasPriority?: boolean;
  onCardClick?: (item: PickingConsolidado | DocumentConsolidado) => void;
  onCardSelection?: (item: PickingConsolidado | DocumentConsolidado) => void;
  onCardExpansion?: (item: PickingConsolidado | DocumentConsolidado) => void;
}

export const PickingCard: React.FC<PickingCardProps> = ({
  item,
  variant,
  isExpanded = false,
  isSelected = false,
  hasPriority = false,
  onCardClick,
  onCardSelection,
  onCardExpansion
}) => {
  const { theme } = useTheme();
  const [isItemsModalOpen, setIsItemsModalOpen] = useState(false);

  const handleOpenItemsModal = () => {
    setIsItemsModalOpen(true);
  };

  const handleCloseItemsModal = () => {
    setIsItemsModalOpen(false);
  };

  // Función para obtener el ID formateado
  const getFormattedId = () => {
    if ('prefix' in item && 'number' in item) {
      // Es un PickingConsolidado
      return `${item.prefix.toString().padStart(4, '0')}-${item.number.padStart(8, '0')}`;
    } else {
      // Es un DocumentConsolidado
      if (item.documentos && item.documentos.length > 1) {
        // Es consolidado - mostrar el ID consolidado
        return item.consolidatedId;
      } else if (item.documentos && item.documentos.length === 1) {
        // Es un documento individual - formatear como letra-prefijo-número
        const firstDoc = item.documentos[0];
        const letter = firstDoc.letter || '';
        const prefix = firstDoc.prefix.padStart(4, '0');
        const number = firstDoc.number;
        return letter ? `${letter}-${prefix}-${number}` : `${prefix}-${number}`;
      }
      return item.consolidatedId;
    }
  };

  // Función para obtener el tipo de picking
  const getPickingType = () => {
    if ('tipo' in item) {
      return item.tipo;
    }
    // Verificar si es un documento consolidado o individual
    if (item.documentos && item.documentos.length > 1) {
      return 'Documento Consolidado';
    }
    return 'Documento';
  };

  // Función para obtener el color del badge según el tipo
  const getBadgeVariant = () => {
    if ('tipo' in item) {
      return 'primary'; // Para pickings
    }
    // Para documentos
    if (item.documentos && item.documentos.length > 1) {
      return 'success'; // Documento consolidado
    }
    return 'info'; // Documento individual
  };

  // Renderizado para tarjeta "En Pickeo"
  if (variant === 'enPickeo') {
    return (
      <>
        <MTSCard
          variant="elevated"
          padding="none"
          className={`transition-all duration-200 ${
            isExpanded ? 'ring-2 ring-blue-500' : ''
          } ${
            hasPriority 
              ? 'border-orange-300 bg-orange-50 ring-2 ring-orange-100' 
              : 'border-gray-200'
          } hover:shadow-lg cursor-pointer`}
          onClick={() => onCardClick?.(item)}
        >
          <div className="p-3 sm:p-4 flex flex-col gap-3">
            {/* BLOQUE 1: Header + ID */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <MTSBadge variant={getBadgeVariant()} size="small" rounded>
                  {getPickingType()}
                </MTSBadge>
                <h3 className="text-base font-semibold" style={{ color: theme.palette.text.primary }}>
                  {getFormattedId()}
                </h3>
                {hasPriority && (
                  <MTSBadge variant="warning" size="small" rounded>
                    PRIORIDAD
                  </MTSBadge>
                )}
              </div>
              {item.itemsConsolidados && item.itemsConsolidados.length > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenItemsModal();
                  }}
                  className="p-1 hover:bg-gray-100 rounded transition-colors cursor-pointer flex-shrink-0"
                  title="Ver items"
                  aria-label="Ver items del picking"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" style={{ color: theme.palette.text.secondary }}>
                    <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                    <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
                  </svg>
                </button>
              )}
            </div>

            {/* BLOQUE 2: Metadata en chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Chip: Cliente */}
          <div 
            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
            style={{
              backgroundColor: '#f9fafb',
              borderColor: '#e5e7eb',
              color: theme.palette.text.primary
            }}
            title={`Cliente: ${item.clientes}`}
            aria-label={`Cliente: ${item.clientes}`}
          >
            <MTSIcon name="user" size="small" variant="solid" aria-hidden="true" />
            <span className="font-medium whitespace-nowrap truncate max-w-[120px]">
              {item.clientes}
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
            title={`Zona: ${item.zonas}`}
            aria-label={`Zona: ${item.zonas}`}
          >
            <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
            <span className="font-medium whitespace-nowrap truncate max-w-[100px]">
              {item.zonas}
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
            title={`Items: ${item.totalItems}`}
            aria-label={`Items: ${item.totalItems}`}
          >
            <MTSIcon name="package" size="small" variant="solid" aria-hidden="true" />
            <span className="font-medium whitespace-nowrap">
              {item.totalItems} items
            </span>
          </div>

          {/* Chip: Fecha */}
          <div 
            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
            style={{
              backgroundColor: '#f9fafb',
              borderColor: '#e5e7eb',
              color: theme.palette.text.primary
            }}
            title={`Fecha: ${item.fecha}`}
            aria-label={`Fecha: ${item.fecha}`}
          >
            <MTSIcon name="calendar" size="small" variant="solid" aria-hidden="true" />
            <span className="font-medium whitespace-nowrap">
              {item.fecha}
            </span>
          </div>
            </div>
          </div>
        </MTSCard>

        <ItemsDetailModal
          isOpen={isItemsModalOpen}
          onClose={handleCloseItemsModal}
          item={item}
        />
      </>
    );
  }

  // Renderizado para tarjeta "Listos para Pickear"
  // NOTA: Esta variante ya no se usa, se usan DocumentConsolidatedCard y DocumentIndividualCard
  return (
    <>
      <MTSCard
        variant="elevated"
        padding="none"
        className={`transition-all duration-200 ${
          isSelected ? 'ring-2 ring-green-500 bg-green-50' : ''
        } ${
          hasPriority 
            ? 'border-orange-300 bg-orange-50 ring-2 ring-orange-100' 
            : 'border-gray-200'
        }`}
      >
        <div className="p-3 sm:p-4 flex flex-col gap-3">
          {/* BLOQUE 1: Header + ID */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <MTSCheckbox
                checked={isSelected}
                onChange={() => onCardSelection?.(item)}
              />
              <MTSBadge variant={getBadgeVariant()} size="small" rounded>
                {getPickingType()}
              </MTSBadge>
              <h3 className="text-base font-semibold" style={{ color: theme.palette.text.primary }}>
                {getFormattedId()}
              </h3>
              {hasPriority && (
                <MTSBadge variant="warning" size="small" rounded>
                  PRIORIDAD
                </MTSBadge>
              )}
            </div>
            {item.itemsConsolidados && item.itemsConsolidados.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenItemsModal();
                }}
                className="p-1 hover:bg-gray-100 rounded transition-colors cursor-pointer flex-shrink-0"
                title="Ver items"
                aria-label="Ver items del documento"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" style={{ color: theme.palette.text.secondary }}>
                  <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                  <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
                </svg>
              </button>
            )}
          </div>

          {/* BLOQUE 2: Metadata en chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {/* Chip: Cliente */}
            <div 
              className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
              style={{
                backgroundColor: '#f9fafb',
                borderColor: '#e5e7eb',
                color: theme.palette.text.primary
              }}
              title={`Cliente: ${item.clientes}`}
              aria-label={`Cliente: ${item.clientes}`}
            >
              <MTSIcon name="user" size="small" variant="solid" aria-hidden="true" />
              <span className="font-medium whitespace-nowrap truncate max-w-[120px]">
                {item.clientes}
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
              title={`Zona: ${item.zonas}`}
              aria-label={`Zona: ${item.zonas}`}
            >
              <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
              <span className="font-medium whitespace-nowrap truncate max-w-[100px]">
                {item.zonas}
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
              title={`Items: ${item.totalItems}`}
              aria-label={`Items: ${item.totalItems}`}
            >
              <MTSIcon name="package" size="small" variant="solid" aria-hidden="true" />
              <span className="font-medium whitespace-nowrap">
                {item.totalItems} items
              </span>
            </div>

            {/* Chip: Fecha */}
            <div 
              className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
              style={{
                backgroundColor: '#f9fafb',
                borderColor: '#e5e7eb',
                color: theme.palette.text.primary
              }}
              title={`Fecha: ${item.fecha}`}
              aria-label={`Fecha: ${item.fecha}`}
            >
              <MTSIcon name="calendar" size="small" variant="solid" aria-hidden="true" />
              <span className="font-medium whitespace-nowrap">
                {item.fecha}
              </span>
            </div>
          </div>
        </div>
      </MTSCard>

      <ItemsDetailModal
        isOpen={isItemsModalOpen}
        onClose={handleCloseItemsModal}
        item={item}
      />
    </>
  );
};

// Componente de tarjeta de loader genérico para mostrar mientras se cargan los datos
export const PickingCardLoader: React.FC = () => (
  <div className="w-full h-full bg-white rounded-lg shadow-sm border border-gray-200 animate-pulse">
    <div className="p-4 space-y-3">
      {/* Header con número y prioridad */}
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
      </div>

      {/* Botón de acción */}
      <div className="pt-2">
        <div className="h-8 bg-gray-200 rounded w-full"></div>
      </div>
    </div>
  </div>
);
