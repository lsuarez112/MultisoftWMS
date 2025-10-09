import React, { useEffect, useRef } from 'react';
import { BrowserMultiFormatReader, NotFoundException, DecodeHintType, BarcodeFormat } from '@zxing/library';

interface QrCameraProps {
  /** Estado de apertura del escáner */
  isOpen: boolean;
  /** Callback al cerrar el escáner */
  onClose: () => void;
  /** Callback cuando se detecta un código */
  onScan: (scannedText: string) => void;
  /** Mensaje personalizado a mostrar (opcional) */
  message?: string;
}

/**
 * Componente QrCamera - Escáner universal de códigos QR y barras usando ZXing
 * 
 * Características:
 * - Pantalla completa adaptable a mobile/desktop
 * - Mira (retícula) minimalista centrada en gris suave
 * - Botón cerrar (X) minimalista arriba a la derecha
 * - Badge informativo con mensaje personalizable
 * - Detección automática de cámara trasera en móviles
 * - Soporte COMPLETO para:
 *   • Códigos QR (QR_CODE)
 *   • Códigos de barras EAN-13, EAN-8 (productos)
 *   • Códigos de barras UPC-A, UPC-E (productos USA)
 *   • Code 128, Code 39, Code 93 (logística)
 *   • ITF (Interleaved 2 of 5)
 *   • Codabar
 *   • Y más formatos estándar
 */
export const QrCamera: React.FC<QrCameraProps> = ({
  isOpen,
  onClose,
  onScan,
  message = 'Escaneando QR o Código de Barras'
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    if (!isOpen) {
      // Limpiar recursos cuando el escáner se cierre
      if (codeReaderRef.current) {
        codeReaderRef.current.reset();
        codeReaderRef.current = null;
      }
      return;
    }

    // Configurar hints para optimizar la detección de múltiples formatos
    const hints = new Map();
    const formats = [
      BarcodeFormat.QR_CODE,        // Códigos QR
      BarcodeFormat.EAN_13,         // Códigos de barras EAN-13 (productos)
      BarcodeFormat.EAN_8,          // Códigos de barras EAN-8 (productos pequeños)
      BarcodeFormat.UPC_A,          // UPC-A (productos USA)
      BarcodeFormat.UPC_E,          // UPC-E (productos USA compacto)
      BarcodeFormat.CODE_128,       // Code 128 (logística, envíos)
      BarcodeFormat.CODE_39,        // Code 39 (inventario)
      BarcodeFormat.CODE_93,        // Code 93
      BarcodeFormat.ITF,            // Interleaved 2 of 5
      BarcodeFormat.CODABAR,        // Codabar
      BarcodeFormat.DATA_MATRIX,    // Data Matrix
    ];
    hints.set(DecodeHintType.POSSIBLE_FORMATS, formats);
    hints.set(DecodeHintType.TRY_HARDER, true);

    // Inicializar el lector de códigos ZXing con hints
    const codeReader = new BrowserMultiFormatReader(hints);
    codeReaderRef.current = codeReader;

    const startScanning = async () => {
      try {
        const videoInputDevices = await codeReader.listVideoInputDevices();
        
        if (videoInputDevices.length === 0) {
          console.error('No se encontraron cámaras disponibles');
          return;
        }

        // Buscar cámara trasera en dispositivos móviles
        const backCamera = videoInputDevices.find(device => 
          device.label.toLowerCase().includes('back') || 
          device.label.toLowerCase().includes('trasera') ||
          device.label.toLowerCase().includes('rear')
        );

        const selectedDeviceId = backCamera?.deviceId || videoInputDevices[0].deviceId;

        // Iniciar escaneo continuo
        await codeReader.decodeFromVideoDevice(
          selectedDeviceId,
          videoRef.current!,
          (result, error) => {
            if (result) {
              const scannedText = result.getText();
              console.log('✅ Código escaneado:', scannedText);
              onScan(scannedText);
            }
            
            if (error && !(error instanceof NotFoundException)) {
              // Solo mostrar errores que no sean "código no encontrado"
              console.error('Error al escanear:', error);
            }
          }
        );
      } catch (error) {
        console.error('Error al iniciar la cámara:', error);
      }
    };

    startScanning();

    // Cleanup al desmontar o cerrar
    return () => {
      if (codeReaderRef.current) {
        codeReaderRef.current.reset();
      }
    };
  }, [isOpen, onScan]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden">
      {/* Botón de cerrar arriba a la derecha (minimalista) */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-20 w-10 h-10 text-white/80 hover:text-white flex items-center justify-center transition-colors duration-200"
        aria-label="Cerrar escáner"
      >
        <svg 
          className="w-8 h-8" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M6 18L18 6M6 6l12 12" 
          />
        </svg>
      </button>

      {/* Badge informativo minimalista */}
      {message && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
          <div className="bg-gray-800/60 backdrop-blur-sm rounded-full px-4 py-1.5 shadow-lg">
            <span className="text-sm font-medium text-white">
              {message}
            </span>
          </div>
        </div>
      )}

      {/* Mira (retícula) centrada minimalista - gris suave */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
        <div className="relative">
          {/* Marco de la mira - responsive y minimalista */}
          <div className="w-56 h-56 sm:w-72 sm:h-72 border border-gray-400/50 rounded-lg relative">
            {/* Esquinas minimalistas en gris suave */}
            <div className="absolute -top-0.5 -left-0.5 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-l-2 border-gray-400 rounded-tl-lg"></div>
            <div className="absolute -top-0.5 -right-0.5 w-6 h-6 sm:w-8 sm:h-8 border-t-2 border-r-2 border-gray-400 rounded-tr-lg"></div>
            <div className="absolute -bottom-0.5 -left-0.5 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-l-2 border-gray-400 rounded-bl-lg"></div>
            <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 sm:w-8 sm:h-8 border-b-2 border-r-2 border-gray-400 rounded-br-lg"></div>
          </div>
        </div>
      </div>

      {/* Video de la cámara - pantalla completa */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ 
          width: '100vw', 
          height: '100vh',
          objectFit: 'cover'
        }}
      />
    </div>
  );
};

