import React from 'react';
import { MTSCard, MTSCardContent, MTSButton, MTSBadge, MTSIcon } from '@/components';
import type { PackingDocument, PackingClient } from '../api/packing.api';

interface PackingCardProps {
    item: PackingDocument | PackingClient;
    viewMode: 'documentos' | 'clientes';
    onViewDetails: (item: PackingDocument | PackingClient) => void;
}

export const PackingCard: React.FC<PackingCardProps> = ({
    item,
    viewMode,
    onViewDetails
}) => {

    return (
        <MTSCard className="hover:shadow-md transition-shadow h-full">
            <MTSCardContent className="p-4 h-full flex flex-col">
                {/* Contenido principal - Número del documento */}
                <div>
                    <h3 className="font-bold text-xl text-blue-800">
                        {viewMode === 'documentos'
                            ? `${(item as PackingDocument).letter || ''}-${((item as PackingDocument).prefix || '').padStart(4, '0')}-${(item as PackingDocument).number || ''}`
                            : (item as PackingClient).description
                        }
                    </h3>
                </div>

                {/* Contenido del cliente - Con grow para ocupar espacio disponible */}
                <div className="flex-1 space-y-3">
                    {/* Nombre de empresa - Secundario */}
                    <div>
                        {viewMode === 'documentos' ? (
                            <div className="flex items-center gap-2">
                                {(item as PackingDocument).client && (
                                    <MTSBadge variant="primary" size="small">
                                        {(item as PackingDocument).client.id}
                                    </MTSBadge>
                                )}
                                <p className="text-sm text-gray-800">
                                    {(item as PackingDocument).client?.description || 'Sin cliente'}
                                </p>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-600">
                                ID: {(item as PackingClient).id}
                            </p>
                        )}
                    </div>

                    {/* Items y Fecha - Dos columnas */}
                    {viewMode === 'documentos' && (
                        <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                            <div>
                                <span className="font-medium">Items:</span>
                                <p className="mt-1">{(item as PackingDocument).items?.length || 0}</p>
                            </div>
                            <div>
                                <span className="font-medium">Fecha:</span>
                                <p className="mt-1">
                                    {(item as PackingDocument).dates?.document || ''} {(item as PackingDocument).dates?.time || ''}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Botón para abrir detalles - Siempre en la parte inferior */}
                <div className="pt-2">
                    <MTSButton
                        variant="secondary"
                        size="small"
                        fullWidth
                        onClick={() => onViewDetails(item)}
                    >
                        <MTSIcon name="eye" className="mr-2" />
                        Ver Detalles
                    </MTSButton>
                </div>
            </MTSCardContent>
        </MTSCard>
    );
};