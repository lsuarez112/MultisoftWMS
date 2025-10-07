import React from 'react';
import BarcodeScanner from 'react-qr-barcode-scanner';
import { MTSIcon } from '../MTSIcon';

interface MTSScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (scannedText: string) => void;
  mode?: 'barcode' | 'qr';
  message?: string;
}

export const MTSScanner: React.FC<MTSScannerProps> = ({
  isOpen,
  onClose,
  onScan,
  mode = 'barcode',
  message
}) => {
  if (!isOpen) return null;

  const handleScan = (err: any, result: any) => {
    if (result) {
      const scannedText = result.text;
      console.log('Código escaneado:', scannedText);
      onScan(scannedText);
    } else if (err) {
      console.error('Error al escanear:', err);
    }
  };

  const getMessage = () => {
    if (message) return message;
    return mode === 'barcode' ? 'Escaneando Código de Barras' : 'Escaneando QR Code';
  };

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden">
      {/* Botón de cerrar en la esquina superior izquierda */}
      <button
        onClick={onClose}
        className="absolute top-4 left-4 z-20 w-12 h-12 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center transition-colors duration-200 shadow-lg"
        aria-label="Cerrar escáner"
      >
        <MTSIcon name="close" size="medium" />
      </button>

      {/* Badge minimalista con mensaje */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
        <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 shadow-lg">
          <span className="text-sm font-medium text-gray-800">
            {getMessage()}
          </span>
        </div>
      </div>

      {/* Mira de escaneo en el centro */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
        <div className="relative">
          {/* Marco de la mira - responsive */}
          <div className="w-48 h-48 sm:w-64 sm:h-64 border-2 border-white rounded-lg relative">
            {/* Esquinas de la mira */}
            <div className="absolute top-0 left-0 w-8 h-8 sm:w-10 sm:h-10 border-t-4 border-l-4 border-white rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 w-8 h-8 sm:w-10 sm:h-10 border-t-4 border-r-4 border-white rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 sm:w-10 sm:h-10 border-b-4 border-l-4 border-white rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 sm:w-10 sm:h-10 border-b-4 border-r-4 border-white rounded-br-lg"></div>
            
            {/* Punto central con animación */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 sm:w-3 sm:h-3 bg-white rounded-full animate-pulse shadow-lg"></div>
          </div>
          
          {/* Texto de instrucción en la mira */}
          <div className="absolute -bottom-6 sm:-bottom-8 left-1/2 transform -translate-x-1/2 text-white text-center">
            <p className="text-xs sm:text-sm font-medium">Apunta aquí</p>
          </div>
        </div>
      </div>

      {/* Cámara de fondo - contenedor optimizado para móviles */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <div className="w-full h-full">
          <BarcodeScanner
            width="100%"
            height="100%"
            onUpdate={handleScan}
          />
        </div>
      </div>

      {/* CSS personalizado para el video de la cámara */}
      <style dangerouslySetInnerHTML={{
        __html: `
          video[data-testid="video"] {
            position: absolute !important;
            top: 50% !important;
            left: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 100vw !important;
            height: 100vh !important;
            object-fit: cover !important;
            z-index: 1 !important;
          }
        `
      }} />
    </div>
  );
};
