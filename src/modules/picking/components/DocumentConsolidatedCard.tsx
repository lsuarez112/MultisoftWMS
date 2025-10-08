import React, { useState } from 'react';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSBadge,
  MTSCheckbox,
  MTSIcon
} from '@/components';
import { ItemsDetailModal } from './ItemsDetailModal';
import type { DocumentConsolidado } from '@/modules/picking/api/picking.api';

interface DocumentConsolidatedCardProps {
  item: DocumentConsolidado;
  isSelected: boolean;
  hasPriority: boolean;
  onCardSelection: (item: DocumentConsolidado) => void;
}

export const DocumentConsolidatedCard: React.FC<DocumentConsolidatedCardProps> = ({
  item,
  isSelected,
  hasPriority,
  onCardSelection
}) => {
  const { theme } = useTheme();
  const [isItemsModalOpen, setIsItemsModalOpen] = useState(false);

  const handleOpenItemsModal = () => {
    setIsItemsModalOpen(true);
  };

  const handleCloseItemsModal = () => {
    setIsItemsModalOpen(false);
  };

  const getFormattedId = () => {
    return item.consolidatedId;
  };

  const getBadgeVariant = () => {
    if (item.documentos && item.documentos.length > 1) {
      return 'success'; // Documento consolidado
    }
    return 'info'; // Documento individual
  };

  const getPickingType = () => {
    if (item.documentos && item.documentos.length > 1) {
      return 'Documento Consolidado';
    }
    return 'Documento';
  };

  return (
    <MTSCard
      variant="elevated"
      padding="none"
      className={`transition-all duration-200 ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      } ${
        hasPriority
          ? 'border-orange-300 bg-orange-50 ring-2 ring-orange-100'
          : 'border-gray-200'
      } hover:shadow-lg`}
    >
      <div className="p-3 sm:p-4 flex flex-col gap-3">
        {/* BLOQUE 1: Header + ID */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <MTSBadge variant={getBadgeVariant()} size="small" rounded>
              {item.documentos && item.documentos.length > 1 ? 'Consolidado' : 'Doc'}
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
          <button
            onClick={handleOpenItemsModal}
            className="p-1 hover:bg-gray-100 rounded transition-colors cursor-pointer flex-shrink-0"
            title="Ver items"
            aria-label="Ver items del documento consolidado"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" style={{ color: theme.palette.text.secondary }}>
              <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
              <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* BLOQUE 2: Metadata en chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Chip: Clientes */}
          <div 
            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
            style={{
              backgroundColor: '#f9fafb',
              borderColor: '#e5e7eb',
              color: theme.palette.text.primary
            }}
            title={`Clientes: ${item.clientes}`}
            aria-label={`Clientes: ${item.clientes}`}
          >
            <MTSIcon name="user" size="small" variant="solid" aria-hidden="true" />
            <span className="font-medium whitespace-nowrap truncate max-w-[120px]">
              {item.clientes}
            </span>
          </div>

          {/* Chip: Zonas */}
          <div 
            className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
            style={{
              backgroundColor: '#f9fafb',
              borderColor: '#e5e7eb',
              color: theme.palette.text.primary
            }}
            title={`Zonas: ${item.zonas}`}
            aria-label={`Zonas: ${item.zonas}`}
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

          {/* Chip: Checkbox */}
          <div className="flex items-center justify-end">
            <MTSCheckbox
              checked={isSelected}
              onChange={() => onCardSelection(item)}
            />
          </div>
        </div>
      </div>

      <ItemsDetailModal
        isOpen={isItemsModalOpen}
        onClose={handleCloseItemsModal}
        item={item}
      />
    </MTSCard>
  );
};
