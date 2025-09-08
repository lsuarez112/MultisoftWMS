import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import {
  MTSButton,
  MTSIcon
} from '@/components';
import type { PickingConsolidado, DocumentConsolidado } from '@/modules/picking/api/picking.api';

interface ItemsDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: PickingConsolidado | DocumentConsolidado;
}

export const ItemsDetailModal: React.FC<ItemsDetailModalProps> = ({
  isOpen,
  onClose,
  item
}) => {
  const { theme } = useTheme();

  if (!isOpen) return null;

  if (!item.itemsConsolidados || item.itemsConsolidados.length === 0) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <h2 className="text-lg font-semibold mb-4" style={{ color: theme.palette.text.primary }}>
            Detalle de Items
          </h2>
          <p className="text-center py-8" style={{ color: theme.palette.text.secondary }}>
            No hay items consolidados para mostrar
          </p>
          <div className="flex justify-end">
            <MTSButton variant="ghost" onClick={onClose}>
              Cerrar
            </MTSButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between w-full">
            <h2 className="text-lg font-semibold" style={{ color: theme.palette.text.primary }}>
              Detalle de Items Consolidados
            </h2>
            <div className="flex items-center space-x-2">
              <span className="text-sm" style={{ color: theme.palette.text.secondary }}>
                Total: {item.totalItems} items
              </span>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            {item.itemsConsolidados.map((itemDetail, index) => (
              <div 
                key={`${itemDetail.code}-${index}`}
                className="border rounded-lg p-4 border-gray-200"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-base" style={{ color: theme.palette.text.primary }}>
                      {itemDetail.code}
                    </h3>
                    <p className="text-sm" style={{ color: theme.palette.text.secondary }}>
                      {itemDetail.description}
                    </p>
                  </div>
                  <div className="text-right ml-4">
                    <span className="text-lg font-bold" style={{ color: theme.palette.primary.main }}>
                      {itemDetail.quantity}
                    </span>
                    <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                      unidades
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium" style={{ color: theme.palette.text.primary }}>
                      Depósito principal:
                    </span>
                    <p style={{ color: theme.palette.text.secondary }}>
                      {itemDetail.deposit}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium" style={{ color: theme.palette.text.primary }}>
                      Ubicación principal:
                    </span>
                    <p style={{ color: theme.palette.text.secondary }}>
                      {itemDetail.location}
                    </p>
                  </div>
                  {itemDetail.alternativeCode && (
                    <div>
                      <span className="font-medium" style={{ color: theme.palette.text.primary }}>
                        Código alternativo:
                      </span>
                      <p style={{ color: theme.palette.text.secondary }}>
                        {itemDetail.alternativeCode}
                      </p>
                    </div>
                  )}
                  {itemDetail.brand && (
                    <div>
                      <span className="font-medium" style={{ color: theme.palette.text.primary }}>
                        Marca:
                      </span>
                      <p style={{ color: theme.palette.text.secondary }}>
                        {itemDetail.brand}
                      </p>
                    </div>
                  )}
                </div>
                
                {(itemDetail.depositos.length > 1 || itemDetail.ubicaciones.length > 1) && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {itemDetail.depositos.length > 1 && (
                        <div>
                          <span className="font-medium" style={{ color: theme.palette.text.primary }}>
                            Todos los depósitos:
                          </span>
                          <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                            {itemDetail.depositos.join(', ')}
                          </p>
                        </div>
                      )}
                      {itemDetail.ubicaciones.length > 1 && (
                        <div>
                          <span className="font-medium" style={{ color: theme.palette.text.primary }}>
                            Todas las ubicaciones:
                          </span>
                          <p className="text-xs" style={{ color: theme.palette.text.secondary }}>
                            {itemDetail.ubicaciones.join(', ')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="p-6 border-t border-gray-200 flex justify-end">
          <MTSButton variant="ghost" onClick={onClose}>
            Cerrar
          </MTSButton>
        </div>
      </div>
    </div>
  );
};
