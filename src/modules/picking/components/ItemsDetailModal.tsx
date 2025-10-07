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

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!item.itemsConsolidados || item.itemsConsolidados.length === 0) {
    return (
      <div 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 50
        }}
        onClick={handleBackdropClick}
      >
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '24px',
          maxWidth: '448px',
          width: '100%',
          margin: '0 16px'
        }}>
          <h2 style={{ 
            fontSize: '18px', 
            fontWeight: '600', 
            marginBottom: '16px',
            color: theme.palette.text.primary 
          }}>
            Detalle de Items
          </h2>
          <p style={{ 
            textAlign: 'center', 
            padding: '32px 0',
            color: theme.palette.text.secondary 
          }}>
            No hay items consolidados para mostrar
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <MTSButton variant="ghost" onClick={onClose}>
              Cerrar
            </MTSButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
        padding: '16px'
      }}
      onClick={handleBackdropClick}
    >
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        maxWidth: '896px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div style={{
          padding: '24px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%'
          }}>
            <h2 style={{ 
              fontSize: '18px', 
              fontWeight: '600',
              color: theme.palette.text.primary 
            }}>
              Detalle de Items Consolidados
            </h2>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ 
                fontSize: '14px',
                color: theme.palette.text.secondary 
              }}>
                Total: {item.totalItems} items
              </span>
            </div>
          </div>
        </div>
        
        <div style={{ padding: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {item.itemsConsolidados.map((itemDetail, index) => (
              <div 
                key={`${itemDetail.code}-${index}`}
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '16px'
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '8px'
                }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ 
                      fontWeight: '600', 
                      fontSize: '16px',
                      color: theme.palette.text.primary 
                    }}>
                      {itemDetail.code}
                    </h3>
                    <p style={{ 
                      fontSize: '14px',
                      color: theme.palette.text.secondary 
                    }}>
                      {itemDetail.description}
                    </p>
                  </div>
                  <div style={{
                    textAlign: 'right',
                    marginLeft: '16px'
                  }}>
                    <span style={{ 
                      fontSize: '18px', 
                      fontWeight: 'bold',
                      color: theme.palette.primary.main 
                    }}>
                      {itemDetail.quantity}
                    </span>
                    <p style={{ 
                      fontSize: '12px',
                      color: theme.palette.text.secondary 
                    }}>
                      unidades
                    </p>
                  </div>
                </div>
                
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '16px',
                  fontSize: '14px'
                }}>
                  <div>
                    <span style={{ 
                      fontWeight: '500',
                      color: theme.palette.text.primary 
                    }}>
                      Depósito principal:
                    </span>
                    <p style={{ color: theme.palette.text.secondary }}>
                      {itemDetail.deposit}
                    </p>
                  </div>
                  <div>
                    <span style={{ 
                      fontWeight: '500',
                      color: theme.palette.text.primary 
                    }}>
                      Ubicación principal:
                    </span>
                    <p style={{ color: theme.palette.text.secondary }}>
                      {itemDetail.location}
                    </p>
                  </div>
                  {itemDetail.alternativeCode && (
                    <div>
                      <span style={{ 
                        fontWeight: '500',
                        color: theme.palette.text.primary 
                      }}>
                        Código alternativo:
                      </span>
                      <p style={{ color: theme.palette.text.secondary }}>
                        {itemDetail.alternativeCode}
                      </p>
                    </div>
                  )}
                  {itemDetail.brand && (
                    <div>
                      <span style={{ 
                        fontWeight: '500',
                        color: theme.palette.text.primary 
                      }}>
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
