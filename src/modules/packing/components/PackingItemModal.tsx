import React, { useState, useEffect } from 'react';
import {
    MTSCard,
    MTSCardContent,
    MTSButton,
    MTSInput,
    MTSIcon,
    MTSScanner
} from '@/components';
import { useNotification } from '@/components/ui/MTSNotification';
import type { PackingItem } from '../api/packing.api';

interface PackingItemModalProps {
    item: PackingItem;
    isOpen: boolean;
    onClose: () => void;
    onSave: (assembledQuantity: number) => void;
}

export const PackingItemModal: React.FC<PackingItemModalProps> = ({
    item,
    isOpen,
    onClose,
    onSave
}) => {
    const { showNotification } = useNotification();

    // Estados del modal
    const [assembledQuantity, setAssembledQuantity] = useState<string>(item.packed?.toString() || '');
    
    // Estados para el escáner
    const [showScanner, setShowScanner] = useState(false);

    // Actualizar cantidad cuando cambie el item
    useEffect(() => {
        setAssembledQuantity(item.packed?.toString() || '');
    }, [item]);


    // Función para manejar el guardado
    const handleSave = () => {
        const quantity = parseInt(assembledQuantity);
        if (!quantity || quantity <= 0) {
            showNotification('Ingrese una cantidad válida', 'error');
            return;
        }
        if (quantity > item.quantity) {
            showNotification('La cantidad no puede ser mayor a la solicitada', 'error');
            return;
        }

        onSave(quantity);
        onClose();
    };

    // Función para manejar entrada con instrumento externo
    const handleExternalInput = () => {
        showNotification('Función de entrada con instrumento externo (ej: balanza) - Por implementar', 'info');
    };

    // Función para manejar el toggle del escáner
    const handleScannerToggle = () => {
        setShowScanner(!showScanner);
    };

    // Función para manejar el código escaneado
    const handleScannedCode = (code: string) => {
        // Validar si el código escaneado coincide con el código del artículo
        if (code === item.code || code === item.alternativeCode) {
            // Código correcto - incrementar cantidad en 1
            const currentQuantity = parseInt(assembledQuantity) || 0;
            const newQuantity = Math.min(currentQuantity + 1, item.quantity);
            setAssembledQuantity(newQuantity.toString());
            setShowScanner(false);
            showNotification(`Cantidad incrementada a ${newQuantity}`, 'success');
        } else {
            // Código incorrecto
            showNotification('❌ Código Incorrecto', 'error');
            // No cerrar el escáner para permitir otro intento
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        >
            <MTSCard className="w-full max-w-md">
                <MTSCardContent className="p-6">
                    {/* Header del Modal */}
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex-1">
                            <h2 className="text-lg font-semibold text-gray-900 mb-2">
                                Modal de Artículo
                            </h2>
                            <div className="flex gap-4 text-sm">
                                <span className="font-medium text-gray-700">
                                    Descripción Producto: <span className="font-normal">{item.description}</span>
                                </span>
                                <span className="font-medium text-gray-700">
                                    SKU: <span className="font-normal">{item.code}</span>
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                        >
                            <MTSIcon name="close" className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Información del Producto */}
                    <div className="mb-6">
                        {item.observation && (
                            <p className="text-sm text-gray-600 mb-4 italic">
                                (Observación del item: {item.observation})
                            </p>
                        )}

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="font-medium text-gray-700">Cant. Solicitada:</span>
                                <span className="ml-2 font-semibold text-blue-600">{item.quantity}</span>
                            </div>
                            <div>
                                <span className="font-medium text-gray-700">Cant. Pendiente:</span>
                                <span className="ml-2 font-semibold text-orange-600">{item.quantity - item.packed}</span>
                            </div>
                        </div>

                        {/* Ubicación de Picking - Solo informativa */}
                        {item.pickingLocation && (
                            <div className="mt-4 p-2 bg-gray-50 border border-gray-200 rounded">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-gray-600">
                                        Ubicación de Picking:
                                    </span>
                                    <span className="text-xs text-gray-700">
                                        {item.pickingLocation}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sección de Cantidad */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Cantidad armada
                        </label>
                        <div className="flex items-center gap-2">
                             <MTSInput
                                 type="number"
                                 value={assembledQuantity}
                                 onChange={(e) => setAssembledQuantity(e.target.value)}
                                 placeholder="0"
                                 size="small"
                                 fullWidth
                                 className="flex-1"
                             />
                            <MTSButton
                                variant="outline"
                                size="small"
                                onClick={() => {
                                    const current = parseInt(assembledQuantity) || 0;
                                    if (current < item.quantity) {
                                        setAssembledQuantity((current + 1).toString());
                                    }
                                }}
                                disabled={parseInt(assembledQuantity) >= item.quantity}
                                className="px-3"
                            >
                                +
                            </MTSButton>
                            <MTSButton
                                variant="outline"
                                size="small"
                                onClick={() => {
                                    const current = parseInt(assembledQuantity) || 0;
                                    if (current > 0) {
                                        setAssembledQuantity((current - 1).toString());
                                    }
                                }}
                                disabled={!assembledQuantity || parseInt(assembledQuantity) <= 0}
                                className="px-3"
                            >
                                -
                            </MTSButton>
                            <MTSButton
                                variant="outline"
                                size="small"
                                onClick={handleScannerToggle}
                                disabled={parseInt(assembledQuantity) >= item.quantity}
                                className="px-3"
                            >
                                <MTSIcon name="qr-code-scan" size="small" />
                            </MTSButton>
                             <MTSButton
                                 variant="outline"
                                 size="small"
                                 onClick={handleExternalInput}
                                 className="px-3"
                                 disabled
                             >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                    <path fillRule="evenodd" d="M5.478 5.559A1.5 1.5 0 0 1 6.912 4.5H9A.75.75 0 0 0 9 3H6.912a3 3 0 0 0-2.868 2.118l-2.411 7.838a3 3 0 0 0-.133.882V18a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3v-4.162c0-.299-.045-.596-.133-.882l-2.412-7.838A3 3 0 0 0 17.088 3H15a.75.75 0 0 0 0 1.5h2.088a1.5 1.5 0 0 1 1.434 1.059l2.213 7.191H17.89a3 3 0 0 0-2.684 1.658l-.256.513a1.5 1.5 0 0 1-1.342.829h-3.218a1.5 1.5 0 0 1-1.342-.83l-.256-.512a3 3 0 0 0-2.684-1.658H3.265l2.213-7.191Z" clipRule="evenodd" />
                                    <path fillRule="evenodd" d="M12 2.25a.75.75 0 0 1 .75.75v6.44l1.72-1.72a.75.75 0 1 1 1.06 1.06l-3 3a.75.75 0 0 1-1.06 0l-3-3a.75.75 0 0 1 1.06-1.06l1.72 1.72V3a.75.75 0 0 1 .75-.75Z" clipRule="evenodd" />
                                </svg>
                            </MTSButton>
                        </div>
                    </div>



                    {/* Botones de Acción */}
                    <div className="flex gap-3">
                        <MTSButton
                            variant="outline"
                            onClick={onClose}
                            className="flex-1"
                        >
                            Cancelar
                        </MTSButton>
                        <MTSButton
                            variant="primary"
                            onClick={handleSave}
                            className="flex-1"
                        >
                            Guardar
                        </MTSButton>
                    </div>
                </MTSCardContent>
            </MTSCard>
            
            {/* Escáner */}
            <MTSScanner
                isOpen={showScanner}
                onClose={handleScannerToggle}
                onScan={handleScannedCode}
                mode="barcode"
                message="Escaneando código del artículo"
            />
        </div>
    );
};
