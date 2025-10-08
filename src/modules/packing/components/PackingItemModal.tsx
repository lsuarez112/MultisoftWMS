import React, { useState, useEffect } from 'react';
import { useTheme } from '@/theme/ThemeContext';
import {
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
    const { theme } = useTheme();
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
        <>
            {/* Modal Principal */}
            <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}>
                {/* Contenedor de la modal con bordes redondeados y sombra */}
                <div 
                    className="bg-white rounded-lg w-full max-w-lg flex flex-col shadow-2xl"
                    style={{ 
                        maxHeight: '90vh',
                        scrollbarGutter: 'stable'
                    }}
                >
                    {/* HEADER FIJO */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 flex-shrink-0">
                        <div className="min-w-0 flex-1">
                            <h2 className="text-base font-semibold leading-tight" style={{ color: theme.palette.text.primary }}>
                                Armar Item
                            </h2>
                            <p className="text-xs leading-tight" style={{ color: theme.palette.text.secondary }}>
                                {new Date().toLocaleString('es-ES')}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-500 hover:text-gray-700 transition-colors p-1 flex-shrink-0 ml-2 cursor-pointer"
                            aria-label="Cerrar modal"
                        >
                            <MTSIcon name="close" size="small" />
                        </button>
                    </div>

                    {/* BODY CON SCROLL */}
                    <div 
                        className="flex-1 overflow-y-auto px-4 py-4"
                        style={{ 
                            scrollbarGutter: 'stable'
                        }}
                    >
                        {/* Info del ítem: Código + Descripción */}
                        <div className="mb-4">
                            <div className="flex items-baseline gap-2 mb-2">
                                <h3 className="font-semibold text-base whitespace-nowrap" style={{ color: theme.palette.text.primary }}>
                                    {item.code}
                                </h3>
                                <p 
                                    className="text-sm truncate flex-1" 
                                    style={{ color: theme.palette.text.secondary }}
                                    title={item.description}
                                >
                                    {item.description}
                                </p>
                            </div>

                            {/* Badges tipo chip (información del item) */}
                            <div className="grid grid-cols-2 gap-2">
                                {/* Chip: Cantidad Solicitada */}
                                <div 
                                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                                    style={{
                                        backgroundColor: '#f9fafb',
                                        borderColor: '#e5e7eb',
                                        color: theme.palette.text.primary
                                    }}
                                    title={`Cantidad Solicitada: ${item.quantity}`}
                                    aria-label={`Cantidad solicitada: ${item.quantity}`}
                                >
                                    <MTSIcon name="package" size="small" variant="solid" aria-hidden="true" />
                                    <span className="font-medium whitespace-nowrap">
                                        Solic: {item.quantity}
                                    </span>
                                </div>

                                {/* Chip: Cantidad Pendiente */}
                                <div 
                                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                                    style={{
                                        backgroundColor: '#f9fafb',
                                        borderColor: '#e5e7eb',
                                        color: theme.palette.text.primary
                                    }}
                                    title={`Cantidad Pendiente: ${item.quantity - item.packed}`}
                                    aria-label={`Cantidad pendiente: ${item.quantity - item.packed}`}
                                >
                                    <MTSIcon name="info" size="small" variant="solid" aria-hidden="true" />
                                    <span className="font-medium whitespace-nowrap">
                                        Pend: {item.quantity - item.packed}
                                    </span>
                                </div>

                                {/* Chip: Ubicación */}
                                <div 
                                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                                    style={{
                                        backgroundColor: '#f9fafb',
                                        borderColor: '#e5e7eb',
                                        color: theme.palette.text.primary
                                    }}
                                    title={`Ubicación: ${item.location}`}
                                    aria-label={`Ubicación: ${item.location}`}
                                >
                                    <MTSIcon name="map-pin" size="small" variant="solid" aria-hidden="true" />
                                    <span className="font-medium whitespace-nowrap truncate">
                                        {item.location}
                                    </span>
                                </div>

                                {/* Chip: Depósito */}
                                <div 
                                    className="chip-metadata flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border"
                                    style={{
                                        backgroundColor: '#f9fafb',
                                        borderColor: '#e5e7eb',
                                        color: theme.palette.text.primary
                                    }}
                                    title={`Depósito: ${item.deposit}`}
                                    aria-label={`Depósito: ${item.deposit}`}
                                >
                                    <MTSIcon name="building" size="small" variant="solid" aria-hidden="true" />
                                    <span className="font-medium whitespace-nowrap">
                                        {item.deposit}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Observación del item (si existe) */}
                        {item.observation && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2.5 mb-4">
                                <p className="text-xs font-medium text-yellow-800 mb-1">
                                    💬 Observación:
                                </p>
                                <p className="text-xs text-yellow-700">
                                    {item.observation}
                                </p>
                            </div>
                        )}

                        {/* Ubicación de Picking (si existe) */}
                        {item.pickingLocation && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="text-blue-600">
                                        <MTSIcon name="map-pin" size="small" />
                                    </div>
                                    <span className="text-xs font-medium text-blue-800">
                                        Ubicación de Picking:
                                    </span>
                                    <span className="text-xs text-blue-700 font-semibold">
                                        {item.pickingLocation}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Sección de Cantidad Armada */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium" style={{ color: theme.palette.text.primary }}>
                                Cantidad Armada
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
                    </div>

                    {/* FOOTER STICKY */}
                    <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-gray-200 flex-shrink-0 bg-white rounded-b-lg">
                        <MTSButton
                            variant="outline"
                            size="small"
                            onClick={onClose}
                        >
                            Cancelar
                        </MTSButton>
                        <MTSButton
                            variant="primary"
                            size="small"
                            onClick={handleSave}
                            disabled={!assembledQuantity || parseInt(assembledQuantity) <= 0}
                        >
                            Guardar
                        </MTSButton>
                    </div>
                </div>
            </div>

            {/* Escáner (sibling del modal, no nested) */}
            <MTSScanner
                isOpen={showScanner}
                onClose={handleScannerToggle}
                onScan={handleScannedCode}
                mode="barcode"
                message="Escaneando código del artículo"
            />
        </>
    );
};
