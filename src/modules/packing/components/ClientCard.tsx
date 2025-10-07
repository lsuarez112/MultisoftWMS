import React, { useState } from 'react';
import { MTSCard, MTSCardContent, MTSButton, MTSBadge, MTSIcon } from '@/components';
import type { PackingClient, PackingDocument } from '../api/packing.api';

interface ClientCardProps {
    client: PackingClient;
    documents: PackingDocument[];
    onDocumentClick: (document: PackingDocument) => void;
}

export const ClientCard: React.FC<ClientCardProps> = ({
    client,
    documents,
    onDocumentClick
}) => {
    const [isExpanded, setIsExpanded] = useState(false);

    // Información básica del cliente
    const safeDocuments = documents || [];
    const totalDocuments = safeDocuments.length;

    const handleToggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    const handleDocumentClick = (document: PackingDocument) => {
        onDocumentClick(document);
    };

    return (
        <MTSCard className="hover:shadow-md transition-shadow">
            <MTSCardContent className="p-4">
                {/* Header del cliente */}
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3">
                    <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-1">
                            <h3 className="font-semibold text-lg text-blue-800">
                                {client.description}
                            </h3>
                            <MTSBadge variant="primary" size="small">
                                {client.id}
                            </MTSBadge>
                            <span className="text-sm text-gray-600">
                                {totalDocuments} documento{totalDocuments !== 1 ? 's' : ''}
                            </span>
                        </div>
                    </div>

                    {/* Botón para ver documentos */}
                    <MTSButton
                        variant="secondary"
                        size="small"
                        onClick={handleToggleExpanded}
                        className="w-full md:w-auto"
                    >
                        <MTSIcon 
                            name={isExpanded ? "chevron-up" : "chevron-down"} 
                            className="mr-1" 
                        />
                        {isExpanded ? 'Ocultar' : 'Ver'} Documentos
                    </MTSButton>
                </div>

                {/* Lista de documentos (expandible) */}
                {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                        <h4 className="text-sm font-medium text-gray-700 mb-3">
                            Documentos del Cliente ({safeDocuments.length})
                        </h4>
                        
                        {safeDocuments.length === 0 ? (
                            <p className="text-sm text-gray-500 italic">
                                No hay documentos para este cliente
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {safeDocuments.map((document) => (
                                    <div
                                        key={document.id}
                                        className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                                        onClick={() => handleDocumentClick(document)}
                                    >
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className="font-medium text-blue-800">
                                                    {document.letter}-{document.prefix.padStart(4, '0')}-{document.number}
                                                </span>
                                                <MTSBadge 
                                                    variant={
                                                        document.status === 'FINALIZADO' ? 'success' :
                                                        document.status === 'ARMANDO' ? 'warning' : 'secondary'
                                                    }
                                                    size="small"
                                                >
                                                    {document.status}
                                                </MTSBadge>
                                            </div>
                                            <div className="text-xs text-gray-600">
                                                <span>Items: {document.items.length}</span>
                                                <span className="mx-2">•</span>
                                                <span>Fecha: {document.dates.document}</span>
                                                {document.zone && (
                                                    <>
                                                        <span className="mx-2">•</span>
                                                        <span>Zona: {document.zone}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <MTSIcon name="chevron-right" className="text-gray-400" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </MTSCardContent>
        </MTSCard>
    );
};
