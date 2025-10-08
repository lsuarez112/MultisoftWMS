import React from 'react';
import { useTheme } from '@/theme/ThemeContext';
import { MTSCard, MTSBadge, MTSIcon } from '@/components';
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
    const { theme } = useTheme();
    const document = item as PackingDocument;

    return (
        <MTSCard 
            variant="elevated" 
            padding="none" 
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => onViewDetails(item)}
        >
            <div className="p-3 sm:p-4 flex flex-col gap-3">
                {/* BLOQUE 1: Header + ID + Badge Estado */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                        <MTSBadge variant="primary" size="small">
                            Packing
                        </MTSBadge>
                        <h3 className="text-base font-semibold truncate" style={{ color: theme.palette.text.primary }}>
                            {`${document.letter || ''}-${(document.prefix || '').padStart(4, '0')}-${document.number || ''}`}
                        </h3>
                    </div>
                    <button
                        className="p-1.5 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
                        onClick={(e) => {
                            e.stopPropagation();
                            onViewDetails(item);
                        }}
                        aria-label="Ver detalles"
                        title="Ver detalles"
                    >
                        <MTSIcon name="chevron-right" size="small" aria-hidden="true" />
                    </button>
                </div>

                {/* BLOQUE 2: Metadata en chips */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {/* Chip: Cliente */}
                    <div 
                        className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border col-span-2"
                        style={{
                            backgroundColor: '#f9fafb',
                            borderColor: '#e5e7eb',
                            color: theme.palette.text.primary
                        }}
                        title={`Cliente: ${document.client?.description || 'Sin cliente'}`}
                        aria-label={`Cliente: ${document.client?.description || 'Sin cliente'}`}
                    >
                        <MTSIcon name="user" size="small" variant="solid" aria-hidden="true" />
                        <span className="font-medium whitespace-nowrap truncate">
                            {document.client?.description || 'Sin cliente'}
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
                        title={`Items: ${document.items?.length || 0}`}
                        aria-label={`Cantidad de items: ${document.items?.length || 0}`}
                    >
                        <MTSIcon name="package" size="small" variant="solid" aria-hidden="true" />
                        <span className="font-medium whitespace-nowrap">
                            {document.items?.length || 0}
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
                        title={`Fecha: ${document.dates?.document || ''}`}
                        aria-label={`Fecha del documento: ${document.dates?.document || ''}`}
                    >
                        <MTSIcon name="calendar" size="small" variant="solid" aria-hidden="true" />
                        <span className="font-medium whitespace-nowrap text-[10px]">
                            {document.dates?.document || 'N/A'}
                        </span>
                    </div>
                </div>
            </div>
        </MTSCard>
    );
};