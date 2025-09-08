import React, { useState } from 'react';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSCardHeader,
  MTSCardContent,
  MTSCardActions,
  MTSButton,
  MTSBadge,
  MTSCheckbox,
  MTSIcon
} from '@/components';
import type { PickingConsolidado, DocumentConsolidado } from '@/modules/picking/api/picking.api';
import { ItemsDetailModal } from './ItemsDetailModal';

interface PickingCardProps {
  item: PickingConsolidado | DocumentConsolidado;
  variant: 'enPickeo' | 'listos';
  isExpanded?: boolean;
  isSelected?: boolean;
  onCardClick?: (item: PickingConsolidado | DocumentConsolidado) => void;
  onCardSelection?: (item: PickingConsolidado | DocumentConsolidado) => void;
  onCardExpansion?: (item: PickingConsolidado | DocumentConsolidado) => void;
}

export const PickingCard: React.FC<PickingCardProps> = ({
  item,
  variant,
  isExpanded = false,
  isSelected = false,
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
      return item.consolidatedId;
    }
  };

  // Función para obtener el tipo de picking
  const getPickingType = () => {
    if ('tipo' in item) {
      return item.tipo;
    }
    return 'Documento Consolidado';
  };

  // Renderizado para tarjeta "En Pickeo"
  if (variant === 'enPickeo') {
    return (
      <>
        <MTSCard
          variant="elevated"
          padding="medium"
          className={`transition-all duration-200 ${isExpanded ? 'ring-2 ring-blue-500' : ''} hover:shadow-lg`}
        >
          <MTSCardHeader>
            <div className="flex justify-between items-center">
              <MTSBadge variant="primary" size="small">
                {getPickingType()}
              </MTSBadge>
              <h3 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
                {getFormattedId()}
              </h3>
            </div>
            <div className="mt-1">
              <p className="text-sm font-bold" style={{ color: theme.palette.text.primary }}>
                {item.pedidos}
              </p>
            </div>
          </MTSCardHeader>

          <MTSCardContent>
            <div className="space-y-1">
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Clientes:</strong> {item.clientes}
              </p>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Zonas:</strong> {item.zonas}
              </p>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Depósitos:</strong> {item.depositos}
              </p>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Ubicaciones:</strong> {item.ubicaciones}
              </p>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Fecha:</strong> {item.fecha}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                  <strong>Total Items:</strong> {item.totalItems}
                </p>
                {item.itemsConsolidados && item.itemsConsolidados.length > 0 && (
                  <button
                    onClick={handleOpenItemsModal}
                    className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                    title="Ver detalle de items"
                    style={{ color: theme.palette.primary.main }}
                  >
                    <MTSIcon name="info" size="small" />
                  </button>
                )}
              </div>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Estado:</strong> {item.estado}
              </p>
            </div>
          </MTSCardContent>

          <MTSCardActions>
            <MTSButton
              variant="ghost"
              size="small"
              onClick={() => onCardClick?.(item)}
              fullWidth
            >
              Ver Detalles
            </MTSButton>
          </MTSCardActions>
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
  return (
    <>
      <MTSCard
        variant="elevated"
        padding="medium"
        className={`transition-all duration-200 ${isSelected ? 'ring-2 ring-green-500 bg-green-50' : ''}`}
      >
        <MTSCardHeader>
          <div className="flex justify-between items-center">
            <MTSBadge variant="success" size="small">
              {getPickingType()}
            </MTSBadge>
            <h3 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
              {getFormattedId()}
            </h3>
          </div>
          <div className="mt-1">
            <p className="text-sm font-bold" style={{ color: theme.palette.text.primary }}>
              {item.pedidos}
            </p>
          </div>
        </MTSCardHeader>

        <MTSCardContent>
          <div className="space-y-1">
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Clientes:</strong> {item.clientes}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Zonas:</strong> {item.zonas}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Depósitos:</strong> {item.depositos}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Ubicaciones:</strong> {item.ubicaciones}
            </p>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Fecha:</strong> {item.fecha}
            </p>
            <div className="flex items-center justify-between">
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Total Items:</strong> {item.totalItems}
              </p>
                             {item.itemsConsolidados && item.itemsConsolidados.length > 0 && (
                <button
                  onClick={handleOpenItemsModal}
                  className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                  title="Ver detalle de items"
                  style={{ color: theme.palette.primary.main }}
                >
                  <MTSIcon name="info" size="small" />
                </button>
              )}
            </div>
            <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
              <strong>Estado:</strong> {item.estado}
            </p>
          </div>
        </MTSCardContent>

        <MTSCardActions>
          <div className="flex justify-center w-full">
            <MTSCheckbox
              checked={isSelected}
              onChange={() => onCardSelection?.(item)}
              label="Seleccionar para procesar"
              className="justify-center text-sm"
            />
          </div>
        </MTSCardActions>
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
