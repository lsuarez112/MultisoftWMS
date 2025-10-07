import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSCard,
  MTSCardHeader,
  MTSCardContent,
  MTSCardActions,
  MTSButton,
  MTSBadge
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

  return (
    <MTSCard
      variant="elevated"
      padding="medium"
      className="transition-all duration-200 hover:shadow-lg"
    >
      <MTSCardHeader>
        <div className="flex justify-between items-center">
          <MTSBadge variant="primary" size="small">
            {getItemType()}
          </MTSBadge>
          <h3 className="text-lg font-bold" style={{ color: theme.palette.text.primary }}>
            {getFormattedId()}
          </h3>
        </div>
      </MTSCardHeader>

      <MTSCardContent>
        <div className="space-y-2">
          {getItemType() === 'Picking' ? (
            <>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Usuario Pickeo:</strong> {getUserFullName()}
              </p>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Fecha Pickeo:</strong> {formatDateTime((item as PickingControlItem).pickingDate, (item as PickingControlItem).pickingTime)}
              </p>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Fecha Fin Pickeo:</strong> {formatDateTime((item as PickingControlItem).pickingEndDate, (item as PickingControlItem).pickingEndTime)}
              </p>
            </>
          ) : (
            <>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Tipo:</strong> {(item as PickingControlDocumentItem).docType}
              </p>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Zona:</strong> {(item as PickingControlDocumentItem).zone}
              </p>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Estado:</strong> {(item as PickingControlDocumentItem).status}
              </p>
              <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                <strong>Items:</strong> {(item as PickingControlDocumentItem).items?.length || 0}
              </p>
            </>
          )}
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
